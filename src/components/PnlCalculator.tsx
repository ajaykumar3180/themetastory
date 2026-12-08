import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, RotateCcw, TrendingUp } from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
  useSmoothNumber,
} from '../hooks/useScrollReveal';
import { cssVars, MaskText, Reveal } from './Reveal';

interface PnlCalculatorProps {
  onBuildReport: () => void;
}

interface InputRowProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}

const PnlInputRow: React.FC<InputRowProps> = React.memo(({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
}) => {
  // Keeps what is being typed ("", "05", "12.") on screen for as long as it equals the real value
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft !== null && Number(draft) === value ? draft : String(value);

  const handleNumberChange = (raw: string) => {
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    onChange(Math.max(0, parsed));
  };

  // Touch screens don't report :active on a range, so the drag is tracked here
  const [dragging, setDragging] = useState(false);
  const endDrag = () => setDragging(false);
  const fill = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;

  return (
    <div className="lg:space-y-1">
      <div className="flex items-center justify-between gap-2.5 lg:gap-3">
        <label htmlFor={id} className="text-[11.5px] sm:text-xs lg:text-sm font-semibold text-ink leading-tight">
          {label}
        </label>
        <div className="relative flex items-center shrink-0">
          <span className="pointer-events-none absolute left-2.5 lg:left-3 font-mono text-[11px] lg:text-xs text-slate-muted">
            ₹
          </span>
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={0}
            step={step}
            value={shown}
            onChange={(e) => {
              setDraft(e.target.value);
              handleNumberChange(e.target.value);
            }}
            onBlur={() => setDraft(null)}
            className="pc-num min-h-[40px] w-24 lg:w-28 rounded-lg lg:rounded-xl border border-ink/15 bg-canvas py-1 lg:py-1.5 pl-6 lg:pl-7 pr-2.5 lg:pr-3 text-right font-mono text-xs lg:text-sm font-bold text-ink tabular-nums focus:border-blaze focus:outline-none"
          />
        </div>
      </div>

      <div className={`pc-slider ${dragging ? 'is-dragging' : ''}`} style={cssVars({ '--fill': fill })}>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.min(max, Math.max(min, value))}
          onChange={(e) => handleNumberChange(e.target.value)}
          onPointerDown={() => setDragging(true)}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
        <div aria-hidden="true" className="pc-rail">
          <div className="pc-fill" />
        </div>
        <div aria-hidden="true" className="pc-run">
          <div className="pc-thumb" />
        </div>
      </div>
    </div>
  );
});

const SmoothRupee: React.FC<{ value: number; reducedMotion: boolean }> = ({
  value,
  reducedMotion,
}) => <>₹{Math.round(useSmoothNumber(value, reducedMotion, 320))}</>;

