import axios from 'axios';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const CACHE_PREFIX = 'fieldfrost_weather_cache_';

/**
 * Maps Open-Meteo WMO weather codes to simple icon/condition keys.
 */
export function mapWmoCode(code = 0) {
  if (code === 0) return { key: 'clear', icon: 'sun' };
  if (code === 1 || code === 2) return { key: 'partlyCloudy', icon: 'partly' };
  if (code === 3) return { key: 'cloudy', icon: 'cloud' };
  if (code === 45 || code === 48) return { key: 'fog', icon: 'fog' };
  if (code >= 51 && code <= 57) return { key: 'drizzle', icon: 'rain' };
  if (code >= 61 && code <= 65) return { key: 'rain', icon: 'rain' };
  if (code === 66 || code === 67 || (code >= 80 && code <= 82)) {
    return { key: 'heavyRain', icon: 'heavyRain' };
  }
  if (code >= 95) return { key: 'thunderstorm', icon: 'storm' };
  return { key: 'partlyCloudy', icon: 'partly' };
}

function getCacheKey(location) {
  return `${CACHE_PREFIX}${Number(location.latitude).toFixed(2)}_${Number(
    location.longitude
  ).toFixed(2)}`;
}

export function readCachedWeather(location) {
  try {
    const raw = localStorage.getItem(getCacheKey(location));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeCachedWeather(location, payload) {
  try {
    localStorage.setItem(getCacheKey(location), JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

function formatDayShort(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  return {
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    iso: isoDate,
  };
}

/**
 * Fetches REAL weather data from Open-Meteo Forecast API.
 * Returns { dataSource: 'live' | 'cached' | 'unavailable', ... }
 * Never disguises mock data as live weather.
 */
export async function fetchOpenMeteoWeather(location) {
  if (!location || location.latitude == null || location.longitude == null) {
    return { dataSource: 'unavailable', error: 'No coordinates provided.' };
  }

  // Fast-path when browser reports offline
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const cached = readCachedWeather(location);
    if (cached) {
      return { ...cached, dataSource: 'cached', offline: true };
    }
    return {
      dataSource: 'unavailable',
      offline: true,
      error: 'You are offline and no cached weather is saved for this village yet.',
    };
  }

  try {
    const response = await axios.get(FORECAST_URL, {
      params: {
        latitude: location.latitude,
        longitude: location.longitude,
        current:
          'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
        hourly:
          'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code',
        daily:
          'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
        timezone: 'auto',
        forecast_days: 7,
      },
      timeout: 10000,
    });

    const data = response.data;
    const current = data.current || {};
    const daily = data.daily || {};
    const hourly = data.hourly || {};
    const wmo = mapWmoCode(current.weather_code);

    const forecast = (daily.time || []).map((iso, idx) => {
      const lbl = formatDayShort(iso);
      const dayWmo = mapWmoCode(daily.weather_code?.[idx]);
      return {
        day: lbl.day,
        date: lbl.date,
        iso: lbl.iso,
        minTemp: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
        maxTemp: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
        rainChance: Math.round(daily.precipitation_probability_max?.[idx] ?? 0),
        precipitationMm: Number(
          (daily.precipitation_sum?.[idx] ?? 0).toFixed(1)
        ),
        windKmh: Math.round(daily.wind_speed_10m_max?.[idx] ?? 0),
        humidity: Math.round(current.relative_humidity_2m ?? 0),
        conditionKey: dayWmo.key,
        icon: dayWmo.icon,
      };
    });

    // Next 24 hourly slots starting near current time
    const nowIsoPrefix = (current.time || '').slice(0, 13);
    const startIdx = Math.max(
      0,
      (hourly.time || []).findIndex((t) => t.startsWith(nowIsoPrefix))
    );
    const hourlyForecast = (hourly.time || [])
      .slice(startIdx, startIdx + 24)
      .map((timeStr, offset) => {
        const i = startIdx + offset;
        const slotWmo = mapWmoCode(hourly.weather_code?.[i]);
        return {
          time: timeStr.slice(11, 16),
          temp: Math.round(hourly.temperature_2m?.[i] ?? 0),
          humidity: Math.round(hourly.relative_humidity_2m?.[i] ?? 0),
          rainChance: Math.round(hourly.precipitation_probability?.[i] ?? 0),
          precipitationMm: Number((hourly.precipitation?.[i] ?? 0).toFixed(1)),
          icon: slotWmo.icon,
          conditionKey: slotWmo.key,
        };
      });

    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const dirIdx = Math.round(((current.wind_direction_10m ?? 0) % 360) / 45) % 8;

    const payload = {
      dataSource: 'live',
      offline: false,
      fetchedAt: new Date().toISOString(),
      location,
      timezone: data.timezone || 'Asia/Kolkata',
      weather: {
        location: location.name,
        fullLabel: location.fullLabel,
        temperatureC: Math.round(current.temperature_2m ?? 0),
        feelsLikeC: Math.round(current.apparent_temperature ?? current.temperature_2m ?? 0),
        humidityPercent: Math.round(current.relative_humidity_2m ?? 0),
        windSpeedKmh: Math.round(current.wind_speed_10m ?? 0),
        windDirection: dirs[dirIdx],
        precipitationMm: Number((current.precipitation ?? 0).toFixed(1)),
        rainProbabilityPercent: forecast[0]?.rainChance ?? 0,
        conditionKey: wmo.key,
        icon: wmo.icon,
        minTempC: forecast[0]?.minTemp ?? Math.round(current.temperature_2m ?? 0),
        maxTempC: forecast[0]?.maxTemp ?? Math.round(current.temperature_2m ?? 0),
      },
      forecast,
      hourlyForecast,
    };

    writeCachedWeather(location, payload);
    return payload;
  } catch (err) {
    const cached = readCachedWeather(location);
    if (cached) {
      return {
        ...cached,
        dataSource: 'cached',
        offline: false,
        warning: 'Live weather request failed; showing last cached forecast.',
      };
    }
    return {
      dataSource: 'unavailable',
      offline: false,
      error:
        err?.message || 'Unable to reach Open-Meteo weather service right now.',
    };
  }
}
