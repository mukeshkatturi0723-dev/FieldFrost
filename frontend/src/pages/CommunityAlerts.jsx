import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  HelpCircle,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  createCommunityReport,
  fetchFieldReports,
} from '../services/api.js';
import {
  OBSERVATION_CATEGORIES,
  addCommunityAlert,
  loadCommunityAlerts,
  validateImageFile,
  voteCommunityAlert,
} from '../services/communityService.js';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const REPORTS_PAGE_LIMIT = 20;

function mergeUniqueReports(existing, incoming) {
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

const VERIFICATION_STYLES = {
  'Community reported':
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  'Multiple observations':
    'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
  'Requires verification':
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
};

const EMPTY_FORM = {
  crop: 'Paddy',
  village: '',
  mandal: '',
  district: 'Visakhapatnam',
  category: OBSERVATION_CATEGORIES[0],
  severity: 'Moderate',
  description: '',
  fieldRef: '',
  photoUrl: null,
};

export default function CommunityAlerts({ activeLocation, fields = [] }) {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isTe = language === 'te';
  const isLive = IS_LIVE_BACKEND_CONFIGURED;

  const [alerts, setAlerts] = useState(() => (isLive ? [] : loadCommunityAlerts()));
  const [nextToken, setNextToken] = useState(null);
  const [isLoading, setIsLoading] = useState(isLive);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchVillage, setSearchVillage] = useState('');
  const [cropFilter, setCropFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [detailAlert, setDetailAlert] = useState(null);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    village: activeLocation?.name || '',
    district: activeLocation?.admin2 || activeLocation?.admin1 || '',
  });
  const [formError, setFormError] = useState('');

  const loadLiveReports = useCallback(async ({ token = null, append = false } = {}) => {
    if (!isLive) return;
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setLoadError('');
    try {
      const res = await fetchFieldReports({
        limit: REPORTS_PAGE_LIMIT,
        nextToken: token || undefined,
      });
      const items = res.reports || [];
      setAlerts((prev) => (append ? mergeUniqueReports(prev, items) : items));
      setNextToken(res.nextToken || null);
    } catch (err) {
      setLoadError(
        err?.userMessage || err?.message || 'Unable to load community reports.'
      );
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [isLive]);

  useEffect(() => {
    if (isLive) {
      loadLiveReports();
    } else {
      setAlerts(loadCommunityAlerts());
      setNextToken(null);
      setLoadError('');
      setIsLoading(false);
    }
  }, [isLive, loadLiveReports]);

  const filtered = alerts.filter((a) => {
    if (cropFilter !== 'All' && a.crop !== cropFilter) return false;
    if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
    if (searchVillage.trim()) {
      const q = searchVillage.trim().toLowerCase();
      const hay = `${a.village} ${a.mandal} ${a.district} ${a.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.ok) {
      setFormError(check.error);
      return;
    }
    setFormError('');
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photoUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!form.village.trim()) {
      setFormError('Village name is required.');
      return;
    }
    if (!form.description.trim() || form.description.trim().length < 8) {
      setFormError('Please provide a short description (at least 8 characters).');
      return;
    }

    if (!isLive) {
      const next = addCommunityAlert(alerts, form);
      setAlerts(next);
      setFormOpen(false);
      setFormError('');
      setForm({
        ...EMPTY_FORM,
        village: activeLocation?.name || '',
        district: activeLocation?.admin2 || '',
      });
      showToast('Community observation submitted (requires verification).', 'success');
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    try {
      const res = await createCommunityReport({
        crop: form.crop,
        village: form.village.trim(),
        mandal: form.mandal.trim(),
        district: form.district.trim(),
        category: form.category,
        severity: form.severity,
        description: form.description.trim(),
      });
      if (res.report?.id) {
        setAlerts((prev) => mergeUniqueReports([res.report], prev));
      } else {
        await loadLiveReports();
      }
      setFormOpen(false);
      setForm({
        ...EMPTY_FORM,
        village: activeLocation?.name || '',
        district: activeLocation?.admin2 || '',
      });
      showToast('Community report submitted.', 'success');
    } catch (err) {
      setFormError(
        err?.userMessage || err?.message || 'Unable to submit community report.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVote = (id, type) => {
    if (isLive) return;
    const next = voteCommunityAlert(alerts, id, type);
    setAlerts(next);
    if (detailAlert?.id === id) {
      setDetailAlert(next.find((a) => a.id === id) || null);
    }
    showToast(
      type === 'confirm'
        ? 'Added your confirmation observation.'
        : 'Marked as not observed in your area.',
      'info'
    );
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {isTe ? 'సమీప రైతుల సమాచారం (కమ్యూనిటీ అలర్ట్స్)' : 'Community Field Alerts'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isTe
              ? 'సమీప గ్రామాల రైతుల పరిశీలనలు — అధికారిక హెచ్చరికలు కాదు.'
              : 'Share and confirm local weather and crop observations year-round. Clearly separated from official expert alerts.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setFormOpen(true);
          }}
          className="btn-primary w-fit text-xs"
        >
          <Plus className="h-4 w-4" />
          {isTe ? 'పరిశీలన నమోదు చేయండి' : 'Submit Observation'}
        </button>
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Provenance notice:</strong> Community observations are unverified
          farmer reports (local demo mode when AWS backend is not connected).
          They are never automatically marked as expert-verified.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchVillage}
            onChange={(e) => setSearchVillage(e.target.value)}
            placeholder="Search by village, mandal, or district…"
            className="input-field pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="rounded-xl border border-subtle bg-[var(--ff-surface)] px-3 py-2 text-xs font-medium text-ink outline-none"
            aria-label="Filter by crop"
          >
            {['All', 'Paddy', 'Maize', 'Wheat', 'Chilli'].map((c) => (
              <option key={c} value={c}>Crop: {c}</option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-subtle bg-[var(--ff-surface)] px-3 py-2 text-xs font-medium text-ink outline-none"
            aria-label="Filter by category"
          >
            <option value="All">Category: All</option>
            {OBSERVATION_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Alerts Grid */}
      {filtered.length === 0 ? (
        <div className="card-surface p-12 text-center text-sm text-ink-muted">
          No community alerts match your current filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article key={item.id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      VERIFICATION_STYLES[item.verificationStatus] || VERIFICATION_STYLES['Community reported']
                    }`}
                  >
                    {item.verificationStatus === 'Multiple observations' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <HelpCircle className="h-3 w-3" />
                    )}
                    {item.verificationStatus}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">{item.id}</span>
                </div>

                {item.photoUrl && (
                  <img
                    src={item.photoUrl}
                    alt={`${item.crop} observation in ${item.village}`}
                    className="mt-3 h-36 w-full rounded-xl object-cover border border-subtle"
                  />
                )}

                <h2 className="mt-3 text-base font-semibold text-ink">
                  {item.crop} — {item.category}
                </h2>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 text-[#2f855a]" />
                  {[item.village, item.mandal, item.district].filter(Boolean).join(', ')}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {item.description}
                </p>
                <p className="mt-2 text-[10px] text-ink-muted">
                  {new Date(item.timestamp).toLocaleString()} · {item.source}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleVote(item.id, 'confirm')}
                    className="inline-flex items-center gap-1 rounded-lg border border-subtle px-2 py-1 text-[11px] font-medium text-ink hover:bg-[#e6f3ec] dark:hover:bg-[#1f3b2e] cursor-pointer"
                  >
                    <ThumbsUp className="h-3 w-3 text-[#2f855a]" />
                    Confirm ({item.confirmations})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVote(item.id, 'notObserved')}
                    className="inline-flex items-center gap-1 rounded-lg border border-subtle px-2 py-1 text-[11px] font-medium text-ink-muted hover:bg-[var(--ff-surface-muted)] cursor-pointer"
                  >
                    <ThumbsDown className="h-3 w-3" />
                    {item.notObserved}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailAlert(item)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Details
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Submit Community Observation</h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Crop</label>
                  <select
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
                  <label className="mb-1 block text-xs font-semibold text-ink">Severity</label>
                  <select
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {OBSERVATION_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Village *</label>
                  <input
                    type="text"
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Mandal</label>
                  <input
                    type="text"
                    value={form.mandal}
                    onChange={(e) => setForm({ ...form, mandal: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">District</label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              {fields.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Field reference (optional)</label>
                  <select
                    value={form.fieldRef}
                    onChange={(e) => setForm({ ...form, fieldRef: e.target.value })}
                    className="input-field"
                  >
                    <option value="">None</option>
                    {fields.map((f) => (
                      <option key={f.id} value={f.name}>{f.name} ({f.cropId})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Description *</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what you observed in the field…"
                  className="input-field"
                />
              </div>

              <div>
                <label className="btn-secondary w-full cursor-pointer justify-center text-xs">
                  <Camera className="h-4 w-4 text-[#2f855a]" />
                  Attach photo (JPEG/PNG/WebP, max 3 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                {form.photoUrl && (
                  <img
                    src={form.photoUrl}
                    alt="Preview"
                    className="mt-2 h-28 w-full rounded-xl object-cover border border-subtle"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Submit alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailAlert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailAlert(null)}
        >
          <div
            className="card-surface w-full max-w-md p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-ink-muted">{detailAlert.id}</p>
                <h2 className="text-lg font-semibold text-ink">
                  {detailAlert.crop} — {detailAlert.category}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailAlert(null)}
                className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {detailAlert.photoUrl && (
              <img
                src={detailAlert.photoUrl}
                alt="Observation"
                className="mt-3 h-44 w-full rounded-xl object-cover border border-subtle"
              />
            )}
            <div className="surface-muted mt-3 rounded-xl p-3 text-xs space-y-1">
              <p><strong>Location:</strong> {[detailAlert.village, detailAlert.mandal, detailAlert.district].filter(Boolean).join(', ')}</p>
              <p><strong>Status:</strong> {detailAlert.verificationStatus}</p>
              <p><strong>Severity:</strong> {detailAlert.severity}</p>
              <p><strong>Time:</strong> {new Date(detailAlert.timestamp).toLocaleString()}</p>
              {detailAlert.fieldRef && <p><strong>Field ref:</strong> {detailAlert.fieldRef}</p>}
            </div>
            <p className="mt-3 text-sm text-ink-secondary">{detailAlert.description}</p>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setDetailAlert(null)} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
