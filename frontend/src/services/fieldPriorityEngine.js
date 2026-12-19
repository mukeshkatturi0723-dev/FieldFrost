import { evaluateCropRisk } from './cropRiskEngine.js';

/**
 * Multi-Field Priority Engine for FieldFrost 3.0.
 *
 * Ranks a farmer's registered fields using their crop, growth stage,
 * available weather/forecast data, and data freshness.
 * Never fabricates risk rankings when weather data is missing.
 */

export const STATUS_META = {
  elevated: {
    key: 'elevated',
    label: 'Elevated experimental risk',
    labelTe: 'ఎక్కువ జాగ్రత్త అవసరం',
    badgeCls:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
    dotCls: 'bg-red-600',
  },
  monitor: {
    key: 'monitor',
    label: 'Monitor conditions',
    labelTe: 'పరిస్థితులు గమనించండి',
    badgeCls:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    dotCls: 'bg-amber-500',
  },
  normal: {
    key: 'normal',
    label: 'Normal monitoring',
    labelTe: 'సాధారణ పర్యవేక్షణ',
    badgeCls:
      'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
    dotCls: 'bg-[#2f855a]',
  },
  insufficient: {
    key: 'insufficient',
    label: 'Insufficient data',
    labelTe: 'డేటా అందుబాటులో లేదు',
    badgeCls:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dotCls: 'bg-slate-400',
  },
};

function findNextAttentionPeriod(forecast = [], cropId) {
  if (!Array.isArray(forecast) || forecast.length === 0) return null;
  const coolThresholds = { paddy: 16, maize: 13, wheat: 8, chilli: 15 };
  const thr = coolThresholds[cropId] ?? 15;
  const match = forecast.find(
    (d) => (d.rainChance ?? 0) >= 45 || (d.minTemp ?? 99) <= thr
  );
  if (!match) return `${forecast[0].day} · ${forecast[0].date}`;
  const reason = (match.rainChance ?? 0) >= 45 ? 'rain watch' : 'cool night watch';
  return `${match.day} (${match.date}) — ${reason}`;
}

export function evaluateFieldPriority(fields = [], weatherPayload = {}) {
  const { weather, forecast = [], dataSource = 'unavailable', fetchedAt = null } =
    weatherPayload;

  const evaluated = fields.map((field) => {
    if (!weather || dataSource === 'unavailable') {
      return {
        field,
        status: 'insufficient',
        statusMeta: STATUS_META.insufficient,
        score: null,
        confidence: 'Data unavailable',
        why: ['Weather data is currently unavailable for this location.'],
        whatToDo: ['Check connectivity and refresh to compute weather-based monitoring indicators.'],
        nextPeriod: 'Unavailable',
        updatedAt: fetchedAt,
        riskDetail: null,
      };
    }

    const cropEval = evaluateCropRisk(field.cropId, weather, forecast, field.stage);
    const { score, factors } = cropEval.risk;

    let status = 'normal';
    if (score >= 60) status = 'elevated';
    else if (score >= 38) status = 'monitor';

    const triggered = factors.filter((f) => f.status === 'high' || f.status === 'caution');
    const why =
      triggered.length > 0
        ? triggered.map((f) => `${f.label}: ${f.value} — ${f.impact}`)
        : ['Current forecast conditions are relatively mild for this crop profile.'];

    const whatToDo = cropEval.advisories
      .slice(0, 2)
      .map((a) => `${a.title}: ${a.description}`);

    const confidence =
      dataSource === 'live'
        ? 'Live Open-Meteo data (experimental indicator)'
        : 'Cached offline data — may be outdated';

    return {
      field,
      status,
      statusMeta: STATUS_META[status],
      score,
      confidence,
      why,
      whatToDo,
      nextPeriod: findNextAttentionPeriod(forecast, field.cropId),
      updatedAt: fetchedAt,
      riskDetail: cropEval,
    };
  });

  // Sort: elevated -> monitor -> normal -> insufficient, then by score descending
  const weight = { elevated: 3, monitor: 2, normal: 1, insufficient: 0 };
  const ranked = [...evaluated].sort((a, b) => {
    const dw = weight[b.status] - weight[a.status];
    if (dw !== 0) return dw;
    return (b.score ?? -1) - (a.score ?? -1);
  });

  return ranked.map((item, idx) => ({
    ...item,
    rank: item.status === 'insufficient' ? null : idx + 1,
  }));
}
