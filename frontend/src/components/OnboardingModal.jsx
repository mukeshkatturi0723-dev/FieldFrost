import { useState } from 'react';
import { Check, MapPin, Mic, Sprout, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { CROP_IMAGES } from '../data/cropImages.js';

export default function OnboardingModal({
  open,
  onComplete,
  onOpenVillageSearch,
  activeLocation,
  selectedCropId,
  onSelectCrop,
}) {
  const { language, setLanguage, languages, t } = useLanguage();
  const [step, setStep] = useState(0);

  if (!open) return null;

  const crops = ['paddy', 'maize', 'wheat', 'chilli'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="card-surface w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="bg-[#163a2b] px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sprout className="h-6 w-6 text-[#6ed497]" />
              <span className="text-base font-semibold">FieldFrost</span>
            </div>
            <span className="text-xs text-[#b9d4c6]">Step {step + 1} / 4</span>
          </div>
          <h2 className="mt-3 text-xl font-semibold">{t('onboardingWelcome')}</h2>
          <p className="mt-1 text-xs text-[#cde0d6]">{t('onboardingSubtitle')}</p>
        </div>

        <div className="p-6">
          {step === 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink">1. Select your language / మీ భాషను ఎంచుకోండి</h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {languages.map((lang) => {
                  const active = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#163a2b] bg-[#f2f9f5] ring-1 ring-[#163a2b]/20 dark:border-[#3da368] dark:bg-[#1a2f24]'
                          : 'border-subtle bg-[var(--ff-surface)] hover:bg-[var(--ff-surface-muted)]'
                      }`}
                    >
                      <span className="text-base font-semibold text-ink">{lang.nativeName}</span>
                      <span className="text-[11px] text-ink-muted">{lang.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">2. {t('villageSearchTitle')}</h3>
              <div className="surface-muted flex items-center justify-between rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-[#2f855a]" />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {activeLocation?.fullLabel || 'Visakhapatnam, Andhra Pradesh'}
                    </p>
                    <p className="text-xs text-ink-muted">Current selected location</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenVillageSearch}
                  className="btn-secondary text-xs"
                >
                  {t('changeVillage')}
                </button>
              </div>
              <p className="text-xs text-ink-muted">{t('villageResolutionNote')}</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink">3. {t('selectCrop')}</h3>
              <div className="grid grid-cols-2 gap-3">
                {crops.map((id) => {
                  const active = selectedCropId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectCrop(id)}
                      className={`group overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#163a2b] ring-2 ring-[#2f855a]/30'
                          : 'border-subtle'
                      }`}
                    >
                      <div className="relative h-24 w-full overflow-hidden bg-[#e6f3ec]">
                        <img
                          src={CROP_IMAGES[id].src}
                          alt={CROP_IMAGES[id].alt}
                          className="h-full w-full object-cover"
                        />
                        {active && (
                          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#163a2b] text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-sm font-semibold text-ink">{t(`cropNames.${id}`)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">4. Voice &amp; Speaker Help</h3>
              <div className="surface-muted flex items-start gap-3 rounded-xl p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#163a2b] text-white">
                  <Mic className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{t('voiceTapToSpeak')}</p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Press the green microphone button anytime to ask about weather, rain, crops, or to say your village name.
                  </p>
                </div>
              </div>
              <div className="surface-muted flex items-start gap-3 rounded-xl p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f3ec] text-[#163a2b]">
                  <Volume2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{t('voicePlay')}</p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Press any speaker button to listen to weather and crop monitoring advice read aloud in your language.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-subtle pt-4">
            <button type="button" onClick={onComplete} className="text-xs font-medium text-ink-muted hover:text-ink cursor-pointer">
              {t('skip')}
            </button>
            <div className="flex gap-2">
              {step > 0 && (
                <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary text-xs">
                  {t('back')}
                </button>
              )}
              {step < 3 ? (
                <button type="button" onClick={() => setStep((s) => s + 1)} className="btn-primary text-xs">
                  {t('next')}
                </button>
              ) : (
                <button type="button" onClick={onComplete} className="btn-primary text-xs">
                  {t('finish')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
