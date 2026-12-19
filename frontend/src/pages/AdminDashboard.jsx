import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  FileWarning,
  HeartHandshake,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  fetchAdminFarmers,
  fetchAdminOverview,
  fetchFieldReports,
  updateAdminReportStatus,
} from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

// Matches backend ALLOWED_REPORT_STATUSES in backend/lambda/handler.py
const SUPPORTED_REPORT_STATUSES = [
  'Community reported',
  'Multiple observations',
  'Requires verification',
  'Reviewed by admin',
];

const STATUS_BADGE = {
  'Reviewed by admin':
    'border-[#b7dcc6] bg-[#e6f3ec] text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]',
  'Multiple observations':
    'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300',
  'Requires verification':
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
  'Community reported':
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

function mergeUniqueById(existing, incoming) {
  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (item?.id && !seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

function formatTimestamp(ts) {
  if (!ts) return '—';
  const ms = typeof ts === 'number' ? ts * 1000 : ts;
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export default function AdminDashboard() {
  const { showToast } = useToast();
  const isLive = IS_LIVE_BACKEND_CONFIGURED;

  const [tab, setTab] = useState('overview');

  // Overview state
  const [overview, setOverview] = useState(null);
  const [overviewMeta, setOverviewMeta] = useState({ cached: false, generatedAt: null });
  const [overviewLoading, setOverviewLoading] = useState(isLive);
  const [overviewError, setOverviewError] = useState('');

  // Farmers state
  const [farmers, setFarmers] = useState([]);
  const [farmersNextToken, setFarmersNextToken] = useState(null);
  const [farmersLoading, setFarmersLoading] = useState(false);
  const [farmersLoadingMore, setFarmersLoadingMore] = useState(false);
  const [farmersError, setFarmersError] = useState('');
  const [farmersLoadedOnce, setFarmersLoadedOnce] = useState(false);

  // Reports moderation state
  const [reports, setReports] = useState([]);
  const [reportsNextToken, setReportsNextToken] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsLoadingMore, setReportsLoadingMore] = useState(false);
  const [reportsError, setReportsError] = useState('');
  const [reportsLoadedOnce, setReportsLoadedOnce] = useState(false);

  const [draftStatusById, setDraftStatusById] = useState({});
  const [pendingModeration, setPendingModeration] = useState(null);
  const [updatingReportId, setUpdatingReportId] = useState(null);

  const loadOverview = useCallback(async ({ refresh = false } = {}) => {
    if (!isLive) return;
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const res = await fetchAdminOverview({ refresh });
      setOverview(res.overview);
      setOverviewMeta({ cached: res.cached, generatedAt: res.generatedAt });
    } catch (err) {
      setOverviewError(
        err?.userMessage || err?.message || 'Unable to load administrator overview.'
      );
    } finally {
      setOverviewLoading(false);
    }
  }, [isLive]);

  const loadFarmers = useCallback(async ({ token = null, append = false } = {}) => {
    if (!isLive) return;
    if (append) {
      setFarmersLoadingMore(true);
    } else {
      setFarmersLoading(true);
    }
    setFarmersError('');
    try {
      const res = await fetchAdminFarmers({ limit: 25, nextToken: token || undefined });
      setFarmers((prev) => (append ? mergeUniqueById(prev, res.farmers) : res.farmers));
      setFarmersNextToken(res.nextToken || null);
      setFarmersLoadedOnce(true);
    } catch (err) {
      setFarmersError(
        err?.userMessage || err?.message || 'Unable to load farmer directory.'
      );
    } finally {
      setFarmersLoading(false);
      setFarmersLoadingMore(false);
    }
  }, [isLive]);

  const loadReports = useCallback(async ({ token = null, append = false } = {}) => {
    if (!isLive) return;
    if (append) {
      setReportsLoadingMore(true);
    } else {
      setReportsLoading(true);
    }
    setReportsError('');
    try {
      const res = await fetchFieldReports({ limit: 25, nextToken: token || undefined });
      const items = res.reports || [];
      setReports((prev) => (append ? mergeUniqueById(prev, items) : items));
      setReportsNextToken(res.nextToken || null);
      setReportsLoadedOnce(true);
    } catch (err) {
      setReportsError(
        err?.userMessage || err?.message || 'Unable to load community reports.'
      );
    } finally {
      setReportsLoading(false);
      setReportsLoadingMore(false);
    }
  }, [isLive]);

  useEffect(() => {
    if (!isLive) return;
    loadOverview();
  }, [isLive, loadOverview]);

  useEffect(() => {
    if (!isLive) return;
    if (tab === 'farmers' && !farmersLoadedOnce) {
      loadFarmers();
    } else if (tab === 'reports' && !reportsLoadedOnce) {
      loadReports();
    }
  }, [isLive, tab, farmersLoadedOnce, reportsLoadedOnce, loadFarmers, loadReports]);

  const handleConfirmModeration = async () => {
    if (!pendingModeration || updatingReportId) return;
    const { report, nextStatus } = pendingModeration;
    setUpdatingReportId(report.id);
    try {
      const res = await updateAdminReportStatus(report.id, nextStatus);
      if (res.report?.id) {
        setReports((prev) =>
          prev.map((item) => (item.id === report.id ? res.report : item))
        );
      } else {
        await loadReports();
      }
      setDraftStatusById((prev) => {
        const next = { ...prev };
        delete next[report.id];
        return next;
      });
      showToast(`Updated report ${report.id} to "${nextStatus}".`, 'success');
      setPendingModeration(null);
      loadOverview({ refresh: true });
    } catch (err) {
      showToast(
        err?.userMessage || err?.message || 'Unable to update report status.',
        'error'
      );
    } finally {
      setUpdatingReportId(null);
    }
  };

  if (!isLive) {
    return (
      <div className="space-y-6">
        <section>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#2f855a] dark:text-[#6ed497]">
            <ShieldCheck className="h-4 w-4" />
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Admin Dashboard
          </h1>
        </section>

        <section className="card-surface flex flex-col items-center justify-center p-12 text-center">
          <AlertCircle className="h-9 w-9 text-amber-500" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            Live backend not configured
          </h2>
          <p className="mt-1 max-w-md text-xs text-ink-secondary">
            Administrator endpoints require a deployed AWS backend configured via{' '}
            <code>VITE_API_BASE_URL</code> in <code>frontend/.env</code>. Demo data
            is never displayed in the admin dashboard.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#2f855a] dark:text-[#6ed497]">
              <ShieldCheck className="h-4 w-4" />
              Administration
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#b7dcc6] bg-[#e6f3ec] px-2.5 py-0.5 text-[10px] font-semibold text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
              Live Backend
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Monitor platform totals, review masked farmer registrations, and moderate community observations.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-0.5">
          {[
            { id: 'overview', label: 'Overview', icon: ShieldCheck },
            { id: 'farmers', label: 'Family Farmer Records', icon: Users },
            { id: 'reports', label: 'Moderation', icon: FileWarning },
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

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              {overviewMeta.generatedAt
                ? `Last updated: ${formatTimestamp(overviewMeta.generatedAt)}${overviewMeta.cached ? ' (cached)' : ''}`
                : 'Aggregate counts from DynamoDB'}
            </span>
            <button
              type="button"
              onClick={() => loadOverview({ refresh: true })}
              disabled={overviewLoading}
              className="btn-secondary text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${overviewLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {overviewError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {overviewError}
              </span>
              <button
                type="button"
                onClick={() => loadOverview({ refresh: true })}
                className="font-semibold underline cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {overviewLoading && !overview ? (
            <div className="card-surface flex items-center justify-center gap-2 p-12 text-sm text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin text-[#2f855a]" />
              <span>Loading overview metrics...</span>
            </div>
          ) : overview ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: 'Total Registered Accounts', value: overview.totalRegisteredAccounts ?? 0, icon: Users },
                { label: 'Family Farmer Records', value: overview.totalFarmers ?? 0, icon: HeartHandshake },
                { label: 'Total Fields', value: overview.totalFields ?? 0, icon: MapPin },
                { label: 'Total Alerts', value: overview.totalAlerts ?? 0, icon: Bell },
                { label: 'Unacknowledged Alerts', value: overview.unacknowledgedAlerts ?? 0, icon: AlertCircle },
                { label: 'Community Reports', value: overview.totalCommunityReports ?? 0, icon: FileWarning },
                { label: 'Reports Requiring Verification', value: overview.reportsRequiringVerification ?? 0, icon: ShieldCheck },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-muted">{label}</span>
                    <Icon className="h-4.5 w-4.5 text-[#2f855a] dark:text-[#6ed497]" />
                  </div>
                  <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
                </div>
              ))}
            </div>
          ) : !overviewError ? (
            <div className="card-surface p-12 text-center text-sm text-ink-muted">
              No overview metrics available yet.
            </div>
          ) : null}
        </div>
      )}

      {tab === 'farmers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-ink">Family Farmer Records</h2>
              <p className="text-xs text-ink-muted">
                Family Guardian entries stored in DynamoDB. Phone numbers are always masked for privacy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadFarmers()}
              disabled={farmersLoading}
              className="btn-secondary text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${farmersLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {farmersError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {farmersError}
              </span>
              <button type="button" onClick={() => loadFarmers()} className="font-semibold underline cursor-pointer">
                Retry
              </button>
            </div>
          )}

          {farmersLoading ? (
            <div className="card-surface flex items-center justify-center gap-2 p-12 text-sm text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin text-[#2f855a]" />
              <span>Loading farmers...</span>
            </div>
          ) : farmers.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-ink-muted">
              No registered farmer records found.
            </div>
          ) : (
            <>
              <div className="card-surface overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-subtle bg-[var(--ff-surface-muted)] text-[11px] uppercase tracking-wide text-ink-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Farmer ID</th>
                      <th className="px-4 py-3 font-semibold">Name</th>
                      <th className="px-4 py-3 font-semibold">Location</th>
                      <th className="px-4 py-3 font-semibold">Language</th>
                      <th className="px-4 py-3 font-semibold">Phone (Masked)</th>
                      <th className="px-4 py-3 font-semibold">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ff-border)]">
                    {farmers.map((f) => (
                      <tr key={f.id} className="hover:bg-[var(--ff-surface-muted)]/50">
                        <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">{f.id}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink">{f.fullName}</p>
                          <p className="text-[11px] text-ink-muted">{f.relationship}</p>
                        </td>
                        <td className="px-4 py-3 text-ink-secondary">
                          {[f.village, f.district, f.state].filter(Boolean).join(', ') || '—'}
                        </td>
                        <td className="px-4 py-3 uppercase text-ink-secondary">
                          {f.preferredLanguage || '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-ink-secondary">
                          {f.phoneMasked || 'Not provided'}
                        </td>
                        <td className="px-4 py-3 text-ink-muted">{formatTimestamp(f.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {farmersNextToken && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => loadFarmers({ token: farmersNextToken, append: true })}
                    disabled={farmersLoadingMore}
                    className="btn-secondary disabled:opacity-60"
                  >
                    {farmersLoadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    {farmersLoadingMore ? 'Loading more...' : 'Load more farmers'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Author identities are hidden from report responses.</span>
            <button
              type="button"
              onClick={() => loadReports()}
              disabled={reportsLoading}
              className="btn-secondary text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${reportsLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {reportsError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {reportsError}
              </span>
              <button type="button" onClick={() => loadReports()} className="font-semibold underline cursor-pointer">
                Retry
              </button>
            </div>
          )}

          {reportsLoading ? (
            <div className="card-surface flex items-center justify-center gap-2 p-12 text-sm text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin text-[#2f855a]" />
              <span>Loading community reports...</span>
            </div>
          ) : reports.length === 0 ? (
            <div className="card-surface p-12 text-center text-sm text-ink-muted">
              No community reports available for moderation.
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {reports.map((report) => {
                  const selectedStatus =
                    draftStatusById[report.id] ??
                    report.verificationStatus ??
                    'Community reported';
                  const hasChanged = selectedStatus !== report.verificationStatus;
                  return (
                    <article key={report.id} className="card-surface p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] text-ink-muted">
                              {report.id}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                                STATUS_BADGE[report.verificationStatus] ||
                                STATUS_BADGE['Community reported']
                              }`}
                            >
                              {report.verificationStatus || 'Community reported'}
                            </span>
                            <span className="text-[11px] font-medium text-ink-secondary">
                              {report.crop} · {report.severity}
                            </span>
                          </div>
                          <h2 className="text-sm font-semibold text-ink">
                            {report.category} — {[report.village, report.district].filter(Boolean).join(', ')}
                          </h2>
                          <p className="text-xs leading-relaxed text-ink-secondary">
                            {report.description}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            Submitted: {formatTimestamp(report.createdAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <select
                            value={selectedStatus}
                            onChange={(e) =>
                              setDraftStatusById((prev) => ({
                                ...prev,
                                [report.id]: e.target.value,
                              }))
                            }
                            aria-label={`Moderation status for ${report.id}`}
                            className="rounded-xl border border-subtle bg-[var(--ff-surface)] px-3 py-2 text-xs font-medium text-ink outline-none"
                          >
                            {SUPPORTED_REPORT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!hasChanged || updatingReportId === report.id}
                            onClick={() =>
                              setPendingModeration({ report, nextStatus: selectedStatus })
                            }
                            className="btn-primary px-3 py-2 text-xs disabled:opacity-50"
                          >
                            {updatingReportId === report.id && (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            )}
                            Update status
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {reportsNextToken && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => loadReports({ token: reportsNextToken, append: true })}
                    disabled={reportsLoadingMore}
                    className="btn-secondary disabled:opacity-60"
                  >
                    {reportsLoadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    {reportsLoadingMore ? 'Loading more...' : 'Load more reports'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingModeration)}
        title={`Update report ${pendingModeration?.report?.id}?`}
        description={`Change status from "${pendingModeration?.report?.verificationStatus}" to "${pendingModeration?.nextStatus}".`}
        confirmLabel={updatingReportId ? 'Updating...' : 'Confirm update'}
        onCancel={() => !updatingReportId && setPendingModeration(null)}
        onConfirm={handleConfirmModeration}
      />
    </div>
  );
}
