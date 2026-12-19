import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  createBackendField,
  deleteBackendField,
  fetchBackendFieldRisk,
  fetchBackendFields,
  updateBackendField,
} from '../services/api.js';
import {
  createField,
  deleteField,
  loadFields,
  updateField,
} from '../services/fieldsService.js';
import { INDIAN_CROPS } from '../data/indianCrops.js';

const FIELDS_PAGE_LIMIT = 20;

const createEmptyForm = (activeLocation = null) => ({
  name: '',
  cropId: 'paddy',
  location: activeLocation?.name || '',
  size: '',
  unit: 'acres',
  stage: '',
  latitude:
    activeLocation?.latitude !== undefined && activeLocation?.latitude !== null
      ? String(activeLocation.latitude)
      : '',
  longitude:
    activeLocation?.longitude !== undefined && activeLocation?.longitude !== null
      ? String(activeLocation.longitude)
      : '',
  notes: '',
});

function mergeUniqueFields(existing, incoming) {
  const seen = new Set(existing.map((f) => f.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (item?.id && !seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

function buildFieldPayload(form) {
  // Never include ownerId; backend derives ownerId strictly from JWT claims.
  const payload = {
    name: form.name.trim(),
    cropId: form.cropId,
    location: form.location.trim(),
    size: Number(form.size),
    unit: form.unit || 'acres',
    stage: form.stage.trim(),
    notes: form.notes.trim(),
  };

  if (form.latitude.trim() !== '') {
    payload.latitude = Number(form.latitude);
  }
  if (form.longitude.trim() !== '') {
    payload.longitude = Number(form.longitude);
  }
  return payload;
}

export default function MyFields({
  crops = [],
  activeLocation = null,
  onDataChanged = null,
  onInspectCropRisk,
}) {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const isLive = IS_LIVE_BACKEND_CONFIGURED;

  const [fields, setFields] = useState(() => (isLive ? [] : loadFields()));
  const [nextToken, setNextToken] = useState(null);
  const [isLoading, setIsLoading] = useState(isLive);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createEmptyForm(activeLocation));
  const [cropSearch, setCropSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [riskByFieldId, setRiskByFieldId] = useState({});
  const [riskLoadingId, setRiskLoadingId] = useState(null);
  const [riskErrorByFieldId, setRiskErrorByFieldId] = useState({});

  const loadLiveFields = useCallback(async ({ token = null, append = false } = {}) => {
    if (!isLive) return;
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setLoadError('');

    try {
      const res = await fetchBackendFields({
        limit: FIELDS_PAGE_LIMIT,
        nextToken: token || undefined,
      });
      setFields((prev) =>
        append ? mergeUniqueFields(prev, res.fields) : res.fields
      );
      setNextToken(res.nextToken || null);
    } catch (err) {
      setLoadError(err?.userMessage || err?.message || 'Unable to load fields from the server.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [isLive]);

  useEffect(() => {
    if (isLive) {
      loadLiveFields();
    } else {
      setFields(loadFields());
      setNextToken(null);
      setLoadError('');
      setIsLoading(false);
    }
  }, [isLive, loadLiveFields]);

  const openAdd = () => {
    setEditingId(null);
    setForm(createEmptyForm(activeLocation));
    setCropSearch('');
    setErrors({});
    setSubmitError('');
    setModalOpen(true);
  };

  const openEdit = (field) => {
    setEditingId(field.id);
    setCropSearch('');
    setForm({
      name: field.name || '',
      cropId: field.cropId || 'paddy',
      location: field.location || '',
      size: field.size !== undefined && field.size !== null ? String(field.size) : '',
      unit: field.unit || 'acres',
      stage: field.stage || '',
      latitude:
        field.latitude !== undefined && field.latitude !== null
          ? String(field.latitude)
          : '',
      longitude:
        field.longitude !== undefined && field.longitude !== null
          ? String(field.longitude)
          : '',
      notes: field.notes || '',
    });
    setErrors({});
    setSubmitError('');
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Field name is required.';
    if (!form.location.trim()) next.location = 'Location is required.';
    if (!form.size || Number.isNaN(Number(form.size)) || Number(form.size) <= 0) {
      next.size = 'Enter a positive field size.';
    }

    const hasLat = form.latitude.trim() !== '';
    const hasLon = form.longitude.trim() !== '';
    if (hasLat !== hasLon) {
      next.coordinates = 'Enter both latitude and longitude, or leave both blank.';
    } else if (hasLat && hasLon) {
      const lat = Number(form.latitude);
      const lon = Number(form.longitude);
      if (Number.isNaN(lat) || lat < -90 || lat > 90) {
        next.latitude = 'Latitude must be between -90 and 90.';
      }
      if (Number.isNaN(lon) || lon < -180 || lon > 180) {
        next.longitude = 'Longitude must be between -180 and 180.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setSubmitError('');
    if (!validate()) return;

    if (!isLive) {
      if (editingId) {
        setFields((prev) => updateField(prev, editingId, form));
        showToast('Field details updated.', 'success');
      } else {
        setFields((prev) => createField(prev, form));
        showToast(`Added field “${form.name.trim()}”.`, 'success');
      }
      setModalOpen(false);
      return;
    }

    const payload = buildFieldPayload(form);
    setIsSaving(true);
    try {
      if (editingId) {
        const res = await updateBackendField(editingId, payload);
        if (!res?.field?.id) {
          throw new Error('Server returned an invalid field record after update.');
        }
        setFields((prev) =>
          prev.map((item) => (item.id === editingId ? res.field : item))
        );
        showToast('Field details updated.', 'success');
      } else {
        const res = await createBackendField(payload);
        if (!res?.field?.id) {
          throw new Error('Server returned an invalid field record after creation.');
        }
        setFields((prev) => mergeUniqueFields([res.field], prev));
        showToast(`Added field “${payload.name}”.`, 'success');
      }
      setModalOpen(false);
      onDataChanged?.();
    } catch (err) {
      setSubmitError(err?.userMessage || err?.message || 'Unable to save field right now.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    if (!isLive) {
      setFields((prev) => deleteField(prev, deleteTarget.id));
      showToast(`Deleted field “${deleteTarget.name}”.`, 'info');
      setDeleteTarget(null);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteBackendField(deleteTarget.id);
      setFields((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setRiskByFieldId((prev) => {
        const next = { ...prev };
        delete next[deleteTarget.id];
        return next;
      });
      showToast(`Deleted field “${deleteTarget.name}”.`, 'info');
      setDeleteTarget(null);
      onDataChanged?.();
    } catch (err) {
      showToast(err?.userMessage || err?.message || 'Unable to delete field.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCheckLiveRisk = async (field) => {
    if (!isLive || riskLoadingId === field.id) return;
    setRiskLoadingId(field.id);
    setRiskErrorByFieldId((prev) => ({ ...prev, [field.id]: '' }));
    try {
      const res = await fetchBackendFieldRisk(field.id);
      setRiskByFieldId((prev) => ({ ...prev, [field.id]: res.risk }));
    } catch (err) {
      setRiskErrorByFieldId((prev) => ({
        ...prev,
        [field.id]: err?.userMessage || err?.message || 'Unable to load field risk.',
      }));
    } finally {
      setRiskLoadingId(null);
    }
  };

  const getCrop = (id) => {
    const found = crops.find((c) => c.id === id);
    if (found) return found;
    const indian = INDIAN_CROPS.find((c) => c.id === id);
    return {
      id: id || 'paddy',
      name: indian?.name || id,
      risk: { level: 'Low', score: 0 },
    };
  };

  const filteredCropOptions = (() => {
    const q = cropSearch.trim().toLowerCase();
    const matches = INDIAN_CROPS.filter((c) =>
      `${c.name} ${c.group}`.toLowerCase().includes(q)
    );
    const selectedCrop = INDIAN_CROPS.find((c) => c.id === form.cropId);
    if (selectedCrop && !matches.some((c) => c.id === selectedCrop.id)) {
      return [selectedCrop, ...matches];
    }
    return matches;
  })();

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {t('navMyFields')}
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
              ? 'Manage your fields stored securely in your FieldFrost account.'
              : "Save your plots locally in demo mode and jump straight to each crop's risk summary."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isLive && (
            <button
              type="button"
              onClick={() => loadLiveFields()}
              disabled={isLoading}
              className="btn-secondary text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
          <button type="button" onClick={openAdd} className="btn-primary w-fit">
            <Plus className="h-4 w-4" />
            {t('addField')}
          </button>
        </div>
      </section>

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
            onClick={() => loadLiveFields()}
            className="font-semibold underline hover:no-underline cursor-pointer w-fit"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <section className="card-surface flex flex-col items-center justify-center gap-3 px-6 py-16 text-sm text-ink-muted">
          <Loader2 className="h-6 w-6 animate-spin text-[#2f855a]" />
          <span>Loading your fields...</span>
        </section>
      ) : fields.length === 0 ? (
        <section className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
          <MapPin className="h-9 w-9 text-ink-muted opacity-50" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            {loadError ? 'Fields unavailable' : 'No fields saved yet'}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            {loadError
              ? 'Resolve the error above and try refreshing.'
              : 'Add your first field plot to track crop risk summaries quickly.'}
          </p>
          {!loadError && (
            <button type="button" onClick={openAdd} className="btn-primary mt-4">
              <Plus className="h-4 w-4" />
              Add your first field
            </button>
          )}
        </section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {fields.map((field) => {
              const crop = getCrop(field.cropId);
              const liveRisk = riskByFieldId[field.id];
              const riskError = riskErrorByFieldId[field.id];
              const badge = isLive
                ? !liveRisk
                  ? 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  : liveRisk.status === 'elevated'
                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800'
                  : liveRisk.status === 'monitor'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                  : 'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]'
                : crop.risk.level === 'High'
                ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800'
                : crop.risk.level === 'Moderate'
                ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                : 'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]';
              return (
                <article key={field.id} className="card-surface flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-semibold text-ink">
                          {field.name}
                        </h2>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                          <MapPin className="h-3.5 w-3.5" />
                          {field.location || 'Location not set'}
                        </p>
                      </div>
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge}`}>
                        {isLive
                          ? liveRisk
                            ? `${liveRisk.status} (${liveRisk.experimentalScore})`
                            : 'Risk not checked'
                          : `${crop.risk.level} Risk`}
                      </span>
                    </div>

                    <div className="surface-muted mt-4 grid grid-cols-2 gap-3 rounded-xl p-3 text-xs">
                      <div>
                        <p className="text-ink-muted">Crop</p>
                        <p className="mt-0.5 flex items-center gap-1 font-semibold text-ink">
                          <Sprout className="h-3.5 w-3.5 text-[#2f855a] dark:text-[#6ed497]" />
                          {t(`cropNames.${crop.id}`) || crop.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-muted">Approx. Size</p>
                        <p className="mt-0.5 font-semibold text-ink">
                          {field.size} {field.unit}
                        </p>
                      </div>
                    </div>

                    {field.stage && (
                      <p className="mt-2.5 text-xs text-ink-muted">
                        Stage: <span className="font-medium text-ink">{field.stage}</span>
                      </p>
                    )}

                    {field.notes && (
                      <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                        {field.notes}
                      </p>
                    )}

                    {liveRisk && (
                      <div className="mt-3 rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-3 text-xs">
                        <p className="font-semibold text-ink">
                          Experimental Risk Score: {liveRisk.experimentalScore} ({liveRisk.status})
                        </p>
                        {liveRisk.reasons?.[0] && (
                          <p className="mt-1 text-ink-secondary">{liveRisk.reasons[0]}</p>
                        )}
                        {liveRisk.disclaimer && (
                          <p className="mt-1.5 text-[10px] text-ink-muted">{liveRisk.disclaimer}</p>
                        )}
                      </div>
                    )}

                    {riskError && (
                      <p className="mt-2 text-xs text-red-600 dark:text-red-400">{riskError}</p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3.5">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onInspectCropRisk(crop.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
                      >
                        View crop risk
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      {isLive && (
                        <button
                          type="button"
                          onClick={() => handleCheckLiveRisk(field)}
                          disabled={riskLoadingId === field.id}
                          className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink disabled:opacity-50 cursor-pointer"
                        >
                          {riskLoadingId === field.id && <Loader2 className="h-3 w-3 animate-spin" />}
                          Live risk
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(field)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
                        aria-label={`Edit ${field.name}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(field)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
                        aria-label={`Delete ${field.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {isLive && nextToken && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => loadLiveFields({ token: nextToken, append: true })}
                disabled={isLoadingMore}
                className="btn-secondary disabled:opacity-60"
              >
                {isLoadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoadingMore ? 'Loading more...' : 'Load more fields'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Add/Edit modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => !isSaving && setModalOpen(false)}
        >
          <div
            className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">
                {editingId ? 'Edit Field' : 'Add New Field'}
              </h2>
              <button
                type="button"
                onClick={() => !isSaving && setModalOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label htmlFor="fld-name" className="mb-1.5 block text-xs font-semibold text-ink">
                  Field name
                </label>
                <input
                  id="fld-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. North Canal Plot"
                  className="input-field"
                />
                {errors.name && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fld-crop" className="mb-1.5 block text-xs font-semibold text-ink">
                    Crop (Search 24+ Indian crops)
                  </label>
                  <input
                    type="text"
                    value={cropSearch}
                    onChange={(e) => setCropSearch(e.target.value)}
                    placeholder="Search crop (e.g. Cotton, Tomato)…"
                    className="input-field mb-1.5 py-1.5 text-xs"
                  />
                  <select
                    id="fld-crop"
                    value={form.cropId}
                    onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                    className="input-field"
                  >
                    {filteredCropOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.group})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="fld-loc" className="mb-1.5 block text-xs font-semibold text-ink">
                    Location
                  </label>
                  <input
                    id="fld-loc"
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Enter village or town"
                    className="input-field"
                  />
                  {errors.location && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.location}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label htmlFor="fld-size" className="mb-1.5 block text-xs font-semibold text-ink">
                    Approximate size
                  </label>
                  <input
                    id="fld-size"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    placeholder="2.5"
                    className="input-field"
                  />
                  {errors.size && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.size}</p>}
                </div>
                <div>
                  <label htmlFor="fld-unit" className="mb-1.5 block text-xs font-semibold text-ink">
                    Unit
                  </label>
                  <select
                    id="fld-unit"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="input-field"
                  >
                    <option value="acres">Acres</option>
                    <option value="hectares">Hectares</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="fld-stage" className="mb-1.5 block text-xs font-semibold text-ink">
                  Crop stage (optional)
                </label>
                <input
                  id="fld-stage"
                  type="text"
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value })}
                  placeholder="e.g. Vegetative, Flowering, Grain filling"
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="fld-lat" className="mb-1.5 block text-xs font-semibold text-ink">
                    Latitude (optional)
                  </label>
                  <input
                    id="fld-lat"
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    placeholder="e.g. 17.6868"
                    className="input-field"
                  />
                  {errors.latitude && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.latitude}</p>}
                </div>
                <div>
                  <label htmlFor="fld-lon" className="mb-1.5 block text-xs font-semibold text-ink">
                    Longitude (optional)
                  </label>
                  <input
                    id="fld-lon"
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    placeholder="e.g. 83.2185"
                    className="input-field"
                  />
                  {errors.longitude && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.longitude}</p>}
                </div>
              </div>
              {errors.coordinates && (
                <p className="-mt-2 text-xs text-red-600 dark:text-red-400">{errors.coordinates}</p>
              )}

              <div>
                <label htmlFor="fld-notes" className="mb-1.5 block text-xs font-semibold text-ink">
                  Notes (optional)
                </label>
                <textarea
                  id="fld-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Soil, drainage, or stage notes…"
                  className="input-field"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={isSaving}
                  className="btn-secondary disabled:opacity-60"
                >
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60">
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSaving ? 'Saving...' : editingId ? 'Save changes' : 'Add field'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete “${deleteTarget?.name}”?`}
        description={
          isLive
            ? 'This will permanently delete the field from your FieldFrost account. This action cannot be undone.'
            : 'This will remove the field from your local demo list. This action cannot be undone.'
        }
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete field'}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
