import { ArrowRight, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { CROP_IMAGES } from '../data/cropImages.js';

export default function FieldPrioritySummary({
  priorities = [],
  onSelectFieldCrop,
  onViewAllFields,
}) {
  const { language, t, lowDataMode } = useLanguage();
  const isTe = language === 'te';

  const monitoredCount = priorities.length;
  const attentionItems = priorities.filter(
    (p) => p.status === 'elevated' || p.status === 'monitor'
  );
  const highest = priorities[0] || null;

  return (
    <section className="space-y-4">
      {/* Summary KPI bar */}
      <div className="card-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#2f855a] dark:text-[#6ed497]" />
            <h2 className="text-base font-semibold text-ink">
              {isTe ? 'పొలం రిస్క్ & ప్రాధాన్యత' : 'Field Risk Overview'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAllFields}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#163a2b] hover:underline dark:text-[#6ed497] cursor-pointer"
          >
            {isTe ? 'అన్ని పొలాలు' : 'Manage fields'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="surface-muted rounded-xl p-3">
            <p className="text-[11px] text-ink-muted">Fields Monitored</p>
            <p className="mt-0.5 text-2xl font-semibold text-ink">{monitoredCount}</p>
          </div>
          <div className="surface-muted rounded-xl p-3">
            <p className="text-[11px] text-ink-muted">Need Attention</p>
            <p className="mt-0.5 text-2xl font-semibold text-amber-600 dark:text-amber-400">
              {attentionItems.length}
            </p>
          </div>
          <div className="surface-muted rounded-xl p-3">
            <p className="text-[11px] text-ink-muted">Highest Priority</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-ink">
              {highest ? highest.field.name : '—'}
            </p>
            <p className="text-[10px] text-ink-muted">
              {highest ? highest.statusMeta.label : 'No fields'}
            </p>
          </div>
          <div className="surface-muted rounded-xl p-3">
            <p className="text-[11px] text-ink-muted">Next Watch Window</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-ink">
              {highest?.nextPeriod || '—'}
            </p>
          </div>
        </div>

        {/* Prioritized list */}
        {priorities.length > 0 && (
          <ul className="mt-4 divide-y divide-[var(--ff-border)]">
            {priorities.slice(0, 4).map((item) => {
              const cropName = t(`cropNames.${item.field.cropId}`) || item.field.cropId;
              const img = CROP_IMAGES[item.field.cropId];
              return (
                <li key={item.field.id}>
                  <button
                    type="button"
                    onClick={() => onSelectFieldCrop(item.field.cropId)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[var(--ff-surface-muted)] rounded-xl px-2 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--ff-surface-muted)] text-xs font-bold text-ink">
                        {item.rank ?? '—'}
                      </span>
                      {!lowDataMode && img && (
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover border border-subtle"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {item.field.name}{' '}
                          <span className="font-normal text-ink-muted">· {cropName}</span>
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          {item.why[0]}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${item.statusMeta.badgeCls}`}
                    >
                      {isTe ? item.statusMeta.labelTe : item.statusMeta.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-3 text-[11px] text-ink-muted">
          FieldFrost provides experimental weather-based monitoring indicators — not validated crop-damage predictions.
        </p>
      </div>
    </section>
  );
}
