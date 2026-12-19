import { Check, Sprout } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { CROP_IMAGES } from '../data/cropImages.js';

export default function CropSelector({
  crops,
  selectedCropId,
  onSelectCrop,
}) {
  const { t, isSimpleMode, lowDataMode } = useLanguage();

  if (!crops || crops.length === 0) {
    return (
      <section className="card-surface p-5">
        <p className="text-sm text-ink-muted">
          No crop profiles are available right now.
        </p>
      </section>
    );
  }

  return (
    <section className="card-surface p-5" aria-labelledby="crop-selector-heading">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="crop-selector-heading"
            className={`${isSimpleMode ? 'text-lg' : 'text-base'} font-semibold text-ink`}
          >
            {t('selectCrop')}
          </h2>
        </div>
        <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--ff-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-ink-secondary sm:mt-0">
          <Sprout className="h-3.5 w-3.5 text-[#2f855a] dark:text-[#6ed497]" aria-hidden="true" />
          {t('supportedCrops')}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Crop selection"
        className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {crops.map((crop) => {
          const isSelected = crop.id === selectedCropId;
          const localizedName = t(`cropNames.${crop.id}`) || crop.name;
          const imgMeta = CROP_IMAGES[crop.id];
          const riskColor =
            crop.risk?.unavailable
              ? 'bg-slate-100 text-slate-600'
              : crop.risk?.level === 'High'
              ? 'bg-red-600 text-white'
              : crop.risk?.level === 'Moderate'
              ? 'bg-amber-500 text-white'
              : 'bg-[#2f855a] text-white';

          return (
            <button
              key={crop.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectCrop(crop.id)}
              className={`group overflow-hidden rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#163a2b] bg-[#f2f9f5] ring-2 ring-[#2f855a]/35 dark:border-[#3da368] dark:bg-[#1a2f24]'
                  : 'border-subtle bg-[var(--ff-surface)] hover:border-[#2f855a]/60 hover:shadow-md'
              }`}
            >
              {/* Real crop photograph (hidden in Low-Data Mode) */}
              {!lowDataMode && (
                <div className={`relative w-full overflow-hidden bg-[#e6f3ec] ${isSimpleMode ? 'h-28 sm:h-32' : 'h-22 sm:h-24'}`}>
                  {imgMeta && (
                    <img
                      src={imgMeta.src}
                      alt={imgMeta.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  {!crop.risk?.unavailable && (
                    <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow ${riskColor}`}>
                      {crop.risk.level === 'High'
                        ? t('riskHigh')
                        : crop.risk.level === 'Moderate'
                        ? t('riskModerate')
                        : t('riskLow')}
                    </span>
                  )}
                  <span
                    className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow transition-colors ${
                      isSelected ? 'bg-[#163a2b] text-white' : 'bg-white/80 text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}

              <div className="p-3">
                <p
                  className={`${isSimpleMode ? 'text-base' : 'text-sm'} font-semibold ${
                    isSelected
                      ? 'text-[#163a2b] dark:text-[#7ee2a8]'
                      : 'text-ink'
                  }`}
                >
                  {localizedName}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {crop.name !== localizedName ? crop.name : crop.localName}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
