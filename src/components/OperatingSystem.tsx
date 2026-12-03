import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Clapperboard,
  Layers,
  Search,
  TrendingUp,
} from 'lucide-react';
import { siteData, WeeklyReportTab } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useDirectionalSplit,
  useSlidingPillIndicator,
} from '../hooks/useScrollReveal';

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

export const OperatingSystem: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reportStageRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hasInteractedRef = useRef(false);

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeTabId, setActiveTabId] = useState<WeeklyReportTab['id']>('diagnose');
  const reducedMotion = usePrefersReducedMotion();

  const report = siteData.operatingMethodology.weeklyReport;
  const activeTab = report.tabs.find((t) => t.id === activeTabId) ?? report.tabs[0];

  useDirectionalSplit(sectionRef, reducedMotion, 18);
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
          <div className="motion-left">
            <div className="flex items-center gap-2.5">
              <span className="h-0.5 w-6 bg-blaze rounded-full" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
                {siteData.operatingMethodology.eyebrow}
              </span>
            </div>
            <h2 className="mt-2.5 font-sans text-3xl sm:text-4xl lg:text-[2.6rem] font-black tracking-[-0.03em] text-ink max-w-2xl leading-[1.08]">
              {siteData.operatingMethodology.title}
            </h2>
          </div>

          <p className="motion-right max-w-md text-xs sm:text-sm text-slate-warm leading-relaxed">
            {siteData.operatingMethodology.subtitle}
          </p>
        </div>

        {/* 2-COLUMN SHOWCASE: Left 3D Spiral-Ribbon Pencil | Right Weekly Numbers Ledger Table */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          {/* LEFT COLUMN (5 cols): Sculptural 3D Pencil Wrapped with Helical Service Ribbons */}
          <div className="lg:col-span-5 relative mx-auto w-full max-w-[460px] py-2 select-none">
            <div className="relative pl-[68px] sm:pl-[80px] pr-1">
              {/* Vertical 3D Faceted Pencil Spine Positioned on Left */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1 sm:left-2 top-0 bottom-0 w-14 sm:w-16 flex flex-col items-center"
              >
                {/* Clean White Eraser Cap */}
                <div className="h-7 w-11 sm:w-12 rounded-t-xl border border-ink/10 bg-gradient-to-r from-[#F3F4F6] via-white to-[#E5E7EB] shadow-inner" />

                {/* Brushed Metallic Silver Ferrule Bands */}
                <div className="w-11 sm:w-12 border-x border-ink/15 bg-gradient-to-r from-[#9CA3AF] via-[#F9FAFB] to-[#9CA3AF] py-1 space-y-1">
                  <div className="h-[2px] w-full bg-ink/20" />
                  <div className="h-[2px] w-full bg-ink/20" />
                  <div className="h-[2px] w-full bg-ink/20" />
                </div>

                {/* 3-Faceted Website Blaze Pink Vertical Pencil Body */}
                <div className="flex-1 w-11 sm:w-12 grid grid-cols-3 border-x border-[#A81652]/30 shadow-md overflow-hidden">
                  <div className="bg-[#C81E65]" />
                  <div className="bg-[#F0478D]" />
                  <div className="bg-[#B31757]" />
                </div>

                {/* Sharpened Birch Wood Cone + Graphite Tip SVG */}
                <svg viewBox="0 0 64 56" className="w-12 sm:w-14 h-12 shrink-0 drop-shadow-md">
                  <polygon points="8,0 56,0 32,54" fill="#E8C39E" />
                  <polygon points="8,0 32,0 32,54" fill="#DCAC80" />
                  <polygon points="24,36 40,36 32,54" fill="#190B28" />
                </svg>
              </div>

              {/* 4 Stacked Helical Ribbon Banners Wrapping Around the Pencil Shaft */}
              <div className="relative z-10 space-y-3.5 pt-8 pb-10">
                {RIBBON_META.map((item, idx) => {
                  const Icon = item.Icon;
                  const isActive = activeStepIdx === idx;
                  return (
                    <div key={item.stepId} className="relative">
                      {/* Angled Front Spiral Fold Wrapping Across the Left Pencil */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none hidden sm:flex items-center justify-center absolute -left-[74px] top-1/2 -translate-y-1/2 w-[78px] h-9 -rotate-[14deg] rounded-l-lg bg-gradient-to-r shadow-[0_8px_16px_-4px_rgba(25,11,40,0.3)] z-20 border-y border-white/20 ${
                          isActive
                            ? 'from-[#FF6B00] to-[#E62E7A]'
                            : 'from-[#B81D5B] to-[#E62E7A]'
                        }`}
                      >
                        <span className="font-mono text-[8.5px] font-bold tracking-wider text-white/95 truncate px-1.5">
                          {item.wrapLabel}
                        </span>
                      </div>

                      {/* Horizontal Main Banner Card Extending Cleanly to the Right */}
                      <button
                        type="button"
                        onClick={() => handleRibbonSelect(idx)}
                        className={`group relative w-full text-left flex items-center gap-3.5 rounded-r-2xl rounded-l-xl sm:rounded-l-none pl-3.5 pr-4 py-3.5 bg-gradient-to-r text-white transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${
                          isActive
                            ? 'from-blaze to-[#FF6B00] translate-x-1 shadow-[0_16px_34px_-12px_rgba(230,46,122,0.45)] ring-2 ring-blaze/35'
                            : 'from-[#D8246E] to-[#E62E7A] opacity-95 shadow-md hover:opacity-100 hover:translate-x-0.5'
                        }`}
                      >
                        {/* Circular White Icon Badge Matching Reference */}
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-sm transition-transform duration-200 group-hover:scale-105">
                          <Icon className="h-5 w-5 text-blaze" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-sans text-xs sm:text-[13px] font-black uppercase tracking-wide text-white truncate">
                              {item.title}
                            </h3>
                            <span className="font-mono text-[10px] font-bold text-white/65 shrink-0">
                              0{idx + 1}
                            </span>
                          </div>
                          <p className="mt-0.5 font-sans text-[11px] leading-snug text-white/85 line-clamp-2">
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
          <div className="lg:col-span-7 rounded-[28px] border border-ink/10 bg-white p-5 sm:p-7 shadow-editorial-lg">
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
                className="relative inline-flex max-w-full flex-nowrap overflow-x-auto no-scrollbar items-center rounded-full border border-ink/10 bg-[#FAF8FC] p-1"
              >
                <span
                  ref={pillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00] shadow-sm opacity-0"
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
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activeTab.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-ink/8 bg-white p-3.5 shadow-[0_4px_14px_-8px_rgba(25,11,40,0.08)]"
                  >
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-muted truncate">
                      {kpi.label}
                    </p>
                    <p className="mt-1 font-sans text-lg sm:text-xl font-black text-ink tabular-nums">
                      {kpi.value}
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

              {/* Transparent Creative Numbers Table */}
              <div className="mt-5 overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                <table className="w-full min-w-[440px] text-left">
                  <thead>
                    <tr className="border-b border-ink/8 bg-[#FAF8FC] font-mono text-[10px] font-bold uppercase tracking-wider text-slate-muted">
                      {report.ledgerHeaders.map((header) => (
                        <th key={header} className="px-4 py-3">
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
                        <td className="px-4 py-3 font-mono text-slate-warm tabular-nums">
                          {row.hookRate}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-ink tabular-nums">
                          {row.cpa}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-ink tabular-nums">
                          {row.marginImpact}
                        </td>
                        <td className="px-4 py-3">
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
    </section>
  );
};
