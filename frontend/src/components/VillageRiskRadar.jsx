import { AlertCircle, MapPin, Radio } from 'lucide-react';

/**
 * Village Risk Radar — clusters community observations by village/location
 * and separates farmer-reported observations from weather indicators.
 */
export default function VillageRiskRadar({ alerts = [], weather }) {
  const clustersMap = new Map();
  for (const a of alerts) {
    const key = (a.village || 'Unknown').trim().toLowerCase();
    if (!clustersMap.has(key)) {
      clustersMap.set(key, {
        village: a.village || 'Unknown',
        district: a.district || '',
        count: 0,
        confirmations: 0,
        crops: new Set(),
        categories: new Set(),
        latest: a.timestamp,
        statuses: new Set(),
      });
    }
    const c = clustersMap.get(key);
    c.count += 1;
    c.confirmations += a.confirmations || 1;
    if (a.crop) c.crops.add(a.crop);
    if (a.category) c.categories.add(a.category);
    if (a.verificationStatus) c.statuses.add(a.verificationStatus);
    if (a.timestamp > c.latest) c.latest = a.timestamp;
  }

  const clusters = [...clustersMap.values()].sort((a, b) => b.count - a.count);

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#6ed497]">
            <Radio className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Village Risk Radar</h2>
            <p className="text-xs text-ink-muted">
              Clusters of farmer-submitted observations grouped by village.
            </p>
          </div>
        </div>
        {weather && (
          <span className="rounded-full border border-subtle bg-[var(--ff-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
            Current area: {weather.temperatureC}°C · {weather.humidityPercent}% RH
          </span>
        )}
      </div>

      {clusters.length === 0 ? (
        <p className="mt-4 text-xs text-ink-muted">
          No community observation clusters yet. Submit a report to populate the radar.
        </p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clusters.map((cluster) => (
            <div key={cluster.village} className="surface-muted rounded-xl p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <MapPin className="h-4 w-4 text-[#2f855a]" />
                  {cluster.village}
                </p>
                <span className="rounded-full bg-[#163a2b] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-[#2f855a]">
                  {cluster.count} {cluster.count === 1 ? 'report' : 'reports'}
                </span>
              </div>
              {cluster.district && (
                <p className="mt-0.5 text-[11px] text-ink-muted">{cluster.district}</p>
              )}
              <p className="mt-2 text-xs text-ink-secondary">
                <strong>Crops:</strong> {[...cluster.crops].join(', ')}
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                <strong>Observed:</strong> {[...cluster.categories].join(', ')}
              </p>
              <p className="mt-2 text-[10px] text-ink-muted">
                Confirmations: {cluster.confirmations} · Latest:{' '}
                {new Date(cluster.latest).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 flex items-start gap-1.5 text-[11px] text-ink-muted">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>
          Community clusters do not prove a disease outbreak or replace verified
          expert inspection. Personal phone numbers and private farms are never
          displayed publicly.
        </span>
      </p>
    </section>
  );
}
