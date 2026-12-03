import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, RotateCcw, TrendingUp } from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
} from '../hooks/useScrollReveal';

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
  const handleNumberChange = (raw: string) => {
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    onChange(Math.max(0, parsed));
  };

  const sliderPercent =
    max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs sm:text-sm font-semibold text-ink">
          {label}
        </label>
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-3 font-mono text-xs text-slate-muted">
            ₹
          </span>
          <input
            id={id}
            type="number"
            min={0}
            step={step}
            value={value}
            onChange={(e) => handleNumberChange(e.target.value)}
            className="min-h-[40px] w-28 rounded-xl border border-ink/15 bg-canvas py-1.5 pl-7 pr-3 text-right font-mono text-sm font-bold text-ink tabular-nums focus:border-blaze focus:outline-none"
          />
        </div>
      </div>

      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => handleNumberChange(e.target.value)}
        style={{
          background: `linear-gradient(to right, #FF4D94 0%, #FF4D94 ${sliderPercent}%, rgba(25,11,40,0.12) ${sliderPercent}%, rgba(25,11,40,0.12) 100%)`,
        }}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-blaze"
      />
    </div>
  );
});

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

  const metrics = useMemo(() => {
    const safeAov = Math.max(0, Number.isFinite(orderValue) ? orderValue : 0);
    const safeCogs = Math.max(0, Number.isFinite(productCost) ? productCost : 0);
    const safeShip = Math.max(0, Number.isFinite(shippingCost) ? shippingCost : 0);
    const safeRto = Math.max(0, Number.isFinite(rtoCost) ? rtoCost : 0);
    const safeAd = Math.max(0, Number.isFinite(adSpend) ? adSpend : 0);

    const netProfit = safeAov - safeCogs - safeShip - safeRto - safeAd;
    const isProfitable = netProfit >= 0;

    const contributionMargin = safeAov > 0 ? (netProfit / safeAov) * 100 : 0;
    const roasDisplay =
      safeAd > 0 && safeAov > 0 ? `${(safeAov / safeAd).toFixed(1)}×` : safeAov === 0 ? '0.0×' : '—';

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
      contributionMargin: Number.isFinite(contributionMargin)
        ? contributionMargin.toFixed(1)
        : '0.0',
      roasDisplay,
      segments,
    };
  }, [orderValue, productCost, shippingCost, rtoCost, adSpend, labels.chartSegments]);

  const handleReset = () => {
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
      className="relative py-12 sm:py-16 border-b border-ink/8 overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="motion-left">
            <div className="flex items-center gap-2.5">
              <span className="h-0.5 w-6 bg-blaze rounded-full" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
                {siteData.pnlCalculator.eyebrow}
              </span>
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-black tracking-tight text-ink max-w-2xl">
              {siteData.pnlCalculator.title}
            </h2>
          </div>
          <p className="motion-right max-w-md text-sm sm:text-base text-slate-warm leading-relaxed">
            {siteData.pnlCalculator.subtitle}
          </p>
        </div>

        <div className="zoom-stage-container pnl-grid mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* Left: Sliders + Inputs */}
          <div className="motion-left lg:col-span-6 editorial-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-6">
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

            <div className="mt-6 pt-4 border-t border-ink/8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-warm hover:text-ink transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{labels.resetLabel}</span>
              </button>
              <span className="font-mono text-[11px] font-medium text-slate-muted">
                ₹ INR / order
              </span>
            </div>
          </div>

          {/* Right: Live Breakdown Panel */}
          <div className="motion-right lg:col-span-6">
            <div
              className={`editorial-card h-full rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-500 ${
                metrics.isProfitable
                  ? 'border-emerald/35 shadow-emerald'
                  : 'border-crimson/40 shadow-crimson'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider transition-colors duration-300 ${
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

                {/* Headline Profit Readout */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-ink/8 bg-canvas p-5">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-warm">
                      {labels.netProfitTitle}
                    </p>
                    <p
                      className={`mt-1 font-display text-3xl sm:text-4xl font-black tracking-tight tabular-nums transition-colors duration-300 ${
                        metrics.isProfitable ? 'text-emerald' : 'text-crimson'
                      }`}
                    >
                      {metrics.netProfit < 0
                        ? `-₹${Math.abs(Math.round(metrics.netProfit))}`
                        : `₹${Math.round(metrics.netProfit)}`}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-slate-warm">
                      {labels.contributionMarginTitle}
                    </p>
                    <p
                      className={`mt-1 font-display text-2xl sm:text-3xl font-black tracking-tight tabular-nums transition-colors duration-300 ${
                        metrics.isProfitable ? 'text-ink' : 'text-crimson'
                      }`}
                    >
                      {metrics.contributionMargin}%
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-slate-warm">
                      {labels.roasTitle}
                    </p>
                    <p className="mt-1 font-display text-2xl sm:text-3xl font-black tracking-tight text-blaze tabular-nums">
                      {metrics.roasDisplay}
                    </p>
                  </div>
                </div>

                {/* Stacked Horizontal Rupee Share Bar Chart */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="font-bold text-ink">
                      {labels.breakdownHeading}
                    </span>
                    <span className="font-mono font-bold text-slate-warm tabular-nums">
                      ₹{Math.round(orderValue)}
                    </span>
                  </div>

                  <div className="flex h-5 w-full overflow-hidden rounded-full border border-ink/10 bg-canvas">
                    {metrics.segments
                      .filter((seg) => seg.pct > 0)
                      .map((seg) => (
                        <div
                          key={seg.key}
                          style={{ width: `${seg.pct}%` }}
                          title={`${seg.label}: ₹${Math.round(seg.amount)}`}
                          className={`${seg.colorClass} h-full transition-all duration-300 ease-out border-r border-white/60 last:border-r-0`}
                        />
                      ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {metrics.segments.map((seg) => (
                      <div
                        key={seg.key}
                        className="flex items-center justify-between rounded-xl border border-ink/8 bg-canvas/65 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`h-2 w-2 shrink-0 rounded-full ${seg.dotClass}`} />
                          <span className="text-[11px] font-medium text-slate-warm truncate">
                            {seg.label}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-ink tabular-nums ml-2">
                          ₹{Math.round(seg.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t border-ink/8 pt-5">
                <p className="rounded-xl bg-canvas px-3.5 py-2 text-[11px] font-medium text-slate-warm">
                  {labels.disclaimer}
                </p>

                <button
                  type="button"
                  onClick={onBuildReport}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-blaze px-6 py-3.5 text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover transition-colors"
                >
                  <span>{labels.ctaLabel.replace(' →', '')}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
