import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useSlidingPillIndicator } from '../hooks/useScrollReveal';

function buildSmoothAreaPaths(values: readonly number[], width = 200, height = 56) {
  const pts = values.map((val, idx) => ({
    x: (idx / (values.length - 1)) * width,
    y: height - ((val - 15) / 90) * (height - 14) - 6,
  }));

  if (pts.length === 0) return { line: '', area: '', last: { x: 0, y: 0 } };

  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { line, area, last: pts[pts.length - 1] };
}

export const LiveGrowthCommandCard: React.FC = React.memo(() => {
  const stages = siteData.telemetryCard.stages;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const metricRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useSlidingPillIndicator(tablistRef, pillRef, activeIndex, reducedMotion);

  const activeStage = stages[activeIndex];
  const isOrangeAccent = activeStage.accent === 'emerald';

  useEffect(() => {
    if (isPaused || reducedMotion) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stages.length);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [isPaused, reducedMotion, stages.length]);

  useEffect(() => {
    if (reducedMotion || !metricRef.current) return;
    metricRef.current.animate(
      [
        { opacity: 0.65 },
        { opacity: 1 },
      ],
      { duration: 180, easing: 'ease-out' }
    );
  }, [activeIndex, reducedMotion]);

  const chart = useMemo(
    () => buildSmoothAreaPaths(activeStage.sparkline),
    [activeStage.sparkline]
  );

  // Use brand Blaze Pink (#E62E7A) and Meta Story Orange (#FF6B00) — no black/green
  const strokeColor = isOrangeAccent ? '#FF6B00' : '#E62E7A';

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="editorial-card rounded-3xl p-4 sm:p-5 bg-white shadow-editorial-lg border border-blaze/15"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-ink/8">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blaze" />
          <span className="text-[11px] font-black uppercase tracking-[0.12em] text-ink">
            {siteData.telemetryCard.headerBadge}
          </span>
        </div>
        <span className="rounded-full bg-blaze-soft border border-blaze/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-blaze">
          {siteData.telemetryCard.accountTag}
        </span>
      </div>

      {/* Symmetric 4-Tab Light Segmented Stepper with Sliding Active Pill */}
      <div
        ref={tablistRef}
        className="relative mt-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-canvas-soft p-1.5 border border-ink/5"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-xl bg-white shadow-sm ring-1 ring-blaze/25 opacity-0"
        />
        {stages.map((stage, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={stage.id}
              type="button"
              data-tab-active={active ? 'true' : 'false'}
              onClick={() => setActiveIndex(idx)}
              aria-pressed={active}
              className={`relative z-10 min-h-[38px] rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors text-center whitespace-nowrap ${
                active
                  ? 'text-ink'
                  : 'text-slate-warm hover:text-ink'
              }`}
            >
              <span className={active ? 'text-blaze mr-1 font-black' : 'opacity-55 mr-1'}>
                {stage.stepNumber}
              </span>
              {stage.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Luminous Soft Blush & Lavender Editorial Stage — Fixed Height Across All 4 Tabs */}
      <div
        ref={metricRef}
        className="mt-3 min-h-[244px] sm:min-h-[248px] flex flex-col justify-between rounded-2xl border border-blaze/12 bg-gradient-to-br from-[#FFF5F9] via-[#FAF7FD] to-[#FFF6EE] p-4 sm:p-5 text-ink relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full blur-3xl opacity-25 ${
            isOrangeAccent ? 'bg-[#FF6B00]' : 'bg-blaze'
          }`}
        />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-h-[24px]">
              <span
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-bold bg-white shadow-sm ${
                  isOrangeAccent
                    ? 'border-[#FF6B00]/25 text-[#D95700]'
                    : 'border-blaze/20 text-blaze'
                }`}
              >
                {activeStage.label}
              </span>
              <span className="hidden sm:inline text-[11px] text-slate-warm truncate">
                {activeStage.statusText}
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-2 flex-nowrap min-h-[38px]">
              <span className="font-display text-[1.6rem] sm:text-[1.95rem] font-black tracking-tight text-ink tabular-nums whitespace-nowrap leading-none">
                {activeStage.metricValue}
              </span>
              <span
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm ${
                  isOrangeAccent ? 'bg-[#FF6B00]' : 'bg-blaze'
                }`}
              >
                <TrendingUp className="h-3 w-3 shrink-0" />
                {activeStage.metricDelta}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-medium text-slate-warm truncate">
              {activeStage.metricLabel}
            </p>
          </div>

          {/* Smooth Bezier Area Curve Chart */}
          <svg
            viewBox="0 0 200 56"
            className="h-14 w-28 sm:w-32 shrink-0 overflow-visible hidden sm:block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`grad-${activeStage.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.26" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="52"
              x2="200"
              y2="52"
              stroke="rgba(25, 11, 40, 0.1)"
              strokeDasharray="3 3"
            />
            <path d={chart.area} fill={`url(#grad-${activeStage.id})`} />
            <path
              d={chart.line}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx={chart.last.x} cy={chart.last.y} r="4" fill={strokeColor} />
            <circle
              cx={chart.last.x}
              cy={chart.last.y}
              r="8"
              fill={strokeColor}
              fillOpacity="0.2"
            />
          </svg>
        </div>

        <p className="relative z-10 mt-2.5 min-h-[2.4rem] line-clamp-2 text-xs leading-relaxed text-ink/80">
          {activeStage.signalNote}
        </p>

        {/* 3-Column Crisp White Stat Tiles */}
        <div className="relative z-10 mt-3 grid grid-cols-3 gap-2">
          {activeStage.subMetrics.map((sub) => (
            <div
              key={sub.label}
              className="rounded-xl border border-ink/8 bg-white px-2.5 py-2 shadow-sm"
            >
              <p className="text-[10px] font-medium text-slate-warm truncate">
                {sub.label}
              </p>
              <p className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-ink tabular-nums whitespace-nowrap">
                {sub.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Status */}
      <div className="mt-3 flex items-center justify-between px-1 text-[11px] text-slate-warm">
        <span className="font-medium">{siteData.telemetryCard.footerStatusValue}</span>
        <span className="inline-flex items-center gap-1 font-bold text-blaze">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {siteData.telemetryCard.footerUptime}
        </span>
      </div>
    </div>
  );
});
