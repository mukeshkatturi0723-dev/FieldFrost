/**
 * Intelligent Local Alert Engine for FieldFrost 4.0.
 *
 * Generates deduplicated alerts from REAL weather data, registered fields,
 * and community observations. Never invents official severe warnings.
 */

const ACK_KEY = 'fieldfrost_alert_acks_v1';
const READ_KEY = 'fieldfrost_alert_reads_v1';

export function loadAckIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(ACK_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function saveAckId(id) {
  const set = loadAckIds();
  set.add(id);
  try {
    localStorage.setItem(ACK_KEY, JSON.stringify([...set]));
  } catch {
    // ignore
  }
  return set;
}

export function loadReadIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function saveReadIds(set) {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify([...set]));
  } catch {
    // ignore
  }
  return set;
}

export function generateIntelligentAlerts({
  weatherPayload,
  fieldPriorities = [],
  communityAlerts = [],
  activeLocation,
  ackIds = new Set(),
  readIds = new Set(),
}) {
  const alerts = [];
  const { weather, forecast = [], dataSource = 'unavailable', fetchedAt } =
    weatherPayload || {};
  const village = activeLocation?.name || weather?.location || 'Selected location';
  const ts = fetchedAt || new Date().toISOString();

  // 1. Weather monitoring alert from actual Open-Meteo data
  if (weather && dataSource !== 'unavailable') {
    const rainNext = forecast[0]?.rainChance ?? weather.rainProbabilityPercent ?? 0;
    if (rainNext >= 50) {
      const id = `w-rain-${village}-${forecast[0]?.iso || 'today'}`;
      alerts.push({
        id,
        category: 'weather',
        severity: rainNext >= 75 ? 'HIGH PRIORITY' : 'ATTENTION',
        title: `Rain monitoring: ${rainNext}% chance in ${village}`,
        explanation:
          dataSource === 'cached'
            ? 'Based on cached offline weather. Refresh when online to confirm.'
            : `Live Open-Meteo forecast indicates up to ${rainNext}% rain probability today.`,
        source: dataSource === 'live' ? 'Open-Meteo Live Weather' : 'Cached Weather',
        village,
        crop: 'All crops',
        fieldName: 'All fields',
        period: forecast[0]?.date || 'Today',
        createdAt: ts,
        acknowledged: ackIds.has(id),
        read: readIds.has(id),
      });
    } else if (weather.windSpeedKmh >= 18) {
      const id = `w-wind-${village}-${forecast[0]?.iso || 'today'}`;
      alerts.push({
        id,
        category: 'weather',
        severity: 'ATTENTION',
        title: `Elevated wind speed (${weather.windSpeedKmh} km/h)`,
        explanation:
          'Avoid chemical spraying during windy hours to reduce drift.',
        source: dataSource === 'live' ? 'Open-Meteo Live Weather' : 'Cached Weather',
        village,
        crop: 'All crops',
        fieldName: 'All fields',
        period: 'Today',
        createdAt: ts,
        acknowledged: ackIds.has(id),
        read: readIds.has(id),
      });
    }
  }

  // 2. Field-specific experimental crop-risk alerts (deduplicated per field)
  for (const fp of fieldPriorities) {
    if (fp.status === 'elevated' || fp.status === 'monitor') {
      const id = `risk-${fp.field.id}-${fp.status}`;
      alerts.push({
        id,
        category: 'risk',
        severity: fp.status === 'elevated' ? 'HIGH PRIORITY' : 'ATTENTION',
        title: `${fp.field.name}: ${fp.statusMeta.label}`,
        explanation: fp.why[0] || 'Forecast conditions warrant routine observation.',
        source: 'Experimental weather-based indicator (not official warning)',
        village: fp.field.location || village,
        crop: fp.field.cropId,
        fieldName: fp.field.name,
        period: fp.nextPeriod || 'Next 7 days',
        createdAt: fp.updatedAt || ts,
        acknowledged: ackIds.has(id),
        read: readIds.has(id),
      });
    }
  }

  // 3. Community observation alerts
  for (const c of communityAlerts.slice(0, 5)) {
    const id = `comm-${c.id}`;
    alerts.push({
      id,
      category: 'community',
      severity: c.severity === 'High' ? 'ATTENTION' : 'INFORMATIONAL',
      title: `Community report: ${c.crop} — ${c.category}`,
      explanation: `${c.village}: ${c.description}`,
      source: `${c.verificationStatus} (unverified community observation)`,
      village: c.village,
      crop: c.crop,
      fieldName: c.fieldRef || 'Nearby area',
      period: new Date(c.timestamp).toLocaleDateString(),
      createdAt: c.timestamp,
      acknowledged: ackIds.has(id),
      read: readIds.has(id),
    });
  }

  return alerts;
}
