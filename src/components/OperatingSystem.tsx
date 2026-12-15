import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Clapperboard,
  Layers,
  Search,
  TrendingUp,
} from 'lucide-react';
import { siteData, WeeklyReportTab } from '../data/siteData';
import { useOnScreen } from '../hooks/useOnScreen';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useAnimatedMetricRef,
  useContainerZoomReveal,
  useDirectionalSplit,
  useSlidingPillIndicator,
} from '../hooks/useScrollReveal';
import { cssVars, MaskText, Reveal } from './Reveal';

const AnimatedLedgerMetric: React.FC<{
  value: string;
  reducedMotion: boolean;
}> = ({ value, reducedMotion }) => {
  const ref = useAnimatedMetricRef<HTMLSpanElement>(value, reducedMotion, 480);
  return <span ref={ref}>{value}</span>;
};

const RIBBON_META: Array<{
  stepId: string;
  phase: WeeklyReportTab['id'];
  wrapLabel: string;
  title: string;
  desc: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  {
    stepId: 'research',
    phase: 'diagnose',
    wrapLabel: 'Audit & Angles',
    title: 'PRE-CREATIVE RESEARCH',
    desc: 'Competitor ad teardown, customer objections & angle mapping.',
    Icon: Search,
  },
  {
    stepId: 'hook-testing',
    phase: 'refine',
    wrapLabel: '3s Thumbstop Lab',
    title: 'HOOK & STUDIO FILMS',
    desc: 'Founder scripts, UGC & macro reels tested before scaling budget.',
    Icon: Clapperboard,
  },
  {
    stepId: 'ad-scaling',
    phase: 'scale',
    wrapLabel: 'Advantage+ & CBO',
    title: 'META MEDIA BUYING',
    desc: 'Horizontal & vertical budget scaling tied strictly to CM2 profit.',
    Icon: TrendingUp,
  },
  {
    stepId: 'd2c-ops',
    phase: 'scale',
    wrapLabel: 'COD & AOV Lift',
    title: 'INVENTORY & D2C OPS',
    desc: 'Hero SKU stock forecasting, WhatsApp RTO cuts & AOV bundles.',
    Icon: Layers,
  },
];

/** Time on each stage during the one automatic walk-through. */
const STAGE_MS = 3500;

