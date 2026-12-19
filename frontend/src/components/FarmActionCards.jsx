import { Droplets, CloudRain, Snowflake } from 'lucide-react';
import SpeakButton from './SpeakButton.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function FarmActionCards({ weather, forecast = [], selectedCrop }) {
  const { language, t, convertTemp, tempUnit } = useLanguage();
  const isTe = language === 'te';

  if (!weather) return null;

  // 1. Free Irrigation Planner (using real Open-Meteo next 48h rain)
  const next2 = forecast.slice(0, 2);
  const rain48Mm = next2.reduce((sum, d) => sum + (d.precipitationMm ?? 0), 0);
  const maxRain48Pct = Math.max(0, ...next2.map((d) => d.rainChance ?? 0));
  const maxTemp = weather.maxTempC ?? weather.temperatureC;

  let irrTitleEn = 'Check soil before watering';
  let irrTitleTe = 'నీరు పెట్టే ముందు మట్టి తేమ చూడండి';
  let irrDescEn = `Low rain expected (${rain48Mm.toFixed(1)} mm). Water gently if soil 10 cm down feels dry.`;
  let irrDescTe = `వర్షం తక్కువ (${rain48Mm.toFixed(1)} మి.మీ.). మట్టి ఆరిపోయి ఉంటేనే నీరు పెట్టండి.`;
  let irrSkip = false;

  if (rain48Mm >= 5 || maxRain48Pct >= 65) {
    irrSkip = true;
    irrTitleEn = 'Skip irrigation — rain expected';
    irrTitleTe = 'నీరు పెట్టకండి — వర్షం రావచ్చు';
    irrDescEn = `Up to ${maxRain48Pct}% rain chance (${rain48Mm.toFixed(1)} mm) over next 48h. Save water & power.`;
    irrDescTe = `రాబోయే 48 గంటల్లో ${maxRain48Pct}% వర్షపు అవకాశం ఉంది. నీరు, కరెంట్ ఆదా చేయండి.`;
  } else if (maxTemp >= 31 && maxRain48Pct < 25) {
    irrTitleEn = 'Irrigate in cool morning hours';
    irrTitleTe = 'ఉదయం చల్లని వేళలో నీరు పెట్టండి';
    irrDescEn = `Warm day (${convertTemp(maxTemp)}°${tempUnit}) with dry forecast. Morning watering reduces evaporation.`;
    irrDescTe = `పగలు ఎండ (${convertTemp(maxTemp)}°${tempUnit}) ఎక్కువ. ఉదయం నీరు పెడితే మంచిది.`;
  }

  // 2. Free Cold-Night Countdown from 7-day real forecast
  const coolThresholds = { paddy: 16, maize: 13, wheat: 8, chilli: 15 };
  const threshold = coolThresholds[selectedCrop?.id] ?? 15;
  const coolestDay =
    forecast.length > 0
      ? forecast.reduce((min, d) => (d.minTemp < min.minTemp ? d : min), forecast[0])
      : null;
  const hasColdWatch = coolestDay && coolestDay.minTemp <= threshold;
  const cropName = selectedCrop ? t(`cropNames.${selectedCrop.id}`) || selectedCrop.name : '';

  const coldTitleEn = hasColdWatch
    ? `Cool night watch: ${coolestDay.day} (${convertTemp(coolestDay.minTemp)}°${tempUnit})`
    : 'No cold-night alert (7 days)';
  const coldTitleTe = hasColdWatch
    ? `చలి గమనిక: ${coolestDay.day} (${convertTemp(coolestDay.minTemp)}°${tempUnit})`
    : 'వచ్చే 7 రోజులు చలి హెచ్చరిక లేదు';
  const coldDescEn = hasColdWatch
    ? `Check ${cropName} shaded edges after sunrise for heavy dew or chill stress.`
    : `Overnight lows stay above ${convertTemp(threshold)}°${tempUnit} in the forecast.`;
  const coldDescTe = hasColdWatch
    ? `${cropName} పొలంలో ఉదయం మంచు, చలి ప్రభావాన్ని గమనించండి.`
    : `రాత్రి ఉష్ణోగ్రత ${convertTemp(threshold)}°${tempUnit} కంటే ఎక్కువగా ఉంటుంది.`;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Irrigation Planner */}
      <section className="card-surface flex items-start justify-between gap-3 p-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              irrSkip
                ? 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400'
                : 'bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#6ed497]'
            }`}
          >
            {irrSkip ? <CloudRain className="h-5 w-5" /> : <Droplets className="h-5 w-5" />}
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              {isTe ? 'నీటి పారుదల సూచన' : 'Irrigation Planner'}
            </p>
            <p className="text-sm font-semibold text-ink">
              {isTe ? irrTitleTe : irrTitleEn}
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {isTe ? irrDescTe : irrDescEn}
            </p>
          </div>
        </div>
        <SpeakButton
          text={isTe ? `${irrTitleTe}. ${irrDescTe}` : `${irrTitleEn}. ${irrDescEn}`}
          fallbackText={`${irrTitleEn}. ${irrDescEn}`}
          size="icon"
        />
      </section>

      {/* Cold-Night Watch */}
      <section className="card-surface flex items-start justify-between gap-3 p-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              hasColdWatch
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
                : 'bg-[#e6f3ec] text-[#163a2b] dark:bg-[#1f3b2e] dark:text-[#6ed497]'
            }`}
          >
            <Snowflake className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              {isTe ? 'చలి రాత్రి గమనిక' : 'Cold-Night Watch'}
            </p>
            <p className="text-sm font-semibold text-ink">
              {isTe ? coldTitleTe : coldTitleEn}
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {isTe ? coldDescTe : coldDescEn}
            </p>
          </div>
        </div>
        <SpeakButton
          text={isTe ? `${coldTitleTe}. ${coldDescTe}` : `${coldTitleEn}. ${coldDescEn}`}
          fallbackText={`${coldTitleEn}. ${coldDescEn}`}
          size="icon"
        />
      </section>
    </div>
  );
}
