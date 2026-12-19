import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarDays } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function ForecastTooltip({ active, payload, label, metric, tempUnit }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-subtle bg-[var(--ff-surface)] p-3 text-xs shadow-lg">
      <p className="font-semibold text-ink">
        {label} {row?.date ? `· ${row.date}` : ''}
      </p>
      <div className="mt-2 space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-ink">
              {metric === 'temperature'
                ? `${entry.value}°${tempUnit}`
                : `${entry.value}%`}
            </span>
          </div>
        ))}
        {row && (
          <p className="mt-1 border-t border-subtle pt-1 text-ink-muted">
            Humidity: {row.humidity}% · Wind: {row.windKmh || 11} km/h
          </p>
        )}
      </div>
    </div>
  );
}

export default function ForecastChart({ forecast = [], location, defaultMetric = 'temperature' }) {
  const [metric, setMetric] = useState(defaultMetric);
  const { t, convertTemp, tempUnit } = useLanguage();
  const { isDark } = useTheme();

  const chartData = forecast.map((d) => ({
    ...d,
    minTempDisplay: convertTemp(d.minTemp),
    maxTempDisplay: convertTemp(d.maxTemp),
  }));

  const gridStroke = isDark ? '#26362f' : '#e4e6df';
  const tickColor = isDark ? '#9fb0a7' : '#4a5950';
  const maxLineColor = isDark ? '#7ee2a8' : '#163a2b';
  const minLineColor = '#3da368';

  return (
    <section
      className="card-surface flex h-full flex-col p-6"
      aria-labelledby="forecast-chart-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <CalendarDays
              className="h-4 w-4 text-[#1f4e3a] dark:text-[#6ed497]"
              aria-hidden="true"
            />
            <span>{t('sevenDayForecast')}</span>
          </div>
          <h2
            id="forecast-chart-heading"
            className="mt-1 text-lg font-semibold text-ink"
          >
            {metric === 'temperature' ? t('temperatureTab') : t('rainTab')} —{' '}
            {location || 'Visakhapatnam'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-0.5"
            role="tablist"
            aria-label="Forecast metric"
          >
            <button
              type="button"
              role="tab"
              aria-selected={metric === 'temperature'}
              onClick={() => setMetric('temperature')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                metric === 'temperature'
                  ? 'bg-[#163a2b] text-white dark:bg-[#2f855a]'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {t('temperatureTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={metric === 'rain'}
              onClick={() => setMetric('rain')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                metric === 'rain'
                  ? 'bg-[#163a2b] text-white dark:bg-[#2f855a]'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {t('rainTab')}
            </button>
          </div>

          <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 sm:inline-flex">
            {t('liveData')}
          </span>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="surface-muted mt-6 flex h-64 items-center justify-center rounded-xl border-dashed">
          <p className="text-sm text-ink-muted">
            No forecast data available to display.
          </p>
        </div>
      ) : (
        <div className="mt-6 h-[288px] w-full min-w-0">
          <ResponsiveContainer width="100%" height={288}>
            {metric === 'temperature' ? (
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={gridStroke}
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                />
                <YAxis
                  unit="°"
                  domain={tempUnit === 'F' ? [45, 95] : [8, 34]}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={
                    <ForecastTooltip metric="temperature" tempUnit={tempUnit} />
                  }
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
                  iconType="circle"
                />
                <Line
                  type="monotone"
                  dataKey="maxTempDisplay"
                  name={`Max Temp (°${tempUnit})`}
                  stroke={maxLineColor}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: maxLineColor, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: maxLineColor }}
                />
                <Line
                  type="monotone"
                  dataKey="minTempDisplay"
                  name={`Min Temp (°${tempUnit})`}
                  stroke={minLineColor}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: minLineColor, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: minLineColor }}
                />
              </LineChart>
            ) : (
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={gridStroke}
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                />
                <YAxis
                  unit="%"
                  domain={[0, 100]}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<ForecastTooltip metric="rain" tempUnit={tempUnit} />}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
                  iconType="circle"
                />
                <Bar
                  dataKey="rainChance"
                  name="Rain Probability (%)"
                  fill="#2f855a"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      <p className="mt-3 text-xs text-ink-muted">
        Values are static sample data for demonstration. Live weather API
        integration is planned for a future phase.
      </p>
    </section>
  );
}
