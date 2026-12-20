import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CloudSun,
  Mail,
  MessageCircle,
  MessageSquare,
  Minus,
  PhoneCall,
  Volume2,
  X,
} from 'lucide-react';
import SpeakButton from './SpeakButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { buildMorningBriefing } from '../utils/morningBriefing.js';
import { speakText, stopSpeech } from '../services/voiceService.js';

export default function DailyMorningBriefing({
  user,
  activeLocation,
  fields = [],
  alerts = [],
  weather = null,
}) {
  const { language, locale, convertTemp, tempUnit } = useLanguage();
  const [callOpen, setCallOpen] = useState(false);

  const briefingEn = useMemo(
    () =>
      buildMorningBriefing({
        language: 'en',
        userName: user?.fullName,
        activeLocation,
        fields,
        alerts,
        weather,
        convertTemp,
        tempUnit,
      }),
    [user?.fullName, activeLocation, fields, alerts, weather, convertTemp, tempUnit]
  );

  const briefing = useMemo(
    () =>
      buildMorningBriefing({
        language,
        userName: user?.fullName,
        activeLocation,
        fields,
        alerts,
        weather,
        convertTemp,
        tempUnit,
      }),
    [language, user?.fullName, activeLocation, fields, alerts, weather, convertTemp, tempUnit]
  );

  const handleStartCallPreview = () => {
    setCallOpen(true);
    speakText(briefing.spokenText, { lang: locale, fallbackText: briefingEn.spokenText });
  };

  const handleEndCallPreview = () => {
    stopSpeech();
    setCallOpen(false);
  };

  return (
    <section className="card-surface overflow-hidden border-[#b7dcc6] dark:border-[#2a543e]">
      {/* Header */}
      <div className="flex flex-col gap-3 bg-[#163a2b] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#7ee2a8]">
            Daily Morning Briefing · Your Language
          </p>
          <h2 className="mt-0.5 text-base font-semibold sm:text-lg">
            {briefing.greetingText}
          </h2>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <SpeakButton
            text={briefing.spokenText}
            fallbackText={briefingEn.spokenText}
            label="Listen"
            size="md"
          />
          <button
            type="button"
            onClick={handleStartCallPreview}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2f855a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#276d49] cursor-pointer"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call Preview
          </button>
        </div>
      </div>

      {/* Body: Field Prices + Wait/Sell Suggestions + Alert & Climate */}
      <div className="space-y-3.5 p-5">
        {briefing.fieldItems.length > 0 ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {briefing.fieldItems.map((item) => {
              const isWait = item.adviceType === 'wait';
              const isSell = item.adviceType === 'sell';
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-ink">{item.name}</p>
                      <p className="text-[10px] text-ink-muted">{item.mandi.name}</p>
                    </div>
                    <span className="text-sm font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                      ₹{item.currentPrice}/kg
                    </span>
                  </div>

                  <p
                    className={`mt-2 flex items-start gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${
                      isWait
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : isSell
                        ? 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {isWait ? (
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : isSell ? (
                      <ArrowDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{item.adviceText}</span>
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-[var(--ff-surface-muted)] px-4 py-3 text-xs text-ink-secondary">
            {briefing.spokenText}
          </p>
        )}

        {/* Danger Alert & Compact Climate Strip */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div
            className={`flex flex-1 items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
              briefing.hasDangerAlert
                ? 'border border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                : 'bg-[var(--ff-surface-muted)] text-ink-secondary'
            }`}
          >
            <AlertTriangle
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                briefing.hasDangerAlert ? 'text-amber-600' : 'text-[#2f855a]'
              }`}
            />
            <span>{briefing.alertText}</span>
          </div>
          {briefing.climateText && (
            <div className="flex flex-1 items-start gap-2 rounded-xl bg-[var(--ff-surface-muted)] px-3.5 py-2.5 text-xs text-ink-secondary">
              <CloudSun className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
              <span>{briefing.climateText}</span>
            </div>
          )}
        </div>

        {/* Share / Send Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3">
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(briefing.shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent('FieldFrost Daily Morning Briefing')}&body=${encodeURIComponent(briefing.shareText)}`}
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              <Mail className="h-3.5 w-3.5 text-[#2f855a]" />
              Email
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(briefing.shareText)}`}
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#2f855a]" />
              SMS
            </a>
          </div>
          <p className="text-[10px] text-ink-muted">
            Tap Listen or Call Preview to hear aloud. Automated daily background calls are planned.
          </p>
        </div>
      </div>

      {/* In-app Morning Call Preview Modal */}
      {callOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="FieldFrost Morning Call Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={handleEndCallPreview}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#163a2b] p-6 text-center text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#2f855a] animate-pulse">
              <Volume2 className="h-8 w-8" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#7ee2a8]">
              FieldFrost Morning Call (Preview)
            </p>
            <h3 className="mt-1 text-lg font-bold">
              {activeLocation?.name || 'Your Farm Briefing'}
            </h3>
            <p className="mt-3 max-h-40 overflow-y-auto rounded-2xl bg-black/25 p-3 text-left text-xs leading-relaxed text-[#e6f3ec]">
              {briefing.spokenText}
            </p>
            <p className="mt-3 text-[10px] text-[#cde0d6]">
              Playing aloud in your selected language using device voice. Real automated daily
              cellular phone calls require a paid telephony provider (like Twilio/Exotel).
            </p>
            <button
              type="button"
              onClick={handleEndCallPreview}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
              End Call Preview
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
