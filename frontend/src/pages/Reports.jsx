import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Edit3,
  Eye,
  FileText,
  Loader2,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { API_MODE, fetchFieldReports } from '../services/api.js';
import {
  createReport,
  deleteReport,
  updateReport,
} from '../services/reportsService.js';
import { useToast } from '../context/ToastContext.jsx';

const CROP_FILTERS = ['All', 'Paddy', 'Maize', 'Wheat', 'Chilli'];
const SEVERITY_FILTERS = ['All', 'Low', 'Moderate', 'High'];
const CATEGORIES = [
  'Dew / Humidity',
  'Cold Stress',
  'Drainage',
  'General Health',
  'Temperature Trend',
];

const LEVEL_BADGE = {
  High: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  Moderate:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  Low: 'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
};

const EMPTY_FORM = {
  crop: 'Paddy',
  category: 'Dew / Humidity',
  severity: 'Moderate',
  location: 'Visakhapatnam',
  minTempC: '',
  humidityPercent: '',
  description: '',
};

export default function Reports() {
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [detailReport, setDetailReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetchFieldReports();
        if (active) setReports(res.reports || []);
      } catch {
        if (active) {
          setError(
            API_MODE === 'live'
              ? 'Unable to reach the configured AWS backend for field reports. Demo fallback is disabled in live mode.'
              : 'Unable to load field reports right now.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = reports.filter((item) => {
    if (cropFilter !== 'All' && item.crop !== cropFilter) return false;
    if (severityFilter !== 'All' && item.severity !== severityFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${item.id} ${item.crop} ${item.category} ${item.location} ${item.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (report) => {
    setEditingId(report.id);
    setForm({
      crop: report.crop,
      category: report.category,
      severity: report.severity,
      location: report.location,
      minTempC: report.minTempC ?? '',
      humidityPercent: report.humidityPercent ?? '',
      description: report.description,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.location.trim()) next.location = 'Location is required.';
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description = 'Enter a brief observation (at least 10 characters).';
    }
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingId) {
      setReports((prev) => updateReport(prev, editingId, form));
      showToast('Demo observation updated.', 'success');
    } else {
      setReports((prev) => createReport(prev, form));
      showToast('Observation submitted to local demo log.', 'success');
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setReports((prev) => deleteReport(prev, deleteTarget.id));
    showToast(`Deleted demo report ${deleteTarget.id}.`, 'info');
    if (detailReport?.id === deleteTarget.id) setDetailReport(null);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Field Reports
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Submit local demo observations and filter alongside sample community
            reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            <AlertCircle className="h-3.5 w-3.5" />
            {API_MODE === 'live' ? 'Live backend mode' : 'Demo / Sample reports'}
          </span>
          <button type="button" onClick={openNew} className="btn-primary text-xs">
            <Plus className="h-4 w-4" />
            Submit observation
          </button>
        </div>
      </section>

      {/* Search & filters */}
      <div className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by crop, plot, ID, or note…"
            className="input-field pl-9"
            aria-label="Search field reports"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="rounded-xl border border-subtle bg-[var(--ff-surface)] px-3 py-2 text-xs font-medium text-ink outline-none"
            aria-label="Filter by crop"
          >
            {CROP_FILTERS.map((c) => (
              <option key={c} value={c}>
                Crop: {c}
              </option>
            ))}
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-xl border border-subtle bg-[var(--ff-surface)] px-3 py-2 text-xs font-medium text-ink outline-none"
            aria-label="Filter by severity"
          >
            {SEVERITY_FILTERS.map((s) => (
              <option key={s} value={s}>
                Severity: {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports table */}
      <section className="card-surface overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-sm text-ink-muted">
            <Loader2 className="h-6 w-6 animate-spin text-[#2f855a]" />
            <span>Loading field reports…</span>
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
            <FileText className="h-8 w-8 text-ink-muted opacity-50" />
            <p className="text-sm font-semibold text-ink">No matching reports</p>
            <p className="text-xs text-ink-muted">
              Try adjusting your search or filter selections.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="surface-muted text-xs font-semibold uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-5 py-3">ID / Source</th>
                  <th className="px-5 py-3">Crop &amp; Category</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Severity</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ff-border)]">
                {filtered.map((report) => (
                  <tr key={report.id} className="hover:bg-[var(--ff-surface-muted)]">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-semibold text-ink">
                        {report.id}
                      </p>
                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          report.isOwnDemoReport
                            ? 'bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1a3326] dark:text-[#7ee2a8]'
                            : 'bg-[var(--ff-surface-muted)] text-ink-muted'
                        }`}
                      >
                        {report.sourceLabel || 'Sample community'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{report.crop}</p>
                      <p className="text-xs text-ink-muted">{report.category}</p>
                    </td>
                    <td className="max-w-[200px] truncate px-5 py-3.5 text-xs text-ink-secondary">
                      {report.location}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          LEVEL_BADGE[report.severity] || LEVEL_BADGE.Low
                        }`}
                      >
                        {report.severity}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-ink-muted">
                      {report.date}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailReport(report)}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
                          aria-label={`View ${report.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {report.isOwnDemoReport && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(report)}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
                              aria-label={`Edit ${report.id}`}
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(report)}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
                              aria-label={`Delete ${report.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Submit / edit modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="card-surface w-full max-w-lg p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">
                {editingId ? 'Edit Demo Report' : 'Submit Field Observation'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rpt-crop" className="mb-1.5 block text-xs font-semibold text-ink">
                    Crop
                  </label>
                  <select
                    id="rpt-crop"
                    value={form.crop}
                    onChange={(e) => setForm({ ...form, crop: e.target.value })}
                    className="input-field"
                  >
                    {['Paddy', 'Maize', 'Wheat', 'Chilli'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rpt-sev" className="mb-1.5 block text-xs font-semibold text-ink">
                    Severity
                  </label>
                  <select
                    id="rpt-sev"
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                    className="input-field"
                  >
                    {['Low', 'Moderate', 'High'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rpt-cat" className="mb-1.5 block text-xs font-semibold text-ink">
                    Observation category
                  </label>
                  <select
                    id="rpt-cat"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rpt-loc" className="mb-1.5 block text-xs font-semibold text-ink">
                    Location / Plot
                  </label>
                  <input
                    id="rpt-loc"
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-field"
                  />
                  {formErrors.location && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {formErrors.location}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="rpt-desc" className="mb-1.5 block text-xs font-semibold text-ink">
                  Description
                </label>
                <textarea
                  id="rpt-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe leaf dew, crop vigor, drainage, or temperature notes…"
                  className="input-field"
                />
                {formErrors.description && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {formErrors.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save changes' : 'Submit demo report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail view modal */}
      {detailReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailReport(null)}
        >
          <div
            className="card-surface w-full max-w-md p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-ink-muted">{detailReport.id}</p>
                <h2 className="mt-0.5 text-lg font-semibold text-ink">
                  {detailReport.crop} — {detailReport.category}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailReport(null)}
                className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close detail view"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${LEVEL_BADGE[detailReport.severity] || LEVEL_BADGE.Low}`}>
                {detailReport.severity} severity
              </span>
              <span className="inline-flex rounded-full border border-subtle bg-[var(--ff-surface-muted)] px-2.5 py-0.5 text-xs text-ink-secondary">
                {detailReport.sourceLabel || 'Sample community'}
              </span>
            </div>

            <div className="surface-muted mt-4 rounded-xl p-3.5 text-xs space-y-1.5">
              <p><strong>Location:</strong> {detailReport.location}</p>
              <p><strong>Date:</strong> {detailReport.date}</p>
              {detailReport.minTempC != null && (
                <p><strong>Observed Min Temp / RH:</strong> {detailReport.minTempC}°C · {detailReport.humidityPercent}%</p>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
              {detailReport.description}
            </p>

            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary"
              >
                <Printer className="h-4 w-4" />
                Print report
              </button>
              <button type="button" onClick={() => setDetailReport(null)} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete report ${deleteTarget?.id}?`}
        description="This will remove your demo report from local storage."
        confirmLabel="Delete report"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
