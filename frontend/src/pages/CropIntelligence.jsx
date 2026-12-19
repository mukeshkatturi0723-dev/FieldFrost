import { useState } from 'react';
import { Camera, X } from 'lucide-react';
import CropSelector from '../components/CropSelector.jsx';
import DiseaseCard from '../components/DiseaseCard.jsx';
import AdvisoryPanel from '../components/AdvisoryPanel.jsx';
import { CROP_DISEASES } from '../data/cropDiseases.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function CropIntelligence({
  crops,
  selectedCropId,
  onSelectCrop,
}) {
  const { t, language } = useLanguage();
  const isTe = language === 'te';
  const selectedCrop = crops.find((c) => c.id === selectedCropId) || crops[0];
  const [leafPreview, setLeafPreview] = useState(null);

  const handleLeafUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLeafPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const refDisease = CROP_DISEASES[selectedCrop?.id] || CROP_DISEASES.paddy;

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
              <img
                src={refDisease.image}
                alt={refDisease.alt}
                className="h-56 w-full object-cover"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-[#2f855a] px-2.5 py-0.5 text-[11px] font-semibold">
                {isTe ? refDisease.nameTe : refDisease.nameEn}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Crop selector */}
      <CropSelector
        crops={crops}
        selectedCropId={selectedCrop?.id}
        onSelectCrop={onSelectCrop}
      />

      {/* Selected crop disease photo + home remedy + medicine reference */}
      <DiseaseCard
        disease={refDisease}
        cropName={t(`cropNames.${selectedCrop?.id}`) || selectedCrop?.name}
      />

      {/* Monitoring prompts */}
      <AdvisoryPanel crop={selectedCrop} />
    </div>
  );
}
