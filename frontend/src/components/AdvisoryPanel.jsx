import { ClipboardList, Eye, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import SpeakButton from './SpeakButton.jsx';

const PRIORITY_BADGE = {
  Priority:
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  Monitor:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  Check:
    'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
  Routine:
    'bg-[var(--ff-surface-muted)] text-ink-secondary border-subtle',
};

export default function AdvisoryPanel({ crop }) {
  const { t, language } = useLanguage();
  const isTe = language === 'te';
  const advisories = crop?.advisories || [];
  const localizedCrop = crop ? t(`cropNames.${crop.id}`) || crop.name : '';

  const allText = advisories
    .map((a) => `${isTe && a.titleTe ? a.titleTe : a.title}. ${isTe && a.descriptionTe ? a.descriptionTe : a.description}`)
    .join(' ');

  return (
    <section
      className="card-surface flex flex-col p-6"
      aria-labelledby="advisory-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <ClipboardList
              className="h-4 w-4 text-[#1f4e3a] dark:text-[#6ed497]"
              aria-hidden="true"
            />
            <span>{t('advisoryHeading')}</span>
          </div>
          <h2
            id="advisory-heading"
            className="mt-1 text-lg font-semibold text-ink"
          >
            {localizedCrop || 'Selected Crop'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {advisories.length > 0 && <SpeakButton text={allText} label={t('voicePlay')} />}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-subtle bg-[var(--ff-surface-muted)] px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {t('generalGuidanceOnly')}
          </span>
        </div>
      </div>

      {advisories.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          No monitoring suggestions are available right now.
        </p>
      ) : (
        <div className="mt-5 grid gap-3.5 md:grid-cols-3">
          {advisories.map((item, idx) => {
            const title = isTe && item.titleTe ? item.titleTe : item.title;
            const desc = isTe && item.descriptionTe ? item.descriptionTe : item.description;
            return (
              <article
                key={`${crop.id}-adv-${idx}`}
                className="surface-muted flex flex-col justify-between rounded-xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        PRIORITY_BADGE[item.priority] || PRIORITY_BADGE.Routine
                      }`}
                    >
                      {item.priority}
                    </span>
                    <SpeakButton text={`${title}. ${desc}`} size="icon" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold leading-snug text-ink">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {desc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#b7dcc6]/60 bg-[#f2f9f5] px-4 py-3 text-xs leading-relaxed text-[#1f4e3a] dark:border-[#2a543e] dark:bg-[#162920] dark:text-[#a8e0bd]">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-[#2f855a] dark:text-[#6ed497]"
          aria-hidden="true"
        />
        <p>
          <strong>{t('generalGuidanceOnly')}:</strong> These notes are cautious
          monitoring prompts, not official verified prescriptions. Confirm
          treatment decisions with local extension officers or Krishi Vigyan
          Kendra (KVK).
        </p>
      </div>
    </section>
  );
}
