import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Layers,
  MapPin,
  Search,
  Sprout,
  Sun,
} from 'lucide-react';
import { INDIAN_CROPS } from '../data/indianCrops.js';
import { SOIL_TYPES, getCropStarterDetails } from '../data/cropAdvisorData.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const TONE_CLASSES = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
  green: 'border-[#b7dcc6] bg-[#e6f3ec] text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]',
  amber: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
  slate: 'border-subtle bg-[var(--ff-surface-muted)] text-ink-secondary',
};

export default function CropSoilAdvisor({ activeLocation = null, defaultCropIds = [] }) {
  const { language } = useLanguage();
  const isTe = language === 'te';

  const [soilType, setSoilType] = useState('loamy');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropIds, setSelectedCropIds] = useState(() => {
    const initial = [];
    for (const id of defaultCropIds) {
      const clean = String(id || '').toLowerCase().trim();
      if (clean && !initial.includes(clean)) initial.push(clean);
    }
    if (initial.length === 0) return ['paddy', 'lemon'];
    return initial.slice(0, 4);
  });

  const toggleCrop = (cropId) => {
    setSelectedCropIds((prev) =>
      prev.includes(cropId) ? prev.filter((id) => id !== cropId) : [...prev, cropId]
    );
  };

  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INDIAN_CROPS.slice(0, 24);
    return INDIAN_CROPS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const selectedProfiles = useMemo(
    () => selectedCropIds.map((id) => getCropStarterDetails(id, soilType, activeLocation)),
    [selectedCropIds, soilType, activeLocation]
  );

  const selectedSoilObj = SOIL_TYPES.find((s) => s.id === soilType) || SOIL_TYPES[0];

  return (
    <section className="card-surface p-5 sm:p-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#2f855a]" />
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {isTe
                ? 'నేల & ప్రాంతం ఆధారంగా పంట ఎంపిక సహాయకుడు'
                : 'Crop Starter Advisor: Location & Soil Match'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {isTe
              ? 'మీ నేల రకం మరియు మీరు ప్రారంభించాలనుకుంటున్న పంటలను ఎంచుకుని, వాటి లాభాలు మరియు నష్టాలను పోల్చి చూడండి.'
              : 'Pick your soil type and select multiple crops you want to start to compare suitability, pros, and risks.'}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#b7dcc6] bg-[#f2f9f5] px-3 py-1 text-xs font-medium text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
          <MapPin className="h-3.5 w-3.5" />
          {activeLocation?.name || 'India'}
          {activeLocation?.admin1 ? `, ${activeLocation.admin1}` : ''}
        </span>
      </div>

      {/* Controls: Soil Type + Multi-Crop Search & Selection */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="ff-soil-type-select"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            {isTe ? 'నేల రకం ఎంచుకోండి' : '1. Select Your Soil Type'}
          </label>
          <select
            id="ff-soil-type-select"
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            className="w-full rounded-xl border border-subtle bg-[var(--ff-surface)] px-3.5 py-2.5 text-sm text-ink focus:border-[#2f855a] focus:outline-none"
          >
            {SOIL_TYPES.map((s) => (
              <option key={s.id} value={s.id}>
                {isTe ? s.nameTe : s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="ff-advisor-crop-search"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            {isTe ? 'పంటలను వెతకండి (ఒకటి కంటే ఎక్కువ)' : '2. Search & Select Multiple Crops'}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="ff-advisor-crop-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isTe ? 'ఉదా: నిమ్మ, పత్తి, టమాటా…' : 'Search lemon, cotton, tomato, paddy…'}
              className="w-full rounded-xl border border-subtle bg-[var(--ff-surface)] py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-[#2f855a] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Multi-select crop chips */}
      <div className="flex flex-wrap gap-2">
        {filteredCrops.map((crop) => {
          const active = selectedCropIds.includes(crop.id);
          return (
            <button
              key={crop.id}
              type="button"
              onClick={() => toggleCrop(crop.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#7ee2a8] dark:bg-[#2f855a]'
                  : 'border-subtle bg-[var(--ff-surface-muted)] text-ink-secondary hover:border-[#2f855a] hover:text-ink'
              }`}
            >
              <Sprout className="h-3 w-3" />
              {crop.name}
            </button>
          );
        })}
        {!searchQuery.trim() && (
          <span className="self-center text-[11px] text-ink-muted">
            Type in search above to pick from all {INDIAN_CROPS.length} Indian crops.
          </span>
        )}
      </div>

      {/* Selected Crops Comparison Cards */}
      {selectedProfiles.length === 0 ? (
        <div className="surface-muted rounded-xl p-6 text-center text-sm text-ink-secondary">
          Select one or more crops above to view starter details, advantages, and disadvantages for{' '}
          <strong>{selectedSoilObj.name}</strong>.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {selectedProfiles.map((profile) => (
            <article
              key={profile.id}
              className="flex flex-col rounded-2xl border border-subtle bg-[var(--ff-surface-muted)] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-ink">{profile.name}</h3>
                  <p className="text-[11px] text-ink-muted">
                    {profile.group} · Best soils: {profile.suitableSoilNames}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      TONE_CLASSES[profile.suitabilityTone] || TONE_CLASSES.slate
                    }`}
                  >
                    {profile.suitability}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCrop(profile.id)}
                    className="text-xs font-medium text-ink-muted hover:text-red-600 cursor-pointer"
                    aria-label={`Remove ${profile.name}`}
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Key Specs */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-[var(--ff-surface)] p-2">
                  <p className="flex items-center justify-center gap-1 text-[10px] text-ink-muted">
                    <Sun className="h-3 w-3 text-amber-500" /> Season
                  </p>
                  <p className="mt-0.5 font-semibold text-ink">{profile.season}</p>
                </div>
                <div className="rounded-xl bg-[var(--ff-surface)] p-2">
                  <p className="flex items-center justify-center gap-1 text-[10px] text-ink-muted">
                    <Droplets className="h-3 w-3 text-sky-500" /> Water
                  </p>
                  <p className="mt-0.5 font-semibold text-ink">{profile.water}</p>
                </div>
                <div className="rounded-xl bg-[var(--ff-surface)] p-2">
                  <p className="flex items-center justify-center gap-1 text-[10px] text-ink-muted">
                    <Clock className="h-3 w-3 text-[#2f855a]" /> Duration
                  </p>
                  <p className="mt-0.5 font-semibold text-ink">{profile.duration}</p>
                </div>
              </div>

              {/* Advantages & Disadvantages */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isTe ? 'లాభాలు' : 'Advantages'}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-emerald-950 dark:text-emerald-100/90">
                    {profile.advantages.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-3 dark:border-amber-900 dark:bg-amber-950/30">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {isTe ? 'నష్టాలు / జాగ్రత్తలు' : 'Disadvantages & Risks'}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-amber-950 dark:text-amber-100/90">
                    {profile.disadvantages.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
