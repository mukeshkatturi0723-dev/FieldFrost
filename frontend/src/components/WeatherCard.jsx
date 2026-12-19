import { CloudRain, Droplets, Thermometer, Wind } from 'lucide-react';

const ICON_MAP = {
  temperature: Thermometer,
  humidity: Droplets,
  wind: Wind,
  rain: CloudRain,
};

export default function WeatherCard({
  label,
  value,
  unit = '',
  detail,
  type = 'temperature',
}) {
  const Icon = ICON_MAP[type] || Thermometer;

  return (
    <article className="card-surface flex flex-col justify-between p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </span>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e6f3ec] text-[#1f4e3a] dark:bg-[#1f3b2e] dark:text-[#6ed497]">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-4">
        <p className="text-3xl font-semibold tracking-tight text-ink">
          {value}
          {unit && (
            <span className="ml-1 text-base font-medium text-ink-muted">
              {unit}
            </span>
          )}
        </p>
        {detail && (
          <p className="mt-1.5 text-xs text-ink-muted">{detail}</p>
        )}
      </div>
    </article>
  );
}
