import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  IndianRupee,
  Info,
  MapPin,
  Minus,
  Search,
  Sparkles,
  Sprout,
  TrendingUp,
  X,
} from 'lucide-react';
import { INDIAN_CROPS } from '../data/indianCrops.js';
import { getCropMarketPrice, getNearestMandi } from '../data/marketPrices.js';
import { useLanguage } from '../context/LanguageContext.jsx';

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function TrendBadge({ amount, percent, prefix = '' }) {
  const isUp = amount > 0;
  const isDown = amount < 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        isUp
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
          : isDown
          ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
      }`}
    >
      {isUp ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : isDown ? (
        <ArrowDownRight className="h-3 w-3" />
      ) : (
        <Minus className="h-3 w-3" />
      )}
      {prefix}
      {amount > 0 ? `+${formatInr(amount)}` : amount < 0 ? `-${formatInr(Math.abs(amount))}` : '₹0'}
      {' '}({percent > 0 ? `+${percent}` : percent}%)
    </span>
  );
}

function MiniTrendBars({ history = [] }) {
  if (!history.length) return null;
  const prices = history.map((h) => h.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = Math.max(10, max - min);

  return (
    <div className="flex items-end gap-1.5 pt-2" aria-label="7-day price trend">
      {history.map((point) => {
        const pct = 28 + Math.round(((point.price - min) / span) * 72);
        return (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`w-full rounded-t-md transition-all ${
                point.predicted
                  ? 'bg-amber-500/90'
                  : point.label === 'Today'
                  ? 'bg-[#2f855a]'
                  : 'bg-[#b7dcc6] dark:bg-[#2a543e]'
              }`}
              style={{ height: `${Math.round((pct / 100) * 56)}px` }}
              title={`${point.label}: ${formatInr(point.price)}/qtl`}
            />
            <span className="text-[9px] text-ink-muted whitespace-nowrap">
              {point.predicted ? 'Tmrw*' : point.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function MarketPrices({
  fields = [],
  activeLocation = null,
  unreadAlertsCount = 0,
  onOpenAlerts = null,
}) {
  const { language } = useLanguage();
  const isTe = language === 'te';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState(null);

  const mandi = useMemo(() => getNearestMandi(activeLocation), [activeLocation]);

  // Unique crop IDs from farmer's added fields
  const fieldCropIds = useMemo(() => {
    const ids = [];
    const seen = new Set();
    for (const f of fields || []) {
      const id = String(f?.cropId || f?.crop || '').toLowerCase().trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
    }
    return ids;
  }, [fields]);

  const fieldPrices = useMemo(
    () => fieldCropIds.map((id) => getCropMarketPrice(id, activeLocation)),
    [fieldCropIds, activeLocation]
  );

  const otherPrices = useMemo(() => {
    const addedSet = new Set(fieldCropIds);
    const q = searchQuery.trim().toLowerCase();
    return INDIAN_CROPS.filter((c) => !addedSet.has(c.id))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q))
      .map((c) => getCropMarketPrice(c.id, activeLocation));
  }, [fieldCropIds, searchQuery, activeLocation]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner */}
      <section className="overflow-hidden rounded-2xl bg-[#163a2b] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7ee2a8]">
                <IndianRupee className="h-3 w-3" />
                {isTe ? 'మార్కెట్ ధరలు' : 'Nearest Mandi Rates'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                <Sparkles className="h-3 w-3" />
                Estimated Reference &amp; Prediction
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              {isTe ? 'పంట మార్కెట్ ధరలు & రేపటి అంచనా' : 'Crop Market Prices & Tomorrow Forecast'}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[#cde0d6]">
              <MapPin className="h-4 w-4 text-[#7ee2a8]" />
              <span>{mandi.name}</span>
              <span className="opacity-70">· {mandi.distanceHint}</span>
            </p>
          </div>

          {onOpenAlerts && (
            <button
              type="button"
              onClick={onOpenAlerts}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {isTe ? 'హెచ్చరికలు చూడండి' : 'View Alerts'}
              {unreadAlertsCount > 0 && (
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#163a2b]">
                  {unreadAlertsCount}
                </span>
              )}
            </button>
          )}
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl bg-black/20 px-3.5 py-2.5 text-[11px] text-[#cde0d6]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>
            Rates and tomorrow predictions below are indicative estimates generated from regional
            Indian crop benchmarks — not a live government Agmarknet feed. Always confirm final
            auction rates at your local APMC mandi or eNAM before selling.
          </span>
        </p>
      </section>

      {/* Section 1: Big & Detailed Cards for Added Field Crops */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Sprout className="h-5 w-5 text-[#2f855a]" />
            {isTe ? 'మీ పొలాల పంటల ధరలు (ప్రధాన వివరాలు)' : 'Your Added Field Crops'}
          </h2>
          <span className="text-xs text-ink-muted">₹ / Quintal (100 kg)</span>
        </div>

        {fieldPrices.length === 0 ? (
          <div className="card-surface p-6 text-center text-sm text-ink-secondary">
            Add a field in <strong>My Fields</strong> to pin big, detailed mandi price cards and
            tomorrow&apos;s forecast right at the top. Browse all crop rates below!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {fieldPrices.map((item) => (
              <article
                key={item.id}
                className="card-surface flex flex-col justify-between p-5 shadow-sm transition hover:border-[#2f855a]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#2f855a]">
                        Your Field Crop · {item.group}
                      </span>
                      <h3 className="mt-0.5 text-xl font-bold text-ink">{item.name}</h3>
                    </div>
                    <TrendBadge amount={item.changeAmount} percent={item.changePercent} />
                  </div>

                  {/* Big Current Price + Previous + Predicted Tomorrow */}
                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl bg-[#f2f9f5] p-3 dark:bg-[#1a3326]">
                      <p className="text-[10px] font-medium uppercase text-ink-muted">Today Est.</p>
                      <p className="mt-0.5 text-lg font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                        {formatInr(item.currentPrice)}
                      </p>
                      <p className="text-[10px] text-ink-muted">₹{item.perKgPrice} / kg</p>
                    </div>
                    <div className="surface-muted rounded-xl p-3">
                      <p className="text-[10px] font-medium uppercase text-ink-muted">Previous</p>
                      <p className="mt-0.5 text-base font-semibold text-ink">
                        {formatInr(item.previousPrice)}
                      </p>
                      <p className="text-[10px] text-ink-muted">Yesterday</p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900 dark:bg-amber-950/40">
                      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                        <TrendingUp className="h-3 w-3" /> Tomorrow*
                      </p>
                      <p className="mt-0.5 text-base font-bold text-amber-900 dark:text-amber-200">
                        {formatInr(item.predictedTomorrowPrice)}
                      </p>
                      <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80">
                        {item.confidence} conf.
                      </p>
                    </div>
                  </div>

                  {/* Mini 7-day trend chart */}
                  <div className="mt-3">
                    <MiniTrendBars history={item.history7d} />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-subtle pt-3">
                  <span className="truncate text-[11px] text-ink-muted">{item.mandi.name}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedCrop(item)}
                    className="btn-primary shrink-0 px-4 py-1.5 text-xs"
                  >
                    Explore
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: All Remaining Crops (Compact Square Grid) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-ink sm:text-lg">
            {isTe ? 'ఇతర అన్ని పంటల ధరలు' : 'All Other Crops'}
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isTe ? 'పంట వెతకండి…' : 'Search crops (e.g., tomato, onion)…'}
              className="w-full rounded-xl border border-subtle bg-[var(--ff-surface)] py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-[#2f855a] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {otherPrices.map((item) => (
            <article
              key={item.id}
              className="card-surface flex flex-col justify-between p-3.5 transition hover:border-[#2f855a]"
            >
              <div>
                <p className="truncate text-[10px] font-medium uppercase tracking-wide text-ink-muted">
                  {item.group}
                </p>
                <h3 className="mt-0.5 truncate text-sm font-semibold text-ink">{item.name}</h3>
                <p className="mt-2 text-lg font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                  {formatInr(item.currentPrice)}
                  <span className="ml-0.5 text-[10px] font-normal text-ink-muted">/qtl</span>
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-ink-muted">Prev: {formatInr(item.previousPrice)}</span>
                  <span
                    className={`font-semibold ${
                      item.predChangeAmount > 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : item.predChangeAmount < 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-ink-muted'
                    }`}
                  >
                    Tmrw: {formatInr(item.predictedTomorrowPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCrop(item)}
                className="btn-secondary mt-3 w-full py-1.5 text-xs"
              >
                Explore
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Explore Details Modal */}
      {selectedCrop && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedCrop.name} market details`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedCrop(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-subtle bg-[var(--ff-surface)] p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2f855a]">
                  {selectedCrop.group} · {selectedCrop.mandi.name}
                </p>
                <h2 className="mt-0.5 text-xl font-bold text-ink">{selectedCrop.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCrop(null)}
                className="rounded-full p-1.5 text-ink-muted hover:bg-[var(--ff-surface-muted)] hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="surface-muted rounded-xl p-3">
                <p className="text-[10px] font-medium uppercase text-ink-muted">Previous Rate</p>
                <p className="mt-1 text-base font-bold text-ink">
                  {formatInr(selectedCrop.previousPrice)}
                </p>
                <p className="text-[10px] text-ink-muted">Yesterday / qtl</p>
              </div>
              <div className="rounded-xl bg-[#f2f9f5] p-3 dark:bg-[#1a3326]">
                <p className="text-[10px] font-semibold uppercase text-[#163a2b] dark:text-[#7ee2a8]">
                  Current Rate*
                </p>
                <p className="mt-1 text-lg font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                  {formatInr(selectedCrop.currentPrice)}
                </p>
                <p className="text-[10px] text-ink-muted">₹{selectedCrop.perKgPrice} / kg</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 dark:border-amber-900 dark:bg-amber-950/40">
                <p className="text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                  Predicted Tmrw*
                </p>
                <p className="mt-1 text-base font-bold text-amber-900 dark:text-amber-200">
                  {formatInr(selectedCrop.predictedTomorrowPrice)}
                </p>
                <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80">
                  Range: {formatInr(selectedCrop.predictedLow)}–{formatInr(selectedCrop.predictedHigh)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-ink-muted">vs Yesterday:</span>
                <TrendBadge
                  amount={selectedCrop.changeAmount}
                  percent={selectedCrop.changePercent}
                />
              </div>
              <span className="rounded-full bg-[var(--ff-surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
                Forecast Confidence: {selectedCrop.confidence}
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-subtle bg-[var(--ff-surface-muted)] p-3.5">
              <p className="text-[11px] font-semibold text-ink">7-Day Trend &amp; Tomorrow Estimate</p>
              <MiniTrendBars history={selectedCrop.history7d} />
            </div>

            <div className="mt-4 rounded-xl border border-[#b7dcc6] bg-[#f2f9f5] p-3 text-xs text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#cde0d6]">
              <strong>Market Tip:</strong> {selectedCrop.marketTip}
            </div>

            <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">
              *Estimated benchmark forecast inspired by climate-style prediction ranges. Not a live
              Agmarknet auction feed; verify exact rates at your nearest APMC mandi before trading.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