export const OperatingSystem: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reportStageRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hasInteractedRef = useRef(false);
  const stepsRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const { onScreen: stepsOnScreen, entered: stepsEntered } = useOnScreen(stepsRef, 0.4);
  const [touring, setTouring] = useState(true);

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeTabId, setActiveTabId] = useState<WeeklyReportTab['id']>('diagnose');
  const reducedMotion = usePrefersReducedMotion();

  const report = siteData.operatingMethodology.weeklyReport;
  const activeTab = report.tabs.find((t) => t.id === activeTabId) ?? report.tabs[0];

  useDirectionalSplit(sectionRef, reducedMotion, 18);
  useContainerZoomReveal(sectionRef, reducedMotion);
  useSlidingPillIndicator(tablistRef, pillRef, activeTabId, reducedMotion);

  useLayoutEffect(() => {
    if (reducedMotion || !hasInteractedRef.current || !reportStageRef.current) return;
    reportStageRef.current.animate(
      [
        { opacity: 0.72, transform: 'translate3d(0, 4px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 180, easing: 'ease-out' }
    );
  }, [activeTabId, reducedMotion]);

  // Progress light and gold line sit level with the middle of the active card
  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const place = () => {
      const item = stack.querySelector<HTMLElement>('.os-item.is-active');
      if (item) stack.style.setProperty('--y', `${item.offsetTop + item.offsetHeight / 2}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(stack);
    return () => ro.disconnect();
  }, [activeStepIdx]);

  // Walks through the four stages once; any touch, hover or focus hands control to the visitor
  useEffect(() => {
    if (!touring || reducedMotion || !stepsOnScreen) return;
    if (activeStepIdx >= RIBBON_META.length - 1) return;
    const timer = window.setTimeout(() => {
      hasInteractedRef.current = true;
      setActiveStepIdx(activeStepIdx + 1);
      setActiveTabId(RIBBON_META[activeStepIdx + 1].phase);
    }, STAGE_MS);
    return () => window.clearTimeout(timer);
  }, [touring, reducedMotion, stepsOnScreen, activeStepIdx]);

  const stopTour = () => setTouring(false);

  const handleRibbonSelect = (idx: number) => {
    hasInteractedRef.current = true;
    setActiveStepIdx(idx);
    setActiveTabId(RIBBON_META[idx].phase);
  };

  const handleReportTabSelect = (tabId: WeeklyReportTab['id']) => {
    hasInteractedRef.current = true;
    setActiveTabId(tabId);
    const matchingIdx = RIBBON_META.findIndex((r) => r.phase === tabId);
    if (matchingIdx >= 0) setActiveStepIdx(matchingIdx);
  };

  const decisionBadgeStyle = (decision: 'SCALE' | 'ITERATE' | 'KILL') => {
    if (decision === 'SCALE') return 'bg-emerald-soft text-emerald';
    if (decision === 'ITERATE') return 'bg-blaze-soft text-blaze';
    return 'bg-crimson-soft text-crimson';
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative py-14 sm:py-18 border-b border-ink/8 bg-[#FAF8FC] font-sans overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean Editorial Section Header */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <Reveal ratio={0.6}>
            <div className="flex items-center gap-2.5">
              <span className="fx-rule h-0.5 w-6 bg-blaze rounded-full" />
              <span className="fx-up font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
                {siteData.operatingMethodology.eyebrow}
              </span>
            </div>
            <h2 className="mt-2.5 font-sans text-3xl sm:text-4xl lg:text-[2.6rem] font-black tracking-[-0.03em] text-ink max-w-2xl leading-[1.08]">
              <MaskText text={siteData.operatingMethodology.title} />
            </h2>
          </Reveal>

          <p className="motion-right max-w-md text-xs sm:text-sm text-slate-warm leading-relaxed">
            {siteData.operatingMethodology.subtitle}
          </p>
        </div>

        {/* 2-COLUMN SHOWCASE: Left pencil timeline | Right Weekly Numbers Ledger Table */}
        <div
          onPointerDown={stopTour}
          onPointerOver={(e) => {
            if (e.pointerType === 'mouse') stopTour();
          }}
          onFocus={stopTour}
          className="fx-scope mt-8 sm:mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-center"
        >
          {/* LEFT COLUMN (5 cols): pencil extends from its ferrule, gold line runs down it, cards follow */}
          <div
            ref={stepsRef}
            className={`fx os lg:col-span-5 relative mx-auto w-full max-w-[460px] select-none ${
              stepsEntered ? 'is-in' : ''
            }`}
          >
            <div className="relative pl-[60px] sm:pl-[80px]">
              <div
                aria-hidden="true"
                className="os-pencil pointer-events-none absolute left-0.5 sm:left-2 top-0 bottom-0 w-12 sm:w-16 flex flex-col items-center"
              >
                <div className="os-cap relative z-10 flex flex-col items-center">
                  {/* Eraser */}
                  <div className="h-6 sm:h-7 w-9 sm:w-12 rounded-t-xl border border-ink/10 bg-gradient-to-r from-[#F3F4F6] via-white to-[#E5E7EB] shadow-inner" />
                  {/* Ferrule */}
                  <div className="w-9 sm:w-12 border-x border-ink/15 bg-gradient-to-r from-[#9CA3AF] via-[#F9FAFB] to-[#9CA3AF] py-1 space-y-1">
                    <div className="h-[2px] w-full bg-ink/20" />
                    <div className="h-[2px] w-full bg-ink/20" />
                    <div className="h-[2px] w-full bg-ink/20" />
                  </div>
                </div>

                <div className="relative w-full flex-1 overflow-hidden">
                  <div className="os-lead absolute inset-0 flex flex-col items-center">
                    <div className="flex-1 w-9 sm:w-12 grid grid-cols-3 border-x border-[#072B7A]/30 overflow-hidden">
                      <div className="bg-[#0A43B8]" />
                      <div className="bg-[#0077ED]" />
                      <div className="bg-[#073393]" />
                    </div>
                    {/* Wood cone + graphite tip */}
                    <svg viewBox="8 0 48 54" preserveAspectRatio="none" className="w-9 sm:w-12 h-10 sm:h-12 shrink-0">
                      <polygon points="8,0 56,0 32,54" fill="#E8C39E" />
                      <polygon points="8,0 32,0 32,54" fill="#DCAC80" />
                      <polygon points="24,36 40,36 32,54" fill="#190B28" />
                    </svg>
                  </div>
                </div>
              </div>

              <div
                ref={stackRef}
                data-keep-clear
                className="relative z-10 space-y-3 sm:space-y-3.5 pt-10 sm:pt-12 pb-10 sm:pb-12"
              >
                <span aria-hidden="true" className="os-line !mt-0" />
                <span aria-hidden="true" className="os-glow !mt-0" />
                {RIBBON_META.map((item, idx) => {
                  const Icon = item.Icon;
                  const isActive = activeStepIdx === idx;
                  return (
                    <div
                      key={item.stepId}
                      style={cssVars({ '--d': `${180 + idx * 190}ms` })}
                      className={`os-item fx-card relative ${idx === 0 ? '!mt-0' : ''} ${
                        isActive ? 'is-active' : ''
                      } ${idx <= activeStepIdx ? 'is-reached' : ''}`}
                    >
                      <span aria-hidden="true" className="os-node" />
                      <span aria-hidden="true" className="os-link" />
                      <button
                        type="button"
                        aria-current={isActive ? 'step' : undefined}
                        onClick={() => handleRibbonSelect(idx)}
                        className="os-card w-full text-left flex items-center gap-3 sm:gap-3.5 rounded-2xl px-3 sm:px-3.5 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2"
                      >
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                            isActive ? 'bg-white' : 'bg-blaze-soft'
                          }`}
                        >
                          <Icon className="fx-draw h-5 w-5 text-blaze" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`os-tag font-mono text-[10px] font-bold tracking-wide ${
                                isActive ? 'text-[#FDE68A]' : 'text-[#9E700B]'
                              }`}
                            >
                              {item.wrapLabel}
                            </span>
                            <span
                              className={`os-tag font-mono text-[10px] font-bold shrink-0 ${
                                isActive ? 'text-white/70' : 'text-slate-muted'
                              }`}
                            >
                              0{idx + 1}
                            </span>
                          </div>
                          <h3
                            className={`mt-0.5 font-sans text-[12.5px] sm:text-[13px] font-black uppercase tracking-wide ${
                              isActive ? 'text-white' : 'text-ink'
                            }`}
                          >
                            {item.title}
                          </h3>
                          <p
                            className={`mt-0.5 font-sans text-[11.5px] leading-snug ${
                              isActive ? 'text-white/85' : 'text-slate-warm'
                            }`}
                          >
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (7 cols): Crisp Weekly Sprint Ledger Numbers Table */}
          <div className="zoom-stage-container lg:col-span-7 rounded-[28px] border border-ink/10 bg-white p-4 sm:p-7 shadow-editorial-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blaze-soft border border-blaze/15 px-3 py-1 text-[10.5px] font-bold text-blaze">
                  <BarChart3 className="h-3.5 w-3.5" />
                  {report.badge}
                </span>
                <h3 className="mt-2 font-sans text-xl font-black tracking-tight text-ink">
                  {report.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-warm">{report.subtitle}</p>
              </div>

              <div
                ref={tablistRef}
                role="tablist"
                aria-label={report.title}
                className="relative grid w-full grid-cols-3 sm:inline-flex sm:w-auto items-center rounded-full border border-ink/10 bg-[#FAF8FC] p-1"
              >
                <span
                  ref={pillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] shadow-sm opacity-0"
                />
                {report.tabs.map((tab) => {
                  const active = tab.id === activeTab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      data-tab-active={active ? 'true' : 'false'}
                      aria-selected={active}
                      onClick={() => handleReportTabSelect(tab.id)}
                      className={`relative z-10 min-h-[38px] whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 ${
                        active ? 'text-white' : 'text-slate-warm hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div ref={reportStageRef}>
              <p className="mt-4 rounded-xl border border-ink/8 bg-[#FAF8FC] px-4 py-3 text-xs sm:text-[13px] font-semibold text-ink">
                {activeTab.summary}
              </p>

              {/* 4 Compact Numbers Tiles */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {activeTab.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-ink/8 bg-white p-3 sm:p-3.5 shadow-[0_4px_14px_-8px_rgba(25,11,40,0.08)]"
                  >
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-muted truncate">
                      {kpi.label}
                    </p>
                    <p className="mt-1 font-sans text-lg sm:text-xl font-black text-ink tabular-nums">
                      <AnimatedLedgerMetric value={kpi.value} reducedMotion={reducedMotion} />
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] font-bold ${
                        kpi.positive ? 'text-emerald' : 'text-blaze'
                      }`}
                    >
                      {kpi.delta}
                    </p>
                  </div>
                ))}
              </div>

              {/* Transparent Creative Numbers Ledger: Stacked Cards on Mobile, Table on Desktop */}
              <div className="mt-4 sm:mt-5">
                {/* Mobile Card List (Zero Horizontal Scroll) */}
                <div className="space-y-2.5 sm:hidden">
                  {activeTab.ledger.map((row) => (
                    <div
                      key={row.creative}
                      className="rounded-2xl border border-ink/10 bg-white p-3.5 shadow-[0_4px_14px_-8px_rgba(25,11,40,0.06)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="min-w-0 truncate font-mono text-xs font-bold text-ink">
                          {row.creative}
                        </p>
                        <span
                          className={`shrink-0 inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${decisionBadgeStyle(
                            row.decision
                          )}`}
                        >
                          {row.decision}
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl border border-ink/6 bg-[#FAF8FC] px-3 py-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-muted">
                            {report.ledgerHeaders[1]}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] font-bold text-slate-warm tabular-nums">
                            {row.hookRate}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-muted">
                            {report.ledgerHeaders[2]}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] font-bold text-ink tabular-nums">
                            {row.cpa}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-muted">
                            {report.ledgerHeaders[3]}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] font-bold text-ink tabular-nums whitespace-nowrap">
                            {row.marginImpact}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop / Tablet Table */}
                <div className="hidden sm:block overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-ink/8 bg-[#FAF8FC] font-mono text-[10px] font-bold uppercase tracking-wider text-slate-muted">
                        {report.ledgerHeaders.map((header) => (
                          <th key={header} className="px-4 py-3 whitespace-nowrap">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/8 text-xs">
                      {activeTab.ledger.map((row) => (
                        <tr key={row.creative} className="hover:bg-[#FAF8FC]/75">
                          <td className="px-4 py-3 font-mono font-bold text-ink">
                            {row.creative}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-warm tabular-nums whitespace-nowrap">
                            {row.hookRate}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-ink tabular-nums whitespace-nowrap">
                            {row.cpa}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-ink tabular-nums whitespace-nowrap">
                            {row.marginImpact}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${decisionBadgeStyle(
                                row.decision
                              )}`}
                            >
                              {row.decision}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
