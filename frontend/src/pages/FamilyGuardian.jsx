import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  HeartHandshake,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import {
  IS_LIVE_BACKEND_CONFIGURED,
  createBackendFarmer,
  deleteBackendFarmer,
  fetchBackendFarmers,
} from '../services/api.js';
import {
  RELATIONSHIPS,
  addFarmToFarmer,
  addFarmer,
  deleteFarmer,
} from '../services/familyService.js';
import { useToast } from '../context/ToastContext.jsx';

const FARMERS_PAGE_LIMIT = 20;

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

const EMPTY_FARMER = {
  fullName: '',
  relationship: 'Father',
  phone: '',
  village: '',
  mandal: '',
  district: 'Visakhapatnam',
  state: 'Andhra Pradesh',
  preferredLanguage: 'te',
  consentGiven: false,
};

const EMPTY_FARM = {
  name: '',
  village: '',
  mandal: '',
  district: 'Visakhapatnam',
  size: '',
  unit: 'acres',
};

export default function FamilyGuardian({
  farmers,
  onUpdateFarmers,
  fields = [],
  weatherPayload,
  onNavigate,
  onDataChanged = null,
}) {
  const { showToast } = useToast();
  const isLive = IS_LIVE_BACKEND_CONFIGURED;

  const [liveFarmers, setLiveFarmers] = useState([]);
  const [nextToken, setNextToken] = useState(null);
  const [isLoading, setIsLoading] = useState(isLive);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [farmerModal, setFarmerModal] = useState(false);
  const [farmModalFor, setFarmModalFor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [farmerForm, setFarmerForm] = useState(EMPTY_FARMER);
  const [farmForm, setFarmForm] = useState(EMPTY_FARM);
  const [error, setError] = useState('');

  const activeFarmers = isLive ? liveFarmers : farmers;

  const loadLiveFarmers = useCallback(async ({ token = null, append = false } = {}) => {
    if (!isLive) return;
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setLoadError('');
    try {
      const res = await fetchBackendFarmers({
        limit: FARMERS_PAGE_LIMIT,
        nextToken: token || undefined,
      });
      setLiveFarmers((prev) =>
        append ? mergeUniqueById(prev, res.farmers) : res.farmers
      );
      setNextToken(res.nextToken || null);
    } catch (err) {
      setLoadError(err?.userMessage || err?.message || 'Unable to load family farmers.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [isLive]);

  useEffect(() => {
    if (isLive) {
      loadLiveFarmers();
    } else {
      setLoadError('');
      setNextToken(null);
      setIsLoading(false);
    }
  }, [isLive, loadLiveFarmers]);

  const handleSaveFarmer = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setError('');
    if (!farmerForm.fullName.trim()) {
      setError('Farmer full name is required.');
      return;
    }
    if (!farmerForm.village.trim()) {
      setError('Village name is required.');
      return;
    }
    if (!farmerForm.consentGiven) {
      setError('Please confirm consent before registering another person’s farm or phone number.');
      return;
    }

    if (!isLive) {
      try {
        const next = addFarmer(farmers, farmerForm);
        onUpdateFarmers(next);
        setFarmerModal(false);
        setFarmerForm(EMPTY_FARMER);
        showToast('Family farmer registered for remote monitoring.', 'success');
      } catch (err) {
        setError(err.message);
      }
      return;
    }

    setIsSaving(true);
    try {
      // Never send ownerId; backend derives ownership from verified JWT claims.
      const res = await createBackendFarmer({
        fullName: farmerForm.fullName.trim(),
        relationship: farmerForm.relationship,
        phone: farmerForm.phone.trim(),
        village: farmerForm.village.trim(),
        mandal: farmerForm.mandal.trim(),
        district: farmerForm.district.trim(),
        state: farmerForm.state.trim(),
        preferredLanguage: farmerForm.preferredLanguage,
        consentGiven: true,
      });
      if (!res?.farmer?.id) {
        throw new Error('Server returned an invalid farmer record.');
      }
      setLiveFarmers((prev) => mergeUniqueById([res.farmer], prev));
      setFarmerModal(false);
      setFarmerForm(EMPTY_FARMER);
      showToast('Family farmer registered securely.', 'success');
      onDataChanged?.();
    } catch (err) {
      setError(err?.userMessage || err?.message || 'Unable to register farmer right now.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveFarm = (e) => {
    e.preventDefault();
    if (isLive) return;
    if (!farmForm.name.trim()) {
      setError('Farm name is required.');
      return;
    }
    const next = addFarmToFarmer(farmers, farmModalFor.id, farmForm);
    onUpdateFarmers(next);
    setFarmModalFor(null);
    setFarmForm(EMPTY_FARM);
    setError('');
    showToast('Farm added under farmer profile.', 'success');
  };

  const handleDeleteFarmer = async () => {
    if (!deleteTarget || isDeleting) return;

    if (!isLive) {
      onUpdateFarmers(deleteFarmer(farmers, deleteTarget.id));
      showToast(`Removed ${deleteTarget.fullName} from Family Guardian.`, 'info');
      setDeleteTarget(null);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteBackendFarmer(deleteTarget.id);
      setLiveFarmers((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast(`Removed ${deleteTarget.fullName} from Family Guardian.`, 'info');
      setDeleteTarget(null);
      onDataChanged?.();
    } catch (err) {
      showToast(err?.userMessage || err?.message || 'Unable to remove farmer record.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const weather = weatherPayload?.weather;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#2f855a] dark:text-[#6ed497]">
            <HeartHandshake className="h-4 w-4" />
            Family Guardian Network
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Monitor Your Family&apos;s Farm
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Register your father&apos;s or mother&apos;s farm and monitor weather, crops, and alerts remotely — even if they use a basic phone.
          </p>
        </div>

        <div className="flex items-center gap-2">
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
          {isLive && (
            <button
              type="button"
              onClick={() => loadLiveFarmers()}
              disabled={isLoading}
              className="btn-secondary text-xs disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setError('');
              setFarmerModal(true);
            }}
            className="btn-primary w-fit"
          >
            <UserPlus className="h-4 w-4" />
            Add Farmer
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
            onClick={() => loadLiveFarmers()}
            className="font-semibold underline hover:no-underline cursor-pointer w-fit"
          >
            Try again
          </button>
        </div>
      )}

      {/* Registered Farmers */}
      {isLoading ? (
        <section className="card-surface flex flex-col items-center justify-center gap-3 p-12 text-sm text-ink-muted">
          <Loader2 className="h-6 w-6 animate-spin text-[#2f855a]" />
          <span>Loading family farmer records...</span>
        </section>
      ) : activeFarmers.length === 0 ? (
        <section className="card-surface flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#6ed497]">
            <HeartHandshake className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-ink">
            {loadError ? 'Farmer records unavailable' : 'No family farmer registered yet'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-ink-secondary">
            {loadError
              ? 'Resolve the error above and try refreshing.'
              : "Add your father's or mother's farm to monitor their village weather, crop health observations, and alerts remotely."}
          </p>
          {!loadError && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setFarmerModal(true);
              }}
              className="btn-primary mt-5"
            >
              <Plus className="h-4 w-4" />
              Register Family Farm
            </button>
          )}
        </section>
      ) : (
        <>
        <div className="grid gap-4 lg:grid-cols-2">
          {activeFarmers.map((farmer) => {
            const farms = farmer.farms || [];
            const linkedFields = fields.filter(
              (f) => f.farmerId === farmer.id || f.location?.toLowerCase() === farmer.village?.toLowerCase()
            );
            const maskedPhone = farmer.phoneMasked
              ? farmer.phoneMasked
              : farmer.phone
              ? `••••••${farmer.phone.replace(/\D/g, '').slice(-4)}`
              : 'Not provided';

            return (
              <article key={farmer.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex rounded-full bg-[#e6f3ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#7ee2a8]">
                        {farmer.relationship}&apos;s Farm
                      </span>
                      <h2 className="mt-2 text-xl font-semibold text-ink">{farmer.fullName}</h2>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 text-[#2f855a]" />
                        {[farmer.village, farmer.mandal, farmer.district, farmer.state].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(farmer)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 cursor-pointer"
                      aria-label={`Remove ${farmer.fullName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="surface-muted mt-4 grid grid-cols-3 gap-3 rounded-xl p-3 text-center text-xs">
                    <div>
                      <p className="text-ink-muted">Farms</p>
                      <p className="mt-0.5 text-lg font-semibold text-ink">{farms.length}</p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Fields</p>
                      <p className="mt-0.5 text-lg font-semibold text-ink">{linkedFields.length}</p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Weather</p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {weather ? `${weather.temperatureC}°C` : '—'}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#2f855a]" />
                    Consent recorded · Private contact: {maskedPhone} · Language: {farmer.preferredLanguage.toUpperCase()}
                  </p>

                  {farms.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                        Registered Farms
                      </p>
                      {farms.map((frm) => (
                        <div key={frm.id} className="surface-muted flex items-center justify-between rounded-lg px-3 py-2 text-xs">
                          <span className="font-semibold text-ink">{frm.name}</span>
                          <span className="text-ink-muted">{frm.size} {frm.unit} · {frm.village}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-subtle pt-4">
                  {!isLive && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setFarmForm({
                          ...EMPTY_FARM,
                          village: farmer.village,
                          mandal: farmer.mandal,
                          district: farmer.district,
                        });
                        setFarmModalFor(farmer);
                      }}
                      className="btn-secondary text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Farm
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('fields')}
                    className="btn-secondary text-xs"
                  >
                    View Fields
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('weather')}
                    className="btn-primary text-xs"
                  >
                    View Weather
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {isLive && nextToken && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => loadLiveFarmers({ token: nextToken, append: true })}
              disabled={isLoadingMore}
              className="btn-secondary disabled:opacity-60"
            >
              {isLoadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoadingMore ? 'Loading more...' : 'Load more farmers'}
            </button>
          </div>
        )}
        </>
      )}

      {/* Future Scope — Farmer Communication Channels (HONEST, NO FAKE DELIVERY) */}
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink">Farmer Communication</h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Designed for farmers who use basic phones without smartphones.
            </p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            Future Scope · Planned integration
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            {
              title: 'WhatsApp Notifications',
              icon: MessageSquare,
              desc: 'Future Scope — Requires official WhatsApp Business API configuration, approved templates, user opt-in, and applicable messaging charges.',
            },
            {
              title: 'SMS Alerts',
              icon: Smartphone,
              desc: 'Future Scope — Requires SMS provider configuration, Indian TRAI DLT registration, opt-out handling, and messaging charges.',
            },
            {
              title: 'Automated Voice Calls',
              icon: Phone,
              desc: 'Future Scope — Requires telephony provider configuration and call charges to deliver Telugu/regional alerts to basic phones.',
            },
          ].map(({ title, icon: Icon, desc }) => (
            <div key={title} className="surface-muted rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Icon className="h-4 w-4 text-[#2f855a]" />
                  {title}
                </p>
                <span className="text-[10px] font-semibold text-ink-muted">Planned</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Register Farmer Modal */}
      {farmerModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setFarmerModal(false)}
        >
          <div
            className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Register Family Farmer</h2>
              <button type="button" onClick={() => setFarmerModal(false)} className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveFarmer} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Full name *</label>
                  <input
                    type="text"
                    value={farmerForm.fullName}
                    onChange={(e) => setFarmerForm({ ...farmerForm, fullName: e.target.value })}
                    placeholder="e.g. Venkata Rao"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Relationship</label>
                  <select
                    value={farmerForm.relationship}
                    onChange={(e) => setFarmerForm({ ...farmerForm, relationship: e.target.value })}
                    className="input-field"
                  >
                    {RELATIONSHIPS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Mobile number (private)</label>
                  <input
                    type="tel"
                    value={farmerForm.phone}
                    onChange={(e) => setFarmerForm({ ...farmerForm, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Preferred language</label>
                  <select
                    value={farmerForm.preferredLanguage}
                    onChange={(e) => setFarmerForm({ ...farmerForm, preferredLanguage: e.target.value })}
                    className="input-field"
                  >
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Village *</label>
                  <input
                    type="text"
                    value={farmerForm.village}
                    onChange={(e) => setFarmerForm({ ...farmerForm, village: e.target.value })}
                    placeholder="e.g. Devulapalle"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Mandal</label>
                  <input
                    type="text"
                    value={farmerForm.mandal}
                    onChange={(e) => setFarmerForm({ ...farmerForm, mandal: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">District</label>
                  <input
                    type="text"
                    value={farmerForm.district}
                    onChange={(e) => setFarmerForm({ ...farmerForm, district: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">State</label>
                  <input
                    type="text"
                    value={farmerForm.state}
                    onChange={(e) => setFarmerForm({ ...farmerForm, state: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-3 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={farmerForm.consentGiven}
                  onChange={(e) => setFarmerForm({ ...farmerForm, consentGiven: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-[#163a2b]"
                />
                <span>
                  I confirm I have this family member&apos;s permission to register their farm details and contact number privately in FieldFrost.
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFarmerModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Register Farmer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Farm Modal */}
      {farmModalFor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setFarmModalFor(null)}
        >
          <div className="card-surface w-full max-w-md p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-ink">Add Farm for {farmModalFor.fullName}</h2>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
            <form onSubmit={handleSaveFarm} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Farm name *</label>
                <input
                  type="text"
                  value={farmForm.name}
                  onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })}
                  placeholder="e.g. East Canal Farm"
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Size</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={farmForm.size}
                    onChange={(e) => setFarmForm({ ...farmForm, size: e.target.value })}
                    placeholder="3.5"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Unit</label>
                  <select
                    value={farmForm.unit}
                    onChange={(e) => setFarmForm({ ...farmForm, unit: e.target.value })}
                    className="input-field"
                  >
                    <option value="acres">Acres</option>
                    <option value="hectares">Hectares</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Village</label>
                <input
                  type="text"
                  value={farmForm.village}
                  onChange={(e) => setFarmForm({ ...farmForm, village: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFarmModalFor(null)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Farm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.fullName}?`}
        description="This removes this farmer record from your local Family Guardian list."
        confirmLabel="Remove"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteFarmer}
      />
    </div>
  );
}
