import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Calculator,
  Check,
  Copy,
  IndianRupee,
  Info,
  MapPin,
  MessageCircle,
  MessageSquare,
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

function formatKgRate(amount) {
  const num = Number(amount || 0);
  return `₹${num % 1 === 0 ? num.toFixed(0) : num.toFixed(1)}`;
}

function formatTotalInr(amount) {
  return `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;
}

function TrendBadge({ amount, percent }) {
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
      {amount > 0 ? `+₹${amount.toFixed(1)}` : amount < 0 ? `-₹${Math.abs(amount).toFixed(1)}` : '₹0'}
      {' '}({percent > 0 ? `+${percent}` : percent}%)
    </span>
  );
}

function MiniTrendBars({ history = [] }) {
  if (!history.length) return null;
  const prices = history.map((h) => h.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = Math.max(0.5, max - min);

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
              title={`${point.label}: ${formatKgRate(point.price)}/kg`}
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
  const [modalKg, setModalKg] = useState('100');
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcCropId, setCalcCropId] = useState('');
  const [calcKg, setCalcKg] = useState('100');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const defaultMandi = useMemo(() => getNearestMandi(activeLocation), [activeLocation]);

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

  const allCropsPrices = useMemo(
    () => INDIAN_CROPS.map((c) => getCropMarketPrice(c.id, activeLocation)),
    [activeLocation]
  );

  const otherPrices = useMemo(() => {
    const addedSet = new Set(fieldCropIds);
    const q = searchQuery.trim().toLowerCase();
    return allCropsPrices
      .filter((c) => !addedSet.has(c.id))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
  }, [allCropsPrices, fieldCropIds, searchQuery]);

  const activeCalcCrop = useMemo(() => {
    const targetId = calcCropId || fieldPrices[0]?.id || 'lemon';
    return allCropsPrices.find((c) => c.id === targetId) || allCropsPrices[0];
  }, [calcCropId, fieldPrices, allCropsPrices]);

  const calcQty = Math.max(0, Number(calcKg) || 0);
  const modalQty = Math.max(0, Number(modalKg) || 0);

  // Build daily price message ONLY for the user's added fields
  const myFieldsPriceMessage = useMemo(() => {
    if (!fieldPrices.length) return '';
    const lines = fieldPrices.map(
      (p) =>
        `• ${p.name} (${p.mandi.name}): Today ${formatKgRate(p.currentPrice)}/kg | Prev ${formatKgRate(p.previousPrice)}/kg | Est. Tmrw ${formatKgRate(p.predictedTomorrowPrice)}/kg`
    );
    return `FieldFrost Daily Field Prices (${new Date().toLocaleDateString('en-IN')}):\n${lines.join('\n')}\n(Estimated benchmarks — confirm at local APMC before selling.)`;
  }, [fieldPrices]);

  const handleCopyMessage = async () => {
    if (!myFieldsPriceMessage) return;
    try {
      await navigator.clipboard.writeText(myFieldsPriceMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const openExploreModal = (item) => {
    setSelectedCrop(item);
    setModalKg('100');
  };

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header Banner */}
      <section className="overflow-hidden rounded-2xl bg-[#163a2b] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7ee2a8]">
                <IndianRupee className="h-3 w-3" />
                {isTe ? 'మార్కెట్ ధరలు (కిలోకు)' : 'Nearest Big Market (Per Kg)'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                <Sparkles className="h-3 w-3" />
                Estimated Rates &amp; Forecast
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              {isTe ? 'పంట మార్కెట్ ధరలు (₹/కిలో) & రేపటి అంచనా' : 'Crop Market Prices (₹/kg) & Tomorrow Forecast'}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[#cde0d6]">
              <MapPin className="h-4 w-4 text-[#7ee2a8]" />
              <span>{defaultMandi.name}</span>
              <span className="opacity-70">· Crop-specific APMC yards shown on each card</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCalcOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2f855a] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#276d49] cursor-pointer"
            >
              <Calculator className="h-4 w-4" />
              Kg Calculator
            </button>
            {onOpenAlerts && (
              <button
                type="button"
                onClick={onOpenAlerts}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                Alerts
                {unreadAlertsCount > 0 && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#163a2b]">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl bg-black/20 px-3.5 py-2.5 text-[11px] text-[#cde0d6]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>
            Rates and tomorrow predictions are indicative regional benchmarks shown per kg (not a
            live Agmarknet auction feed). Always confirm final prices at your local APMC mandi
            before selling.
          </span>
        </p>
      </section>

      {/* Daily WhatsApp / SMS Share for Added Fields ONLY */}
      {fieldPrices.length > 0 && (
        <section className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <MessageSquare className="h-4 w-4 text-[#2f855a]" />
              Daily Price Message — Your Added Fields Only
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Send today&apos;s rate/kg for{' '}
              <strong>{fieldPrices.map((p) => p.name).join(', ')}</strong> via WhatsApp or SMS.
              (Automated daily background SMS sending is planned.)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(myFieldsPriceMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(myFieldsPriceMessage)}`}
              className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <MessageSquare className="h-4 w-4 text-[#2f855a]" />
              SMS
            </a>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer"
            >
              {copiedMsg ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copiedMsg ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>
      )}

      {/* Section 1: Big & Detailed Cards for Added Field Crops */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Sprout className="h-5 w-5 text-[#2f855a]" />
            {isTe ? 'మీ పొలాల పంటల ధరలు (ప్రధాన వివరాలు)' : 'Your Added Field Crops'}
          </h2>
          <span className="text-xs font-medium text-ink-muted">Rate per kg (₹/kg)</span>
        </div>

        {fieldPrices.length === 0 ? (
          <div className="card-surface p-6 text-center text-sm text-ink-secondary">
            Add a field in <strong>My Fields</strong> (like Lemon, Oil Palm, or Paddy) to pin big
            market rate cards and daily WhatsApp/SMS price sharing here.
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

                  {/* Per-kg Current + Previous + Tomorrow */}
                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl bg-[#f2f9f5] p-3 dark:bg-[#1a3326]">
                      <p className="text-[10px] font-medium uppercase text-ink-muted">Today Est.</p>
                      <p className="mt-0.5 text-xl font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                        {formatKgRate(item.currentPrice)}
                      </p>
                      <p className="text-[10px] text-ink-muted">per kg</p>
                    </div>
                    <div className="surface-muted rounded-xl p-3">
                      <p className="text-[10px] font-medium uppercase text-ink-muted">Previous</p>
                      <p className="mt-0.5 text-lg font-semibold text-ink">
                        {formatKgRate(item.previousPrice)}
                      </p>
                      <p className="text-[10px] text-ink-muted">per kg</p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900 dark:bg-amber-950/40">
                      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                        <TrendingUp className="h-3 w-3" /> Tomorrow*
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-amber-900 dark:text-amber-200">
                        {formatKgRate(item.predictedTomorrowPrice)}
                      </p>
                      <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80">
                        {item.confidence} conf.
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <MiniTrendBars history={item.history7d} />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-subtle pt-3">
                  <span className="truncate text-[11px] font-medium text-ink-secondary">
                    <MapPin className="mr-1 inline h-3 w-3 text-[#2f855a]" />
                    {item.mandi.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => openExploreModal(item)}
                    className="btn-primary shrink-0 px-4 py-1.5 text-xs"
                  >
                    Explore &amp; Calc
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
            {isTe ? 'ఇతర అన్ని పంటల ధరలు (₹/కిలో)' : 'All Other Crops (₹/kg)'}
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isTe ? 'పంట వెతకండి…' : 'Search palm oil, lemon, tomato…'}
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
                  {formatKgRate(item.currentPrice)}
                  <span className="ml-0.5 text-[10px] font-normal text-ink-muted">/kg</span>
                </p>
                <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-ink-muted">Prev: {formatKgRate(item.previousPrice)}</span>
                  <span
                    className={`font-semibold ${
                      item.predChangeAmount > 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : item.predChangeAmount < 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-ink-muted'
                    }`}
                  >
                    Tmrw: {formatKgRate(item.predictedTomorrowPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openExploreModal(item)}
                className="btn-secondary mt-3 w-full py-1.5 text-xs"
              >
                Explore
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Floating Corner Kg-to-Total Calculator Widget */}
      <div className="fixed bottom-20 right-4 z-30 lg:bottom-6 lg:right-6">
        {calcOpen ? (
          <div className="w-72 rounded-2xl border border-[#b7dcc6] bg-[var(--ff-surface)] p-4 shadow-2xl dark:border-[#2a543e]">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                <Calculator className="h-4 w-4" />
                Kg Price Calculator
              </p>
              <button
                type="button"
                onClick={() => setCalcOpen(false)}
                className="rounded-full p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close calculator"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <div>
                <label htmlFor="ff-corner-calc-crop" className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                  Crop
                </label>
                <select
                  id="ff-corner-calc-crop"
                  value={activeCalcCrop?.id || ''}
                  onChange={(e) => setCalcCropId(e.target.value)}
                  className="w-full rounded-lg border border-subtle bg-[var(--ff-surface-muted)] px-2.5 py-1.5 text-xs text-ink outline-none focus:border-[#2f855a]"
                >
                  {allCropsPrices.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatKgRate(c.currentPrice)}/kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ff-corner-calc-kg" className="mb-1 block text-[10px] font-semibold uppercase text-ink-muted">
                  Quantity to sell (kg)
                </label>
                <input
                  id="ff-corner-calc-kg"
                  type="number"
                  min="0"
                  step="any"
                  value={calcKg}
                  onChange={(e) => setCalcKg(e.target.value)}
                  placeholder="Enter kgs"
                  className="w-full rounded-lg border border-subtle bg-[var(--ff-surface-muted)] px-2.5 py-1.5 text-sm font-semibold text-ink outline-none focus:border-[#2f855a]"
                />
              </div>

              {activeCalcCrop && (
                <div className="space-y-1 rounded-xl bg-[#f2f9f5] p-3 text-xs dark:bg-[#1a3326]">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Today ({formatKgRate(activeCalcCrop.currentPrice)}/kg)</span>
                    <strong className="text-[#163a2b] dark:text-[#7ee2a8]">
                      {formatTotalInr(calcQty * activeCalcCrop.currentPrice)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Prev ({formatKgRate(activeCalcCrop.previousPrice)}/kg)</span>
                    <span className="font-medium text-ink">
                      {formatTotalInr(calcQty * activeCalcCrop.previousPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-700 dark:text-amber-300">
                      Est. Tmrw ({formatKgRate(activeCalcCrop.predictedTomorrowPrice)}/kg)
                    </span>
                    <strong className="text-amber-800 dark:text-amber-200">
                      {formatTotalInr(calcQty * activeCalcCrop.predictedTomorrowPrice)}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#163a2b] px-4 py-3 text-xs font-semibold text-white shadow-lg hover:bg-[#2f855a] cursor-pointer"
            aria-label="Open Kg Price Calculator"
          >
            <Calculator className="h-4.5 w-4.5" />
            <span>Calc</span>
          </button>
        )}
      </div>

      {/* Explore Details Modal (with per-crop Kg Calculator) */}
      {selectedCrop && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedCrop.name} market details`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedCrop(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-subtle bg-[var(--ff-surface)] p-5 shadow-xl sm:p-6"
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
                <p className="text-[10px] font-medium uppercase text-ink-muted">Previous</p>
                <p className="mt-1 text-base font-bold text-ink">
                  {formatKgRate(selectedCrop.previousPrice)}
                </p>
                <p className="text-[10px] text-ink-muted">per kg</p>
              </div>
              <div className="rounded-xl bg-[#f2f9f5] p-3 dark:bg-[#1a3326]">
                <p className="text-[10px] font-semibold uppercase text-[#163a2b] dark:text-[#7ee2a8]">
                  Current*
                </p>
                <p className="mt-1 text-lg font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                  {formatKgRate(selectedCrop.currentPrice)}
                </p>
                <p className="text-[10px] text-ink-muted">per kg</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 dark:border-amber-900 dark:bg-amber-950/40">
                <p className="text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                  Tomorrow*
                </p>
                <p className="mt-1 text-base font-bold text-amber-900 dark:text-amber-200">
                  {formatKgRate(selectedCrop.predictedTomorrowPrice)}
                </p>
                <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80">
                  {formatKgRate(selectedCrop.predictedLow)}–{formatKgRate(selectedCrop.predictedHigh)}/kg
                </p>
              </div>
            </div>

            {/* Built-in Kg-to-Total Calculator */}
            <div className="mt-4 rounded-xl border border-[#b7dcc6] bg-[#f2f9f5]/80 p-3.5 dark:border-[#2a543e] dark:bg-[#1a3326]/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="ff-modal-kg" className="flex items-center gap-1.5 text-xs font-semibold text-[#163a2b] dark:text-[#7ee2a8]">
                  <Calculator className="h-4 w-4" />
                  How many kgs to sell?
                </label>
                <input
                  id="ff-modal-kg"
                  type="number"
                  min="0"
                  step="any"
                  value={modalKg}
                  onChange={(e) => setModalKg(e.target.value)}
                  className="w-28 rounded-lg border border-[#b7dcc6] bg-white px-2.5 py-1 text-right text-sm font-bold text-[#163a2b] outline-none dark:border-[#2a543e] dark:bg-[#0f2419] dark:text-white"
                />
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white/80 p-2 dark:bg-black/20">
                  <p className="text-[10px] text-ink-muted">Prev Total</p>
                  <p className="font-semibold text-ink">{formatTotalInr(modalQty * selectedCrop.previousPrice)}</p>
                </div>
                <div className="rounded-lg bg-white p-2 shadow-xs dark:bg-black/30">
                  <p className="text-[10px] font-medium text-[#2f855a] dark:text-[#7ee2a8]">Today Total</p>
                  <p className="font-bold text-[#163a2b] dark:text-[#7ee2a8]">
                    {formatTotalInr(modalQty * selectedCrop.currentPrice)}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2 dark:bg-amber-950/50">
                  <p className="text-[10px] text-amber-800 dark:text-amber-300">Tmrw Est.</p>
                  <p className="font-bold text-amber-900 dark:text-amber-200">
                    {formatTotalInr(modalQty * selectedCrop.predictedTomorrowPrice)}
                  </p>
                </div>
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
              <p className="text-[11px] font-semibold text-ink">7-Day Trend &amp; Tomorrow Estimate (₹/kg)</p>
              <MiniTrendBars history={selectedCrop.history7d} />
            </div>

            <div className="mt-4 rounded-xl border border-[#b7dcc6] bg-[#f2f9f5] p-3 text-xs text-[#163a2b] dark:border-[#2a543e] dark:bg-[#1a3326] dark:text-[#cde0d6]">
              <strong>Market Tip:</strong> {selectedCrop.marketTip}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
