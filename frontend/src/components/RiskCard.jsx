import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

const RISK_STYLES = {
  Low: {
    badge:
      'bg-[#e6f3ec] text-[#163a2b] border-[#b7dcc6] dark:bg-[#1a3326] dark:text-[#7ee2a8] dark:border-[#2a543e]',
    bar: 'bg-[#2f855a]',
    accent: 'text-[#1f4e3a] dark:text-[#7ee2a8]',
    icon: CheckCircle2,
  },
  Moderate: {
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    bar: 'bg-amber-500',
    accent: 'text-amber-700 dark:text-amber-400',
    icon: AlertCircle,
  },
  High: {
    badge:
      'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
    bar: 'bg-red-600',
    accent: 'text-red-700 dark:text-red-400',
    icon: AlertTriangle,
  },
};

const FACTOR_DOT = {
  ok: 'bg-[#2f855a]',
  caution: 'bg-amber-500',
  high: 'bg-red-600',
};

export default function RiskCard({ crop }) {
  const { t } = useLanguage();

  if (!crop) {
    return (
      <section className="card-surface p-6">
        <p className="text-sm text-ink-muted">
          Select a crop above to inspect its experimental seasonal risk summary.
        </p>
      </section>
    );
  }

  const { risk } = crop;
  const style = RISK_STYLES[risk.level] || RISK_STYLES.Moderate;
  const LevelIcon = style.icon;
  const localizedCrop = t(`cropNames.${crop.id}`) || crop.name;
  const localizedRisk =
    risk.level === 'Low'
      ? t('riskLow')
      : risk.level === 'High'
      ? t('riskHigh')
      : t('riskModerate');

  return (
    <section
      className="card-surface flex h-full flex-col p-6"
      aria-labelledby="crop-risk-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <ShieldAlert
              className="h-4 w-4 text-[#1f4e3a] dark:text-[#6ed497]"
              aria-hidden="true"
            />
            <span>{crop.stage}</span>
          </div>
          <h2
            id="crop-risk-heading"
            className="mt-1 text-lg font-semibold text-ink"
          >
            {localizedCrop} — Weather Risk Exposure
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style.badge}`}
        >
          <LevelIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {localizedRisk}
        </span>
      </div>

      <div className="surface-muted mt-5 rounded-xl p-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              {t('experimentalRiskScore')}
            </p>
            <p className={`mt-0.5 text-3xl font-semibold tracking-tight ${style.accent}`}>
              {risk.score}
              <span className="ml-1 text-sm font-normal text-ink-muted">
                / 100
              </span>
            </p>
          </div>
          <span className="text-[11px] font-medium text-ink-muted">
            Prototype · Not validated
          </span>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--ff-border)]"
          role="progressbar"
          aria-valuenow={risk.score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Experimental risk score ${risk.score} out of 100`}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
            style={{ width: `${risk.score}%` }}
          />
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          {risk.summary}
        </p>
      </div>

      <div className="mt-5 flex-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {t('contributingConditions')}
        </h3>
        <ul className="mt-3 space-y-2.5">
          {risk.factors.map((factor) => (
            <li
              key={factor.label}
              className="flex items-start gap-3 rounded-xl border border-subtle bg-[var(--ff-surface)] px-3.5 py-2.5"
            >
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                  FACTOR_DOT[factor.status] || FACTOR_DOT.caution
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-ink">
                    {factor.label}
                  </span>
                  <span className="text-xs font-medium text-ink-secondary">
                    {factor.value}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">{factor.impact}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <p>
          <strong>Experimental disclaimer:</strong> Illustrative prototype score
          from static sample data — not a scientifically validated agronomic
          model.
        </p>
      </div>
    </section>
  );
}
