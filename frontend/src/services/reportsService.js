import { SAMPLE_FIELD_REPORTS } from '../data/mockWeather.js';

const STORAGE_KEY = 'fieldfrost_reports';

export function loadReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return SAMPLE_FIELD_REPORTS;
}

export function saveReports(reports) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // ignore
  }
  return reports;
}

export function createReport(reports, payload) {
  const newReport = {
    id: `MY-${String(Date.now()).slice(-4)}`,
    date: new Date().toISOString().slice(0, 10),
    crop: payload.crop,
    category: payload.category,
    severity: payload.severity,
    location: payload.location.trim(),
    minTempC: payload.minTempC !== '' ? Number(payload.minTempC) : null,
    humidityPercent:
      payload.humidityPercent !== '' ? Number(payload.humidityPercent) : null,
    description: payload.description.trim(),
    isOwnDemoReport: true,
    sourceLabel: 'Your demo report',
  };
  return saveReports([newReport, ...reports]);
}

export function updateReport(reports, id, payload) {
  const next = reports.map((r) =>
    r.id === id
      ? {
          ...r,
          crop: payload.crop,
          category: payload.category,
          severity: payload.severity,
          location: payload.location.trim(),
          description: payload.description.trim(),
          date: new Date().toISOString().slice(0, 10),
        }
      : r
  );
  return saveReports(next);
}

export function deleteReport(reports, id) {
  return saveReports(reports.filter((r) => r.id !== id));
}