export const PnlCalculator: React.FC<PnlCalculatorProps> = ({ onBuildReport }) => {
  const defaults = siteData.pnlCalculator.defaults;
  const ranges = siteData.pnlCalculator.ranges;
  const labels = siteData.pnlCalculator.labels;
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 34);
  useContainerZoomReveal(sectionRef, reducedMotion);

  const [orderValue, setOrderValue] = useState<number>(defaults.orderValue);
  const [productCost, setProductCost] = useState<number>(defaults.productCost);
  const [shippingCost, setShippingCost] = useState<number>(defaults.shippingCost);
  const [rtoCost, setRtoCost] = useState<number>(defaults.rtoCost);
  const [adSpend, setAdSpend] = useState<number>(defaults.adSpendPerOrder);
  const [hasEnteredView, setHasEnteredView] = useState<boolean>(reducedMotion);
  const [revealDur, setRevealDur] = useState<number>(780);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      setHasEnteredView(true);
      setRevealDur(320);
      return;
    }
    // On mobile the summary comes before the grid, so whichever shows first starts the numbers
    const targets = sectionRef.current.querySelectorAll('.pnl-summary, .pnl-grid');
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEnteredView(true);
          io.disconnect();
          window.setTimeout(() => setRevealDur(320), 850);
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -70px 0px' }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reducedMotion]);

  const metrics = useMemo(() => {
    const safeAov = Math.max(0, Number.isFinite(orderValue) ? orderValue : 0);
    const safeCogs = Math.max(0, Number.isFinite(productCost) ? productCost : 0);
    const safeShip = Math.max(0, Number.isFinite(shippingCost) ? shippingCost : 0);
    const safeRto = Math.max(0, Number.isFinite(rtoCost) ? rtoCost : 0);
    const safeAd = Math.max(0, Number.isFinite(adSpend) ? adSpend : 0);

    const netProfit = safeAov - safeCogs - safeShip - safeRto - safeAd;
    const isProfitable = netProfit >= 0;

    const contributionMargin = safeAov > 0 ? (netProfit / safeAov) * 100 : 0;
    const roasNum = safeAd > 0 && safeAov > 0 ? safeAov / safeAd : 0;
    const roasDisplay =
      safeAd > 0 && safeAov > 0 ? `${roasNum.toFixed(1)}×` : safeAov === 0 ? '0.0×' : '—';

    const totalCosts = safeCogs + safeShip + safeRto + safeAd;
    const chartDenominator = Math.max(1, safeAov, totalCosts);

    const segments = [
      {
        key: 'cogs',
        label: labels.chartSegments.cogs,
        amount: safeCogs,
        pct: (safeCogs / chartDenominator) * 100,
        colorClass: 'bg-zinc-600',
        dotClass: 'bg-zinc-600',
      },
      {
        key: 'shipping',
        label: labels.chartSegments.shipping,
        amount: safeShip,
        pct: (safeShip / chartDenominator) * 100,
        colorClass: 'bg-sky-500',
        dotClass: 'bg-sky-500',
      },
      {
        key: 'rto',
        label: labels.chartSegments.rto,
        amount: safeRto,
        pct: (safeRto / chartDenominator) * 100,
        colorClass: 'bg-blaze',
        dotClass: 'bg-blaze',
      },
      {
        key: 'adSpend',
        label: labels.chartSegments.adSpend,
        amount: safeAd,
        pct: (safeAd / chartDenominator) * 100,
        colorClass: 'bg-amber-500',
        dotClass: 'bg-amber-500',
      },
      isProfitable
        ? {
            key: 'netProfit',
            label: labels.chartSegments.netProfit,
            amount: netProfit,
            pct: (netProfit / chartDenominator) * 100,
            colorClass: 'bg-emerald',
            dotClass: 'bg-emerald',
          }
        : {
            key: 'lossExcess',
            label: labels.chartSegments.lossExcess,
            amount: Math.abs(netProfit),
            pct: 0,
            colorClass: 'bg-crimson',
            dotClass: 'bg-crimson',
          },
    ];

    return {
      netProfit,
      isProfitable,
      contributionMarginNum: Number.isFinite(contributionMargin) ? contributionMargin : 0,
      contributionMargin: Number.isFinite(contributionMargin)
        ? contributionMargin.toFixed(1)
        : '0.0',
      roasNum,
      roasDisplay,
      safeAov,
      segments,
    };
  }, [orderValue, productCost, shippingCost, rtoCost, adSpend, labels.chartSegments]);

  const animatedNetProfit = useSmoothNumber(
    hasEnteredView ? metrics.netProfit : 0,
    reducedMotion,
    revealDur
  );
  const animatedMargin = useSmoothNumber(
    hasEnteredView ? metrics.contributionMarginNum : 0,
    reducedMotion,
    revealDur
  );
  const animatedRoas = useSmoothNumber(
    hasEnteredView ? metrics.roasNum : 0,
    reducedMotion,
    revealDur
  );
  const animatedOrderVal = useSmoothNumber(
    hasEnteredView ? metrics.safeAov : 0,
    reducedMotion,
    revealDur
  );

  const [resetTurns, setResetTurns] = useState(0);
  const resetIconStyle = { transform: `rotate(${resetTurns * -360}deg)` };

  const handleReset = () => {
    setResetTurns((n) => n + 1);
    setOrderValue(defaults.orderValue);
    setProductCost(defaults.productCost);
    setShippingCost(defaults.shippingCost);
    setRtoCost(defaults.rtoCost);
    setAdSpend(defaults.adSpendPerOrder);
  };

  return (
    <section
      id="pnl-math"
      ref={sectionRef}
      className="relative py-8 sm:py-12 lg:py-16 border-b border-ink/8 overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
        <div className="flex flex-col gap-2 sm:gap-3 md:flex-row md:items-end md:justify-between">
          <Reveal ratio={0.6}>
            <div className="flex items-center gap-2.5">
              <span className="fx-rule h-0.5 w-6 bg-blaze rounded-full" />
              <span className="fx-up text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
                {siteData.pnlCalculator.eyebrow}
              </span>
            </div>
            <h2 className="mt-2 sm:mt-3 font-display text-[1.7rem] leading-[1.08] sm:text-4xl lg:text-[2.65rem] font-black tracking-tight text-ink max-w-2xl">
              <MaskText text={siteData.pnlCalculator.title} />
            </h2>
          </Reveal>
          <p className="motion-right max-w-md text-xs sm:text-sm lg:text-base text-slate-warm leading-relaxed">
            {siteData.pnlCalculator.subtitle}
          </p>
        </div>

        {/* Mobile-only live summary right above the sliders, so results stay visible while adjusting */}
        <Reveal ratio={0.3} className="pnl-summary lg:hidden mt-4">
          <div
            data-keep-clear
            className={`fx-card pc-tone editorial-card rounded-2xl p-3.5 ${
              metrics.isProfitable ? 'is-profit' : 'is-loss'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                key={metrics.isProfitable ? 'profit' : 'loss'}
                className={`pc-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${
                  metrics.isProfitable
                    ? 'bg-emerald-soft text-emerald'
                    : 'bg-crimson-soft text-crimson'
                }`}
              >
                {metrics.isProfitable ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                {metrics.isProfitable ? labels.profitableBadge : labels.lossBadge}
              </span>

              <button
                type="button"
                onClick={handleReset}
                className="pc-reset inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink/10 bg-canvas px-3.5 text-[11px] font-semibold text-slate-warm hover:text-ink transition-colors"
              >
                <RotateCcw style={resetIconStyle} className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl border border-ink/8 bg-canvas px-3 py-2">
              <div
                style={cssVars({ '--r': 3 })}
                className="fx-up flex flex-col justify-between"
              >
                <p className="text-[10px] font-semibold leading-tight text-slate-warm">
                  {labels.netProfitTitle}
                </p>
                <p
                  className={`mt-1 font-display text-lg font-black tracking-tight tabular-nums leading-none ${
                    metrics.isProfitable ? 'text-emerald' : 'text-crimson'
                  }`}
                >
                  {animatedNetProfit < 0
                    ? `-₹${Math.abs(Math.round(animatedNetProfit))}`
                    : `₹${Math.round(animatedNetProfit)}`}
                </p>
              </div>
              <div
                style={cssVars({ '--r': 4 })}
                className="fx-up flex flex-col justify-between"
              >
                <p className="text-[10px] font-semibold leading-tight text-slate-warm">
                  {labels.contributionMarginTitle}
                </p>
                <p
                  className={`mt-1 font-display text-lg font-black tracking-tight tabular-nums leading-none ${
                    metrics.isProfitable ? 'text-ink' : 'text-crimson'
                  }`}
                >
                  {animatedMargin.toFixed(1)}%
                </p>
              </div>
              <div
                style={cssVars({ '--r': 5 })}
                className="fx-up flex flex-col justify-between"
              >
                <p className="text-[10px] font-semibold leading-tight text-slate-warm">
                  {labels.roasTitle}
                </p>
                <p className="mt-1 font-display text-lg font-black tracking-tight text-blaze tabular-nums leading-none">
                  {metrics.roasDisplay === '—' ? '—' : `${animatedRoas.toFixed(1)}×`}
                </p>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="flex h-3 flex-1 overflow-hidden rounded-full border border-ink/10 bg-canvas">
                {metrics.segments.map((seg, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: hasEnteredView ? `${seg.pct}%` : '0%',
                      transitionDelay: revealDur > 320 ? `${idx * 90}ms` : undefined,
                    }}
                    className={`pc-seg ${seg.colorClass} h-full shrink-0 ${
                      seg.pct > 0 ? 'border-r border-white/60 last:border-r-0' : ''
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[10.5px] font-bold text-slate-warm tabular-nums shrink-0">
                ₹{Math.round(animatedOrderVal)}
              </span>
            </div>
          </div>
        </Reveal>

        <div className="fx-scope zoom-stage-container pnl-grid mt-3 lg:mt-10 grid grid-cols-1 gap-3 lg:gap-6 lg:grid-cols-12 items-stretch">
          {/* Left: Sliders + Inputs */}
          <div data-keep-clear className="motion-left lg:col-span-6 editorial-card rounded-2xl lg:rounded-3xl p-3.5 sm:p-5 lg:p-8 flex flex-col justify-between">
            <div className="space-y-3 lg:space-y-6">
              <PnlInputRow
                id="pnl-aov"
                label={labels.orderValue}
                value={orderValue}
                min={ranges.orderValue.min}
                max={ranges.orderValue.max}
                step={ranges.orderValue.step}
                onChange={setOrderValue}
              />
              <PnlInputRow
                id="pnl-cogs"
                label={labels.productCost}
                value={productCost}
                min={ranges.productCost.min}
                max={ranges.productCost.max}
                step={ranges.productCost.step}
                onChange={setProductCost}
              />
              <PnlInputRow
                id="pnl-shipping"
                label={labels.shippingCost}
                value={shippingCost}
                min={ranges.shippingCost.min}
                max={ranges.shippingCost.max}
                step={ranges.shippingCost.step}
                onChange={setShippingCost}
              />
              <PnlInputRow
                id="pnl-rto"
                label={labels.rtoCost}
                value={rtoCost}
                min={ranges.rtoCost.min}
                max={ranges.rtoCost.max}
                step={ranges.rtoCost.step}
                onChange={setRtoCost}
              />
              <PnlInputRow
                id="pnl-adspend"
                label={labels.adSpendPerOrder}
                value={adSpend}
                min={ranges.adSpendPerOrder.min}
                max={ranges.adSpendPerOrder.max}
                step={ranges.adSpendPerOrder.step}
                onChange={setAdSpend}
              />
            </div>

            <div className="hidden lg:flex mt-6 pt-4 border-t border-ink/8 items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReset}
                className="pc-reset inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-warm hover:text-ink transition-colors"
              >
                <RotateCcw style={resetIconStyle} className="h-3.5 w-3.5" />
                <span>{labels.resetLabel}</span>
              </button>
              <span className="font-mono text-[11px] font-medium text-slate-muted">
                ₹ INR / order
              </span>
            </div>
          </div>

          {/* Right: Live Breakdown Panel (Full on Desktop, Compact Legend + CTA on Mobile) */}
          <div className="motion-right lg:col-span-6">
            <div
              className={`pc-tone editorial-card h-full rounded-2xl lg:rounded-3xl p-3.5 sm:p-5 lg:p-8 flex flex-col justify-between ${
                metrics.isProfitable ? 'is-profit' : 'is-loss'
              }`}
            >
              <div>
                <div className="hidden lg:flex items-center justify-between gap-2">
                  <span
                    key={metrics.isProfitable ? 'profit' : 'loss'}
                    className={`pc-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider ${
                      metrics.isProfitable
                        ? 'bg-emerald-soft text-emerald'
                        : 'bg-crimson-soft text-crimson'
                    }`}
                  >
                    {metrics.isProfitable ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {metrics.isProfitable ? labels.profitableBadge : labels.lossBadge}
                  </span>
                </div>

                {/* Desktop Headline Profit Readout (Mobile renders at top right above sliders) */}
                <div className="hidden lg:grid mt-5 grid-cols-3 gap-4 rounded-2xl border border-ink/8 bg-canvas p-5">
                  <div className="layer-fg">
                    <p className="text-[11px] font-semibold text-slate-warm truncate">
                      {labels.netProfitTitle}
                    </p>
                    <p
                      className={`mt-1 font-display text-4xl font-black tracking-tight tabular-nums transition-colors duration-300 ${
                        metrics.isProfitable ? 'text-emerald' : 'text-crimson'
                      }`}
                    >
                      {animatedNetProfit < 0
                        ? `-₹${Math.abs(Math.round(animatedNetProfit))}`
                        : `₹${Math.round(animatedNetProfit)}`}
                    </p>
                  </div>

                  <div className="layer-fg">
                    <p className="text-[11px] font-semibold text-slate-warm truncate">
                      {labels.contributionMarginTitle}
                    </p>
                    <p
                      className={`mt-1 font-display text-3xl font-black tracking-tight tabular-nums transition-colors duration-300 ${
                        metrics.isProfitable ? 'text-ink' : 'text-crimson'
                      }`}
                    >
                      {animatedMargin.toFixed(1)}%
                    </p>
                  </div>

                  <div className="layer-fg">
                    <p className="text-[11px] font-semibold text-slate-warm truncate">
                      {labels.roasTitle}
                    </p>
                    <p className="mt-1 font-display text-3xl font-black tracking-tight text-blaze tabular-nums">
                      {metrics.roasDisplay === '—' ? '—' : `${animatedRoas.toFixed(1)}×`}
                    </p>
                  </div>
                </div>

                {/* Stacked Horizontal Rupee Share Bar Chart + Legend */}
                <div className="lg:mt-6">
                  <div className="hidden lg:flex items-center justify-between text-xs mb-2.5">
                    <span className="font-bold text-ink">
                      {labels.breakdownHeading}
                    </span>
                    <span className="font-mono font-bold text-slate-warm tabular-nums">
                      ₹{Math.round(animatedOrderVal)}
                    </span>
                  </div>

                  <div className="hidden lg:flex h-5 w-full overflow-hidden rounded-full border border-ink/10 bg-canvas">
                    {metrics.segments.map((seg, idx) => (
                      <div
                        key={idx}
                        title={`${seg.label}: ₹${Math.round(seg.amount)}`}
                        style={{
                          width: hasEnteredView ? `${seg.pct}%` : '0%',
                          transitionDelay: revealDur > 320 ? `${idx * 90}ms` : undefined,
                        }}
                        className={`pc-seg ${seg.colorClass} h-full shrink-0 ${
                          seg.pct > 0 ? 'border-r border-white/60 last:border-r-0' : ''
                        }`}
                      />
                    ))}
                  </div>

                  <div className="lg:mt-4 grid grid-cols-2 sm:grid-cols-3 gap-1.5 lg:gap-2.5">
                    {metrics.segments.map((seg, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg lg:rounded-xl border border-ink/8 bg-canvas/65 px-2.5 py-1.5 lg:px-3 lg:py-2"
                      >
                        <div className="flex items-center gap-1.5 lg:gap-2 min-w-0">
                          <span className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-300 ${seg.dotClass}`} />
                          <span className="text-[10.5px] lg:text-[11px] font-medium text-slate-warm truncate">
                            {seg.label}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] lg:text-xs font-bold text-ink tabular-nums ml-1.5 lg:ml-2">
                          <SmoothRupee value={seg.amount} reducedMotion={reducedMotion} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-3 lg:mt-6 space-y-2.5 lg:space-y-4 border-t border-ink/8 pt-3 lg:pt-5">
                <p className="rounded-lg lg:rounded-xl bg-canvas px-3 py-1.5 lg:px-3.5 lg:py-2 text-[10px] lg:text-[11px] font-medium text-slate-warm leading-snug">
                  {labels.disclaimer}
                </p>

                <button
                  type="button"
                  onClick={onBuildReport}
                  data-keep-clear
                  className="fx-btn inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-blaze px-5 lg:px-6 py-2.5 lg:py-3.5 text-xs lg:text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover"
                >
                  <span>{labels.ctaLabel.replace(' →', '')}</span>
                  <ArrowRight className="fx-arrow h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
