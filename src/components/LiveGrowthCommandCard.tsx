import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useAnimatedMetricRef,
  useSlidingPillIndicator,
} from '../hooks/useScrollReveal';

const AnimatedMetric: React.FC<{
  value: string;
  reducedMotion: boolean;
  duration: number;
  delayMs?: number;
}> = ({ value, reducedMotion, duration, delayMs = 0 }) => {
  const ref = useAnimatedMetricRef<HTMLSpanElement>(value, reducedMotion, duration, delayMs);
  return <span ref={ref}>{value}</span>;
};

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
  const [isOnScreen, setIsOnScreen] = useState(true);
  const cardRootRef = useRef<HTMLDivElement>(null);
  const metricRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const initialMountRef = useRef(true);
  const reducedMotion = usePrefersReducedMotion();

  useSlidingPillIndicator(tablistRef, pillRef, activeIndex, reducedMotion);

  useEffect(() => {
    const t = window.setTimeout(() => {
      initialMountRef.current = false;
    }, 1100);
    return () => window.clearTimeout(t);
  }, []);

  const numDelay = initialMountRef.current ? 320 : 0;
  const numDur = initialMountRef.current ? 920 : 560;
  const activeStage = stages[activeIndex];
  const isElectricBlueAccent = activeStage.accent === 'emerald';

  useEffect(() => {
    const el = cardRootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsOnScreen(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || reducedMotion || !isOnScreen) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stages.length);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [isPaused, reducedMotion, isOnScreen, stages.length]);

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

  // Use brand Cobalt Blue (#0A43B8) for stages 1-2 and Electric Logo Blue (#0077ED) for stages 3-4
  const strokeColor = isElectricBlueAccent ? '#0077ED' : '#0A43B8';

  return (
    <div
      ref={cardRootRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="editorial-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 bg-white shadow-editorial-lg border border-blaze/15"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-ink/8">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-blaze" />
          <span className="text-[10.5px] sm:text-[11px] font-black uppercase tracking-[0.12em] text-ink">
            {siteData.telemetryCard.headerBadge}
          </span>
        </div>
        <span className="rounded-full bg-blaze-soft border border-blaze/20 px-2.5 py-0.5 text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider text-blaze">
          {siteData.telemetryCard.accountTag}
        </span>
      </div>

      {/* Single-Row 4-Tab Segmented Stepper on Mobile & Desktop with 1D Sliding Active Pill */}
      <div
        ref={tablistRef}
        className="relative mt-2.5 sm:mt-3 grid grid-cols-4 gap-1 sm:gap-1.5 rounded-xl sm:rounded-2xl bg-canvas-soft p-1 sm:p-1.5 border border-ink/5"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-lg sm:rounded-xl bg-white shadow-sm ring-1 ring-blaze/25 opacity-0"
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
              className={`relative z-10 min-h-[40px] sm:min-h-[38px] rounded-lg sm:rounded-xl px-1 sm:px-2 py-1 sm:py-1.5 text-[9.5px] sm:text-[11px] font-bold transition-colors text-center flex flex-col sm:flex-row items-center justify-center sm:gap-1 leading-tight ${
                active
                  ? 'text-ink'
                  : 'text-slate-warm hover:text-ink'
              }`}
            >
              <span
                className={`font-mono text-[8.5px] sm:text-[11px] ${
                  active ? 'text-blaze font-black' : 'opacity-55'
                }`}
              >
                {stage.stepNumber}
              </span>
              <span className="truncate max-w-full">{stage.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Luminous Editorial Stage — Swipeable on Mobile */}
      <div
        ref={metricRef}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
          setIsPaused(true);
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          if (startX == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;
          if (Math.abs(dx) > 36) {
            setActiveIndex((prev) =>
              dx < 0 ? (prev + 1) % stages.length : (prev - 1 + stages.length) % stages.length
            );
          }
        }}
        className="mobile-glint-sweep mt-2.5 sm:mt-3 sm:min-h-[248px] flex flex-col justify-between gap-2.5 sm:gap-0 rounded-xl sm:rounded-2xl border border-blaze/12 bg-gradient-to-br from-[#F2F5FC] via-[#F7FAFF] to-[#EDF7FF] p-3.5 sm:p-5 text-ink relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full blur-3xl opacity-25 ${
            isElectricBlueAccent ? 'bg-[#0077ED]' : 'bg-blaze'
          }`}
        />

        <div className="relative z-10 flex items-center sm:items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-h-[22px] sm:min-h-[24px]">
              <span
                className={`shrink-0 whitespace-nowrap rounded-full border px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10px] font-bold bg-white shadow-xs sm:shadow-sm ${
                  isElectricBlueAccent
                    ? 'border-[#0077ED]/25 text-[#0066CC]'
                    : 'border-blaze/20 text-blaze'
                }`}
              >
                {activeStage.label}
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-warm truncate">
                {activeStage.statusText}
              </span>
            </div>

            <div className="mt-2 sm:mt-2.5 flex items-center gap-2 flex-nowrap min-h-[34px] sm:min-h-[38px]">
              <span className="font-display text-[1.85rem] sm:text-[1.95rem] font-black tracking-tight text-ink tabular-nums whitespace-nowrap leading-none">
                <AnimatedMetric
                  value={activeStage.metricValue}
                  reducedMotion={reducedMotion}
                  duration={numDur}
                  delayMs={numDelay}
                />
              </span>
              <span
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-bold text-white shadow-sm ${
                  isElectricBlueAccent ? 'bg-gradient-to-r from-[#0A43B8] to-[#0077ED]' : 'bg-blaze'
                }`}
              >
                <TrendingUp className="h-3 w-3 shrink-0" />
                <AnimatedMetric
                  value={activeStage.metricDelta}
                  reducedMotion={reducedMotion}
                  duration={numDur - 60}
                  delayMs={numDelay}
                />
              </span>
            </div>
            <p className="mt-1 text-[11px] font-semibold sm:font-medium text-ink/70 sm:text-slate-warm truncate">
              {activeStage.metricLabel}
            </p>
          </div>

          {/* Smooth Bezier Area Curve Chart */}
          <svg
            viewBox="0 0 200 56"
            className="h-12 w-20 sm:h-14 sm:w-32 shrink-0 overflow-visible block self-end sm:self-start"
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

        <p className="relative z-10 sm:mt-2.5 sm:min-h-[2.4rem] line-clamp-2 border-t border-ink/6 pt-2 sm:border-0 sm:pt-0 text-[11.5px] sm:text-xs leading-relaxed text-ink/80">
          {activeStage.signalNote}
        </p>

        {/* Unified 3-Column KPI Dock on Mobile | Crisp White Stat Tiles on Desktop */}
        <div className="relative z-10 sm:mt-3 grid grid-cols-3 divide-x divide-ink/8 sm:divide-x-0 sm:gap-2 rounded-xl border border-ink/8 bg-white sm:rounded-none sm:border-0 sm:bg-transparent shadow-xs sm:shadow-none">
          {activeStage.subMetrics.map((sub, sIdx) => (
            <div
              key={sub.label}
              className="px-2 py-2 sm:rounded-xl sm:border sm:border-ink/8 sm:bg-white sm:px-2.5 sm:py-2 sm:shadow-sm"
            >
              <p className="text-[9.5px] sm:text-[10px] font-medium text-slate-warm truncate">
                {sub.label}
              </p>
              <p className="mt-0.5 font-mono text-[11.5px] sm:text-sm font-bold text-ink tabular-nums whitespace-nowrap">
                <AnimatedMetric
                  value={sub.value}
                  reducedMotion={reducedMotion}
                  duration={numDur + (sIdx === 0 ? -60 : sIdx === 2 ? 80 : 0)}
                  delayMs={numDelay}
                />
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Status */}
      <div className="mt-2.5 sm:mt-3 flex items-center justify-between px-0.5 sm:px-1 text-[10.5px] sm:text-[11px] text-slate-warm">
        <span className="font-medium">{siteData.telemetryCard.footerStatusValue}</span>
        <span className="inline-flex items-center gap-1 font-bold text-blaze">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {siteData.telemetryCard.footerUptime}
        </span>
      </div>
    </div>
  );
});
