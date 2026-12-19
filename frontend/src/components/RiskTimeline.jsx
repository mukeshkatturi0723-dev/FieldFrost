import { useState } from 'react';
import { CalendarDays, CloudRain, Droplets, Wind, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import SpeakButton from './SpeakButton.jsx';

export default function RiskTimeline({
  hourlyForecast = [],
  forecast = [],
  selectedCrop,
}) {
  const { t, language, convertTemp, tempUnit } = useLanguage();
  const isTe = language === 'te';
  const [range, setRange] = useState('24h');
  const [selectedSlot, setSelectedSlot] = useState(null);

  const coolThresholds = { paddy: 16, maize: 13, wheat: 8, chilli: 15 };
  const thr = coolThresholds[selectedCrop?.id] ?? 15;

  const getSlotLevel = (tempMin, rainChance, humidity) => {
    if ((rainChance ?? 0) >= 55 || (tempMin ?? 99) <= thr - 2) return 'elevated';
    if ((rainChance ?? 0) >= 30 || (tempMin ?? 99) <= thr || (humidity ?? 0) >= 82) {
      return 'monitor';
    }
    return 'normal';
  };

  const levelStyles = {
    elevated: 'border-red-300 bg-red-50/80 dark:border-red-800 dark:bg-red-950/40',
    monitor: 'border-amber-300 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/40',
    normal: 'border-subtle bg-[var(--ff-surface-muted)]',
  };

  const dotStyles = {
    elevated: 'bg-red-600',
    monitor: 'bg-amber-500',
    normal: 'bg-[#2f855a]',
  };

  const slots =
    range === '24h'
      ? hourlyForecast.slice(0, 12).map((h, i) => ({
          id: `h-${i}`,
          label: h.time,
          sub: `${convertTemp(h.temp)}°${tempUnit}`,
          temp: h.temp,
          minTemp: h.temp,
          humidity: h.humidity,
          rainChance: h.rainChance,
          windKmh: null,
          level: getSlotLevel(h.temp, h.rainChance, h.humidity),
        }))
      : forecast.map((d, i) => ({
          id: `d-${i}`,
          label: d.day,
          sub: `${convertTemp(d.minTemp)}° / ${convertTemp(d.maxTemp)}°`,
          temp: d.maxTemp,
          minTemp: d.minTemp,
          humidity: d.humidity,
          rainChance: d.rainChance,
          windKmh: d.windKmh,
          date: d.date,
          level: getSlotLevel(d.minTemp, d.rainChance, d.humidity),
        }));

  const cropName = selectedCrop ? t(`cropNames.${selectedCrop.id}`) || selectedCrop.name : 'Crop';

  return (
    <section className="card-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4.5 w-4.5 text-[#2f855a] dark:text-[#6ed497]" />
          <div>
            <h2 className="text-base font-semibold text-ink">
              {isTe ? 'రాబోయే రిస్క్ టైమ్‌లైన్' : 'Upcoming Risk Timeline'}
            </h2>
            <p className="text-[11px] text-ink-muted">
              {isTe
                ? 'ఏదైనా సమయాన్ని నొక్కి వివరాలు చూడండి'
                : 'Click any period for experimental crop watchpoints'}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-0.5">
          {['24h', '7d'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRange(r);
                setSelectedSlot(null);
              }}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                range === r
                  ? 'bg-[#163a2b] text-white dark:bg-[#2f855a]'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {r === '24h' ? '24h' : '7 Days'}
            </button>
          ))}
        </div>
      </div>

      {slots.length === 0 ? (
        <p className="mt-4 text-xs text-ink-muted">
          Forecast timeline is unavailable right now.
        </p>
      ) : (
        <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
          {slots.map((slot) => {
            const active = selectedSlot?.id === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`flex min-w-[84px] flex-col items-center rounded-xl border px-3 py-2.5 text-center transition-all cursor-pointer ${
                  levelStyles[slot.level]
                } ${active ? 'ring-2 ring-[#163a2b] dark:ring-[#6ed497]' : ''}`}
              >
                <span className="flex items-center gap-1 text-[11px] font-semibold text-ink">
                  <span className={`h-2 w-2 rounded-full ${dotStyles[slot.level]}`} />
                  {slot.label}
                </span>
                <span className="mt-1.5 text-sm font-semibold text-ink">
                  {slot.sub}
                </span>
                <span className="mt-1 text-[10px] font-medium text-sky-700 dark:text-sky-300">
                  {slot.rainChance}% rain
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selectedSlot && (
        <div className="surface-muted mt-4 rounded-xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-ink">
                {selectedSlot.label} {selectedSlot.date ? `· ${selectedSlot.date}` : ''} — {cropName}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <CloudRain className="h-3.5 w-3.5 text-sky-600" />
                  Rain: {selectedSlot.rainChance}%
                </span>
                {selectedSlot.humidity != null && (
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="h-3.5 w-3.5 text-[#2f855a]" />
                    Humidity: {selectedSlot.humidity}%
                  </span>
                )}
                {selectedSlot.windKmh != null && (
                  <span className="inline-flex items-center gap-1">
                    <Wind className="h-3.5 w-3.5 text-ink-muted" />
                    Wind: {selectedSlot.windKmh} km/h
                  </span>
                )}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                {selectedSlot.level === 'elevated'
                  ? 'Elevated experimental watchpoint: monitor field conditions closely during this window.'
                  : selectedSlot.level === 'monitor'
                  ? 'Monitor conditions: keep an eye on dew, cooling, or light rain.'
                  : 'Normal monitoring: no unusual weather watchpoints flagged.'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <SpeakButton
                size="icon"
                text={`At ${selectedSlot.label}, rain chance is ${selectedSlot.rainChance} percent. ${
                  selectedSlot.level === 'elevated'
                    ? 'Elevated watchpoint. Monitor your field closely.'
                    : selectedSlot.level === 'monitor'
                    ? 'Monitor conditions during this period.'
                    : 'Normal monitoring conditions.'
                }`}
              />
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                className="rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
