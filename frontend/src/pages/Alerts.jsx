import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  CheckCheck,
  Loader2,
  Radio,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import VillageRiskRadar from '../components/VillageRiskRadar.jsx';
import CommunityAlerts from './CommunityAlerts.jsx';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  ackBackendAlert,
  fetchBackendAlerts,
} from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

const ALERTS_PAGE_LIMIT = 20;

const SEVERITY_STYLES = {
  'HIGH PRIORITY':
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  HIGH:
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  ATTENTION:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  MODERATE:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  INFORMATIONAL:
    'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
  LOW:
    'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
};

function mergeUniqueAlerts(existing, incoming) {
  const seen = new Set(existing.map((a) => a.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (item?.id && !seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

function normalizeLiveAlert(item) {
  const rawSeverity = String(item.severity || 'INFORMATIONAL').toUpperCase();
  const createdMs =
    typeof item.createdAt === 'number'
      ? item.createdAt * 1000
      : item.createdAt || Date.now();
  return {
    id: item.id,
    category: String(item.category || 'weather').toLowerCase(),
    severity: rawSeverity,
    title: item.title || 'Monitoring alert',
    explanation: item.explanation || item.message || item.description || '',
    source: item.source || 'FieldFrost backend',
    village: item.village || item.location || 'Account alert',
    fieldName: item.fieldName || item.fieldId || '—',
    period: item.period || 'Active',
    createdAt: createdMs,
    acknowledged: Boolean(item.acknowledged),
    ackAt: item.ackAt || null,
    read: Boolean(item.acknowledged || item.read),
  };
}

export default function Alerts({
  alerts = [],
  communityAlerts = [],
  weatherPayload,
  activeLocation,
  fields = [],
  onMarkRead,
  onMarkAllRead,
  onAcknowledge,
  onDataChanged = null,
}) {
  const { showToast } = useToast();
  const isLive = IS_LIVE_BACKEND_CONFIGURED;

  const [tab, setTab] = useState('alerts');
  const [catFilter, setCatFilter] = useState('all');

  const [liveAlerts, setLiveAlerts] = useState([]);
  const [nextToken, setNextToken] = useState(null);
  const [isLoading, setIsLoading] = useState(isLive);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [ackingId, setAckingId] = useState(null);

  const loadLiveAlerts = useCallback(async ({ token = null, append = false } = {}) => {
    if (!isLive) return;
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setLoadError('');

    try {
      const res = await fetchBackendAlerts({
        limit: ALERTS_PAGE_LIMIT,
        nextToken: token || undefined,
      });
      const normalized = (res.alerts || []).map(normalizeLiveAlert);
      setLiveAlerts((prev) =>
        append ? mergeUniqueAlerts(prev, normalized) : normalized
      );
      setNextToken(res.nextToken || null);
    } catch (err) {
      setLoadError(err?.userMessage || err?.message || 'Unable to load alerts from the server.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [isLive]);

  useEffect(() => {
    if (isLive) {
      loadLiveAlerts();
    } else {
      setLoadError('');
      setNextToken(null);
      setIsLoading(false);
    }
  }, [isLive, loadLiveAlerts]);

  const handleAck = async (alertId) => {
    if (!isLive) {
      onAcknowledge(alertId);
      return;
    }
    if (ackingId === alertId) return;

    setAckingId(alertId);
    try {
      const res = await ackBackendAlert(alertId);
      setLiveAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? { ...a, acknowledged: true, read: true, ackAt: res.ackAt || a.ackAt }
            : a
        )
      );
      showToast(
        res.alreadyAcknowledged ? 'Alert was already acknowledged.' : 'Alert acknowledged.',
        'info'
      );
      if (!res.alreadyAcknowledged) {
        onDataChanged?.();
      }
    } catch (err) {
      showToast(err?.userMessage || err?.message || 'Unable to acknowledge alert.', 'error');
    } finally {
      setAckingId(null);
    }
  };

  const activeAlerts = isLive ? liveAlerts : alerts;
  const filtered =
    catFilter === 'all'
      ? activeAlerts
      : activeAlerts.filter((a) => a.category === catFilter);
  const unread = activeAlerts.filter((a) => !a.read).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Alerts &amp; Village Radar
            </h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                isLive
                  ? 'border-[#b7dcc6] bg-[#e6f3ec] text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
              }`}
            >
              {isLive ? <ShieldCheck className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
              {isLive ? 'Live Backend' : 'Demo Mode'}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            {isLive
              ? 'Persistent account alerts stored in DynamoDB. Automated backend weather/risk alert generation is not yet scheduled.'
              : 'Weather monitoring alerts, experimental field-risk alerts, and nearby community observations.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-0.5">
          {[
            { id: 'alerts', label: `Alerts (${unread})`, icon: Bell },
            { id: 'radar', label: 'Village Radar', icon: Radio },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-[#163a2b] text-white dark:bg-[#2f855a]'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {tab === 'alerts' ? (
        <div className="space-y-4">
          {loadError && (
            <div
              role="alert"
              className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {loadError}
              </span>
              <button
                type="button"
                onClick={() => loadLiveAlerts()}
                className="font-semibold underline hover:no-underline cursor-pointer w-fit"
              >
                Try again
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'weather', label: 'Weather' },
                { id: 'risk', label: 'Crop Risk' },
                { id: 'community', label: 'Community' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCatFilter(c.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                    catFilter === c.id
                      ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#2f855a] dark:bg-[#2f855a]'
                      : 'border-subtle bg-[var(--ff-surface)] text-ink-secondary'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {isLive && (
                <button
                  type="button"
                  onClick={() => loadLiveAlerts()}
                  disabled={isLoading}
                  className="btn-secondary text-xs disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              )}
              {!isLive && unread > 0 && (
                <button type="button" onClick={onMarkAllRead} className="btn-secondary text-xs">
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="card-surface flex flex-col items-center justify-center gap-3 p-12 text-sm text-ink-muted">
              <Loader2 className="h-6 w-6 animate-spin text-[#2f855a]" />
              <span>Loading persistent alerts...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-ink-muted">
              {loadError
                ? 'Alerts are unavailable right now.'
                : 'No active alerts in this category.'}
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {filtered.map((a) => (
                  <article
                    key={a.id}
                    className={`card-surface p-5 ${
                      !a.read ? 'border-l-4 border-l-[#2f855a]' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                              SEVERITY_STYLES[a.severity] || SEVERITY_STYLES.INFORMATIONAL
                            }`}
                          >
                            {a.severity}
                          </span>
                          <span className="text-xs text-ink-muted">
                            {a.village} · {a.fieldName} · {a.period}
                          </span>
                        </div>
                        <h2 className="mt-2 text-base font-semibold text-ink">{a.title}</h2>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {a.explanation}
                        </p>
                        <p className="mt-2 text-[11px] text-ink-muted">
                          Source: {a.source} · {new Date(a.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isLive && !a.read && (
                          <button
                            type="button"
                            onClick={() => onMarkRead(a.id)}
                            className="btn-secondary px-2.5 py-1 text-xs"
                          >
                            Mark read
                          </button>
                        )}
                        {a.acknowledged ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f3ec] px-2.5 py-1 text-[11px] font-semibold text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#7ee2a8]">
                            <Check className="h-3 w-3" /> Acknowledged
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAck(a.id)}
                            disabled={ackingId === a.id}
                            className="btn-primary px-3 py-1 text-xs disabled:opacity-60"
                          >
                            {ackingId === a.id && <Loader2 className="h-3 w-3 animate-spin" />}
                            {ackingId === a.id ? 'Saving...' : 'Acknowledge'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {isLive && nextToken && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => loadLiveAlerts({ token: nextToken, append: true })}
                    disabled={isLoadingMore}
                    className="btn-secondary disabled:opacity-60"
                  >
                    {isLoadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isLoadingMore ? 'Loading more...' : 'Load more alerts'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <VillageRiskRadar
            alerts={communityAlerts}
            weather={weatherPayload?.weather}
          />
          <CommunityAlerts
            activeLocation={activeLocation}
            fields={fields}
          />
        </div>
      )}
    </div>
  );
}
