import { AlertCircle, MapPin, RefreshCw } from 'lucide-react';
import WeatherCard from '../components/WeatherCard.jsx';
import ForecastChart from '../components/ForecastChart.jsx';
import SpeakButton from '../components/SpeakButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function WeatherForecast({
  data,
  onOpenVillageSearch,
  onRefresh,
  isRefreshing,
}) {
  const { t, language, convertTemp, tempUnit } = useLanguage();
  const { weather, forecast = [], hourlyForecast = [], dataSource, fetchedAt, activeLocation } = data;
  const isTe = language === 'te';

  const summarySpeech = weather
    ? isTe
      ? `${weather.location}లో ప్రస్తుతం ${convertTemp(weather.temperatureC)} డిగ్రీలు, తేమ ${weather.humidityPercent} శాతం, వర్షపు అవకాశం ${weather.rainProbabilityPercent} శాతం.`
      : `In ${weather.location}, current temperature is ${convertTemp(weather.temperatureC)} degrees ${tempUnit}, humidity ${weather.humidityPercent} percent, rain chance ${weather.rainProbabilityPercent} percent.`
    : t('unavailableData');

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {t('navWeatherForecast')}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Real-time Open-Meteo forecast for your confirmed village coordinates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenVillageSearch}
            className="btn-secondary py-1.5 text-xs"
          >
            <MapPin className="h-3.5 w-3.5 text-[#2f855a]" />
            {activeLocation?.fullLabel || weather?.location}
          </button>
          <SpeakButton text={summarySpeech} label={t('listenWeather')} />
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="btn-secondary py-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {t('refreshData')}
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-subtle bg-[var(--ff-surface-muted)] px-4 py-2.5 text-xs text-ink-secondary">
        <AlertCircle className="h-4 w-4 shrink-0 text-[#2f855a]" />
        <span>
          <strong>Data status:</strong>{' '}
          {dataSource === 'live'
            ? t('liveData')
            : dataSource === 'cached'
            ? t('cachedData')
            : t('unavailableData')}
          {fetchedAt ? ` · ${new Date(fetchedAt).toLocaleString()}` : ''}
          {activeLocation?.latitude
            ? ` · ${activeLocation.latitude.toFixed(3)}°N, ${activeLocation.longitude.toFixed(3)}°E`
            : ''}
        </span>
      </div>

      {!weather ? (
        <section className="card-surface p-10 text-center">
          <p className="text-sm font-medium text-ink">{t('unavailableData')}</p>
          <p className="mt-1 text-xs text-ink-muted">{data.error || t('offlineDesc')}</p>
          <button type="button" onClick={onRefresh} className="btn-primary mt-4 text-xs">
            {t('retry')}
          </button>
        </section>
      ) : (
        <>
          {/* Crisp 4-column compact weather summary grid */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <WeatherCard
              type="temperature"
              label={t('currentTemp')}
              value={convertTemp(weather.temperatureC)}
              unit={`°${tempUnit}`}
              detail={`Feels ${convertTemp(weather.feelsLikeC)}°${tempUnit}`}
            />
            <WeatherCard
              type="humidity"
              label={t('humidity')}
              value={weather.humidityPercent}
              unit="%"
              detail={`${convertTemp(weather.minTempC)}°–${convertTemp(weather.maxTempC)}°${tempUnit}`}
            />
            <WeatherCard
              type="wind"
              label={t('windSpeed')}
              value={weather.windSpeedKmh}
              unit="km/h"
              detail={weather.windDirection}
            />
            <WeatherCard
              type="rain"
              label={t('rainProbability')}
              value={weather.rainProbabilityPercent}
              unit="%"
              detail={`${weather.precipitationMm} mm`}
            />
          </div>

          {/* Hourly Forecast Strip */}
          {hourlyForecast.length > 0 && (
            <section className="card-surface p-5">
              <h2 className="text-base font-semibold text-ink">{t('hourlyForecast')} (Next 24h)</h2>
              <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
                {hourlyForecast.slice(0, 16).map((slot, idx) => (
                  <div
                    key={`${slot.time}-${idx}`}
                    className="surface-muted flex min-w-[76px] flex-col items-center rounded-xl p-3 text-center"
                  >
                    <span className="text-[11px] font-medium text-ink-muted">{slot.time}</span>
                    <span className="mt-1.5 text-base font-semibold text-ink">
                      {convertTemp(slot.temp)}°
                    </span>
                    <span className="mt-1 text-[10px] font-medium text-sky-600 dark:text-sky-400">
                      {slot.rainChance}%
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ForecastChart forecast={forecast} location={weather.location} defaultMetric="temperature" />
            <ForecastChart forecast={forecast} location={weather.location} defaultMetric="rain" />
          </div>

          <section className="card-surface overflow-hidden">
            <div className="border-b border-subtle px-6 py-4">
              <h2 className="text-base font-semibold text-ink">{t('weeklyForecast')}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="surface-muted text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-6 py-3">Day</th>
                    <th className="px-6 py-3">Min</th>
                    <th className="px-6 py-3">Max</th>
                    <th className="px-6 py-3">Rain mm</th>
                    <th className="px-6 py-3">Wind</th>
                    <th className="px-6 py-3 text-right">Rain Chance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ff-border)]">
                  {forecast.map((row) => (
                    <tr key={row.iso || row.date} className="hover:bg-[var(--ff-surface-muted)]">
                      <td className="px-6 py-3.5 font-semibold text-ink">
                        {row.day} · <span className="font-normal text-ink-muted">{row.date}</span>
                      </td>
                      <td className="px-6 py-3.5 text-ink-secondary">{convertTemp(row.minTemp)}°{tempUnit}</td>
                      <td className="px-6 py-3.5 font-medium text-ink">{convertTemp(row.maxTemp)}°{tempUnit}</td>
                      <td className="px-6 py-3.5 text-ink-secondary">{row.precipitationMm} mm</td>
                      <td className="px-6 py-3.5 text-ink-secondary">{row.windKmh} km/h</td>
                      <td className="px-6 py-3.5 text-right font-semibold text-[#1f4e3a] dark:text-[#6ed497]">
                        {row.rainChance}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
