import { AlertCircle, Leaf, PhoneCall, Pill, Printer, Share2, Stethoscope } from 'lucide-react';
import SpeakButton from './SpeakButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function DiseaseCard({ disease, cropName }) {
  const { language, t, lowDataMode } = useLanguage();
  const isTe = language === 'te';

  if (!disease) return null;

  const title = isTe ? disease.nameTe : disease.nameEn;
  const symptoms = isTe ? disease.symptomsTe : disease.symptomsEn;
  const homeRemedy = isTe ? disease.homeRemedyTe : disease.homeRemedyEn;
  const medicine = isTe ? disease.medicineTe : disease.medicineEn;

  const speechText = isTe
    ? `${cropName} ప్రధాన తెగులు ${disease.nameTe}. లక్షణాలు: ${disease.symptomsTe} ఇంటి నివారణ: ${disease.homeRemedyTe} మందుల సూచన: ${disease.medicineTe}`
    : disease.speechEn;

  const shareText = encodeURIComponent(
    `FieldFrost — ${cropName}: ${title}\n` +
      `${isTe ? 'లక్షణాలు' : 'Symptoms'}: ${symptoms}\n` +
      `${isTe ? 'ఇంటి నివారణ' : 'Home Remedy'}: ${homeRemedy}\n` +
      `${isTe ? 'మందుల సూచన' : 'Medicine Reference'}: ${medicine}\n` +
      `(Kisan Helpline: 1800-180-1551)`
  );

  return (
    <section className="card-surface overflow-hidden">
      <div className="grid md:grid-cols-12">
        {/* Disease Photograph or clean fallback (hidden in Low-Data Mode) */}
        {!lowDataMode && (
          <div className="relative h-56 bg-[var(--ff-surface-muted)] md:col-span-4 md:h-auto">
            {disease.image ? (
              <img
                src={disease.image}
                alt={disease.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 bg-[#e6f3ec] p-6 text-center text-[#163a2b] dark:bg-[#1a3326] dark:text-[#7ee2a8]">
                <Stethoscope className="h-10 w-10 opacity-80" />
                <p className="text-sm font-semibold">{cropName}</p>
                <p className="text-[11px] opacity-80">
                  {isTe ? 'నివారణ & జాగ్రత్తల మార్గదర్శి' : 'Disease & Care Reference'}
                </p>
              </div>
            )}
            <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              {cropName} ·{' '}
              {disease.image
                ? disease.isCropPhoto
                  ? (isTe ? 'పంట చిత్రం' : 'Crop photo')
                  : (isTe ? 'తెగులు చిత్రం' : 'Disease photo')
                : (isTe ? 'సూచన' : 'Care guide')}
            </span>
          </div>
        )}

        {/* Clean scannable solutions */}
        <div className={`flex flex-col justify-between p-5 sm:p-6 ${lowDataMode ? 'md:col-span-12' : 'md:col-span-8'}`}>
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-ink-muted">
                  {isTe ? 'సాధారణ పంట తెగులు & పరిష్కారం' : 'Common Disease & Care'}
                </p>
                <h2 className="mt-0.5 text-xl font-semibold text-ink">{title}</h2>
              </div>
              <SpeakButton
                text={speechText}
                fallbackText={disease.speechEn}
                label={t('voicePlay')}
                size="sm"
              />
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-2.5 rounded-xl bg-[var(--ff-surface-muted)] p-3">
                <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="text-xs font-semibold text-ink">
                    {isTe ? 'లక్షణాలు' : 'Symptoms'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                    {symptoms}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-[#f2f9f5] p-3 dark:bg-[#172b21]">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#2f855a] dark:text-[#6ed497]" />
                <div>
                  <p className="text-xs font-semibold text-[#163a2b] dark:text-[#7ee2a8]">
                    {isTe ? 'సహజ / ఇంటి నివారణ' : 'Home / Organic Remedy'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#1f4e3a] dark:text-[#b5e4c7]">
                    {homeRemedy}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-subtle bg-[var(--ff-surface)] p-3">
                <Pill className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <div>
                  <p className="text-xs font-semibold text-ink">
                    {isTe ? 'మందుల సూచన (సాధారణ సమాచారం)' : 'Medicine Reference (Confirm locally)'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                    {medicine}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3">
            <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              {isTe
                ? 'మందు వాడే ముందు వ్యవసాయ అధికారి / KVK ను సంప్రదించండి.'
                : 'Confirm dosage with your local Agriculture Officer / KVK.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary px-2.5 py-1.5 text-xs"
              >
                <Share2 className="h-3.5 w-3.5 text-[#25D366]" />
                {isTe ? 'వాట్సాప్' : 'WhatsApp'}
              </a>
              <a
                href="tel:18001801551"
                className="btn-secondary px-2.5 py-1.5 text-xs"
                title="Free Kisan Call Centre (6 AM – 10 PM)"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#2f855a]" />
                {isTe ? 'కిసాన్ హెల్ప్‌లైన్' : '1800-180-1551'}
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary px-2.5 py-1.5 text-xs"
              >
                <Printer className="h-3.5 w-3.5" />
                {isTe ? 'ప్రింట్' : 'Print'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
