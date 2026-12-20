import { useState } from 'react';
import { Camera, Search, Stethoscope, X } from 'lucide-react';
import CropSelector from '../components/CropSelector.jsx';
import DiseaseCard from '../components/DiseaseCard.jsx';
import AdvisoryPanel from '../components/AdvisoryPanel.jsx';
import { getDiseaseInfo } from '../data/cropDiseases.js';
import { INDIAN_CROPS } from '../data/indianCrops.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function CropIntelligence({
  crops,
  fields = [],
  selectedCropId,
  onSelectCrop,
}) {
  const { t, language } = useLanguage();
  const isTe = language === 'te';
  const [leafPreview, setLeafPreview] = useState(null);
  const [overrideCropId, setOverrideCropId] = useState(null);
  const [exploreQuery, setExploreQuery] = useState('');

  const handleLeafUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLeafPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  // Build unique list of crops from the farmer's added fields.
  const addedFieldCrops = [];
  const seenCropIds = new Set();
  for (const field of fields || []) {
    const id = String(field?.cropId || field?.crop || '').toLowerCase().trim();
    if (!id || seenCropIds.has(id)) continue;
    seenCropIds.add(id);
    const catalog = INDIAN_CROPS.find((c) => c.id === id);
    const core = crops.find((c) => c.id === id);
    addedFieldCrops.push({
      id,
      name: catalog?.name || core?.name || field?.crop || id,
      nameTe: catalog?.nameTe || field?.crop || id,
    });
  }

  // Default to the first added field crop when available (never silently default to Paddy if fields exist).
  const activeCropId = overrideCropId || addedFieldCrops[0]?.id || selectedCropId || crops[0]?.id;
  const selectedCrop = crops.find((c) => c.id === activeCropId) || null;
  const catalogCrop = INDIAN_CROPS.find((c) => c.id === activeCropId) || null;
  const activeCropName = selectedCrop
    ? (t(`cropNames.${selectedCrop.id}`) || selectedCrop.name)
    : catalogCrop
      ? (isTe && catalogCrop.nameTe ? catalogCrop.nameTe : catalogCrop.name)
      : activeCropId;

  const refDisease = getDiseaseInfo(activeCropId);

  const handleSelectCoreCrop = (id) => {
    setOverrideCropId(id);
    onSelectCrop(id);
  };

  const handleSelectFieldCrop = (id) => {
    setOverrideCropId(id);
    if (crops.some((c) => c.id === id)) {
      onSelectCrop(id);
    }
  };

  const q = exploreQuery.trim().toLowerCase();
  const otherExploreCrops = INDIAN_CROPS.filter(
    (c) => !crops.some((core) => core.id === c.id) && !seenCropIds.has(c.id)
  ).filter((c) => !q || c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* MAIN FEATURE AT TOP: Upload / Snap Leaf Photo */}
      <section className="overflow-hidden rounded-2xl bg-[#163a2b] p-6 text-white shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isTe ? 'ఆకు ఫోటో అప్‌లోడ్ చేయండి' : 'Upload or Snap a Leaf Photo'}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-[#cde0d6]">
              {isTe
                ? 'మీ పంట ఆకు ఫోటోను తీసి సాధారణ తెగుళ్ళ చిత్రాలతో పోల్చి చూడండి.'
                : 'Compare your crop leaf photo side-by-side with reference disease images and view home remedies & expert helpline.'}
            </p>
          </div>
          <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#163a2b] shadow-sm hover:bg-[#e6f3ec]">
            <Camera className="h-5 w-5" />
            {isTe ? 'ఫోటో తీయండి / ఎంచుకోండి' : 'Upload Leaf Photo'}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleLeafUpload}
              className="hidden"
            />
          </label>
        </div>

        {leafPreview && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-xl border border-white/20 bg-black/20">
              <img
                src={leafPreview}
                alt="Your uploaded crop leaf"
                className="h-56 w-full object-cover"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold">
                {isTe ? 'మీ ఫోటో' : 'Your photo'}
              </span>
              <button
                type="button"
                onClick={() => setLeafPreview(null)}
                className="absolute right-2.5 top-2.5 rounded-full bg-black/70 p-1 text-white hover:bg-black cursor-pointer"
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative overflow-hidden rounded-xl border border-white/20 bg-black/20">
              {refDisease.image ? (
                <img
                  src={refDisease.image}
                  alt={refDisease.alt}
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="flex h-56 w-full flex-col items-center justify-center gap-2 px-6 text-center text-[#cde0d6]">
                  <Stethoscope className="h-9 w-9 text-white/80" />
                  <p className="text-sm font-medium text-white">
                    {isTe ? refDisease.nameTe : refDisease.nameEn}
                  </p>
                  <p className="text-xs text-[#cde0d6]">
                    {isTe
                      ? 'ఈ పంటకు రిఫరెన్స్ ఫోటో అందుబాటులో లేదు. కింది లక్షణాలు & నివారణ సూచనలను చూడండి.'
                      : 'No reference photo available yet for this crop. Review the symptoms and precautions below.'}
                  </p>
                </div>
              )}
              <span className="absolute left-2.5 top-2.5 rounded-full bg-[#2f855a] px-2.5 py-0.5 text-[11px] font-semibold">
                {isTe ? refDisease.nameTe : refDisease.nameEn}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 1. Primary: Your Added Field Crops */}
      {addedFieldCrops.length > 0 && (
        <section className="rounded-2xl border border-[#b7dcc6] bg-[#f2f9f5] p-4 shadow-sm dark:border-[#2a543e] dark:bg-[#14291e]">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#163a2b] dark:text-[#7ee2a8]">
            {isTe ? 'మీరు జతచేసిన పొలాల పంటలు (ప్రధాన వివరాలు)' : 'Your Added Field Crops (Primary)'}
          </p>
          <div className="flex flex-wrap gap-2">
            {addedFieldCrops.map((crop) => {
              const isActive = activeCropId === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => handleSelectFieldCrop(crop.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#7ee2a8] dark:bg-[#2f855a]'
                      : 'border-[#c5d9ce] bg-white text-[#163a2b] hover:bg-[#e6f3ec] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#cde0d6]'
                  }`}
                >
                  {isTe ? crop.nameTe : crop.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Selected crop disease photo + home remedy + medicine reference */}
      <DiseaseCard
        disease={refDisease}
        cropName={activeCropName}
      />

      {/* Monitoring prompts (for core weather-evaluated crops) */}
      {selectedCrop && <AdvisoryPanel crop={selectedCrop} />}

      {/* 2. Explore More Crops (Paddy, Maize, Wheat, Chilli & Other Indian Crops) */}
      <section className="space-y-4 border-t border-subtle pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {isTe ? 'మరిన్ని పంటలను చూడండి' : 'Explore More Crops'}
            </h2>
            <p className="text-xs text-ink-secondary">
              {isTe
                ? 'వరి, మొక్కజొన్న, గోధుమ, మిరప లేదా ఇతర భారతీయ పంటలను ఎంచుకుని తెగుళ్ళ వివరాలు చూడండి.'
                : 'Select Paddy, Maize, Wheat, Chilli, or any other crop below to view its disease & precaution guide.'}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={exploreQuery}
              onChange={(e) => setExploreQuery(e.target.value)}
              placeholder={isTe ? 'ఇతర పంట వెతకండి…' : 'Search other crops…'}
              className="w-full rounded-xl border border-subtle bg-[var(--ff-surface)] py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-[#2f855a] focus:outline-none"
            />
          </div>
        </div>

        <CropSelector
          crops={crops}
          selectedCropId={selectedCrop?.id}
          onSelectCrop={handleSelectCoreCrop}
        />

        <div className="flex flex-wrap gap-2">
          {otherExploreCrops.slice(0, exploreQuery.trim() ? 30 : 16).map((crop) => {
            const isActive = activeCropId === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => handleSelectFieldCrop(crop.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'border-[#163a2b] bg-[#163a2b] text-white dark:border-[#7ee2a8] dark:bg-[#2f855a]'
                    : 'border-subtle bg-[var(--ff-surface)] text-ink-secondary hover:border-[#2f855a] hover:text-ink'
                }`}
              >
                {crop.name}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
