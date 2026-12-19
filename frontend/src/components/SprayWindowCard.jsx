import { CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';
import SpeakButton from './SpeakButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export function computeSprayWindow(weather) {
  if (!weather) return null;
  const wind = weather.windSpeedKmh ?? 0;
  const rain = weather.rainProbabilityPercent ?? 0;
  const humidity = weather.humidityPercent ?? 0;

  if (rain >= 50 || wind >= 18) {
    return {
      status: 'avoid',
      titleEn: 'Avoid spraying right now',
      titleTe: 'ఇప్పుడు పిచికారీ చేయకండి',
      reasonEn:
        rain >= 50
          ? `Rain chance is ${rain}%, which may wash away spray.`
          : `Wind speed is ${wind} km/h, which may cause drift.`,
      reasonTe:
        rain >= 50
          ? `వర్షపు అవకాశం ${rain}% ఉంది. మందు కొట్టుకుపోయే అవకాశం ఉంది.`
          : `గాలి వేగం ${wind} కి.మీ./గం. ఎక్కువగా ఉంది.`,
      badgeCls: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-300',
      icon: XCircle,
      iconCls: 'text-red-600 dark:text-red-400',
    };
  }

  if (rain >= 25 || wind >= 12 || humidity >= 85) {
    return {
      status: 'caution',
      titleEn: 'Spray with caution (calm hours)',
      titleTe: 'జాగ్రత్తగా పిచికారీ చేయండి (గాలి తక్కువ సమయంలో)',
      reasonEn: `Wind ${wind} km/h, rain ${rain}%, humidity ${humidity}%.`,
      reasonTe: `గాలి ${wind} కి.మీ., వర్షం ${rain}%, తేమ ${humidity}%.`,
      badgeCls: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300',
      icon: AlertTriangle,
      iconCls: 'text-amber-600 dark:text-amber-400',
    };
  }

  return {
    status: 'good',
    titleEn: 'Good window for gentle spraying',
    titleTe: 'పిచికారీకి అనుకూలమైన సమయం',
    reasonEn: `Calm wind (${wind} km/h), low rain (${rain}%), humidity ${humidity}%.`,
    reasonTe: `గాలి తక్కువ (${wind} కి.మీ.), వర్షం ${rain}%, తేమ ${humidity}%.`,
    badgeCls: 'bg-[#e6f3ec] border-[#b7dcc6] text-[#163a2b] dark:bg-[#1a3326] dark:border-[#2a543e] dark:text-[#7ee2a8]',
    icon: CheckCircle2,
    iconCls: 'text-[#2f855a] dark:text-[#6ed497]',
  };
}

/**
 * Picks up to 3 calmest upcoming hours from Open-Meteo hourly forecast.
 */
function findBestSprayHours(hourlyForecast = []) {
  if (!Array.isArray(hourlyForecast) || hourlyForecast.length === 0) return [];
  const candidates = hourlyForecast
    .slice(1, 24)
    .filter((slot) => (slot.rainChance ?? 0) < 35)
    .sort((a, b) => (a.rainChance ?? 0) - (b.rainChance ?? 0));
  return candidates.slice(0, 3);
}

export default function SprayWindowCard({ weather, hourlyForecast = [] }) {
  const { language, t } = useLanguage();
  const isTe = language === 'te';
  const result = computeSprayWindow(weather);
  if (!result) return null;

  const bestHours = findBestSprayHours(hourlyForecast);
  const Icon = result.icon;
  const title = isTe ? result.titleTe : result.titleEn;
  const reason = isTe ? result.reasonTe : result.reasonEn;

  const bestHoursTextEn =
    bestHours.length > 0
      ? ` Best upcoming hours: ${bestHours.map((h) => h.time).join(', ')}.`
      : '';
  const bestHoursTextTe =
    bestHours.length > 0
      ? ` రాబోయే మంచి సమయాలు: ${bestHours.map((h) => h.time).join(', ')}.`
      : '';

  const speechEn = `${result.titleEn}. ${result.reasonEn}${bestHoursTextEn}`;
  const speechTe = `${result.titleTe}. ${result.reasonTe}${bestHoursTextTe}`;

  return (
    <section className={`flex flex-col gap-3 rounded-2xl border p-4 ${result.badgeCls}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Icon className={`mt-0.5 h-6 w-6 shrink-0 ${result.iconCls}`} aria-hidden="true" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
              {isTe ? 'పిచికారీ సమయం సూచిక' : 'Spray Window'}
            </p>
            <p className="text-base font-semibold leading-snug">{title}</p>
            <p className="mt-0.5 text-xs opacity-90">{reason}</p>
          </div>
        </div>
        <SpeakButton
          text={isTe ? speechTe : speechEn}
          fallbackText={speechEn}
          label={t('voicePlay')}
          size="sm"
        />
      </div>

      {bestHours.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-current/15 pt-2.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold opacity-85">
            <Clock className="h-3.5 w-3.5" />
            {isTe ? 'తక్కువ వర్షం ఉన్న సమయాలు:' : 'Calmest next hours:'}
          </span>
          {bestHours.map((slot, i) => (
            <span
              key={`${slot.time}-${i}`}
              className="rounded-lg bg-white/70 px-2.5 py-0.5 font-semibold text-[#163a2b] dark:bg-black/25 dark:text-white"
            >
              {slot.time} · {slot.rainChance}%
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
