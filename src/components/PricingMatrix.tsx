import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { PricingTier, siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useDirectionalSplit,
  useScrollReveal,
  useSlidingPillIndicator,
} from '../hooks/useScrollReveal';

interface PricingMatrixProps {
  onSelectPackage: (packageName: string) => void;
}

type FilterId = (typeof siteData.pricing.filters)[number]['id'];

export const PricingMatrix: React.FC<PricingMatrixProps> = ({
  onSelectPackage,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 20);
  useSlidingPillIndicator(tablistRef, pillRef, activeFilter, reducedMotion);
  useScrollReveal(
    sectionRef,
    reducedMotion,
    {
      selector: '.pricing-card-reveal',
      triggerSelector: '.pricing-rail',
      y: 26,
      scale: 0.96,
      stagger: 0.08,
      duration: 0.46,
    },
    [activeFilter]
  );

  const plans = siteData.pricing.items;
  const starterPlan = plans.find((p) => p.id === 'brand-starter')!;
  const metaGrowthPlan = plans.find((p) => p.id === 'meta-growth')!;
  const studioPlan = plans.find((p) => p.id === 'studio-lite')!;
  const launchBundlePlan = plans.find((p) => p.id === 'launch-bundle')!;
  const partnerPlan = plans.find((p) => p.id === 'brand-growth-partner')!;

  // Ordered so the initial 3 visible slots match: Light Starter — Elevated Center Meta Growth — Light Studio Lite, followed by scrollable 2 plans
  const orderedAllPlans: PricingTier[] = [
    starterPlan,
    metaGrowthPlan,
    studioPlan,
    launchBundlePlan,
    partnerPlan,
  ];

  const visiblePlans =
    activeFilter === 'all'
      ? orderedAllPlans
      : orderedAllPlans.filter((item) => item.category === activeFilter);

  const updateScrollState = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setCanScrollLeft(rail.scrollLeft > 8);
    setCanScrollRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (rail) rail.scrollLeft = 0;
    const raf = requestAnimationFrame(updateScrollState);
    window.addEventListener('resize', updateScrollState);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [activeFilter, updateScrollState]);

  const scrollRail = useCallback(
    (direction: -1 | 1) => {
      const rail = railRef.current;
      if (!rail) return;
      const step = Math.max(rail.clientWidth * 0.36, 300);
      rail.scrollBy({
        left: direction * step,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion]
  );

  const isScrollableCarousel = visiblePlans.length > 3;

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="relative py-14 sm:py-18 border-b border-ink/8 bg-[#FAF8FC] font-sans overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Reference-Style Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blaze-soft border border-blaze/20 px-3.5 py-1 text-[11px] font-bold text-blaze">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Transparent Pricing</span>
          </div>

          <h2 className="mt-3.5 font-sans text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-[-0.025em] text-ink leading-[1.12] [text-wrap:balance]">
            {siteData.pricing.title}
          </h2>

          <p className="mx-auto mt-2.5 max-w-xl font-sans text-sm sm:text-[15px] font-normal text-slate-warm leading-relaxed [text-wrap:balance]">
            {siteData.pricing.subtitle}
          </p>

          {/* Centered Filter Pill Switcher */}
          <div className="mt-6 flex justify-center">
            <div
              ref={tablistRef}
              role="tablist"
              aria-label={siteData.pricing.eyebrow}
              className="relative inline-flex max-w-full flex-nowrap overflow-x-auto no-scrollbar items-center gap-1 rounded-full border border-ink/10 bg-white p-1.5 shadow-sm"
            >
              <span
                ref={pillRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] shadow-sm opacity-0"
              />
              {siteData.pricing.filters.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    role="tab"
                    type="button"
                    data-tab-active={isActive ? 'true' : 'false'}
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`relative z-10 min-h-[38px] whitespace-nowrap shrink-0 rounded-full px-3 sm:px-4 py-1.5 font-sans text-[11px] sm:text-xs font-semibold transition-colors duration-200 ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-warm hover:text-ink'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full-Width Vertical Stack on Mobile (Zero Cropping) | 3-Visible SaaS Carousel on Tablet & Desktop */}
        <div className="relative mt-7 sm:mt-11">
          <div
            ref={railRef}
            onScroll={updateScrollState}
            className={`pricing-rail flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-5 sm:overflow-x-auto sm:snap-x sm:snap-mandatory py-2 sm:py-3 sm:px-1 no-scrollbar scroll-smooth ${
              visiblePlans.length === 2 ? 'lg:justify-center' : ''
            }`}
          >
            {visiblePlans.map((tier) => {
              const isRecommended = tier.id === 'meta-growth';

              return (
                <article
                  key={tier.id}
                  className={`pricing-card-reveal relative w-full sm:shrink-0 sm:snap-center flex flex-col justify-between rounded-[22px] sm:rounded-[26px] bg-white transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99] ${
                    visiblePlans.length === 2
                      ? 'sm:w-[360px]'
                      : 'sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]'
                  } ${
                    isRecommended
                      ? 'order-first sm:order-none mobile-glint-sweep border-2 border-blaze/45 shadow-[0_20px_44px_-16px_rgba(1,30,124,0.22)] hover:shadow-[0_26px_56px_-14px_rgba(1,30,124,0.28)] lg:-mt-3 lg:mb-0'
                      : 'border border-ink/10 shadow-[0_12px_32px_-18px_rgba(25,11,40,0.1)] hover:border-blaze/35 hover:shadow-[0_20px_42px_-16px_rgba(1,30,124,0.16)]'
                  }`}
                >
                  {/* Top Highlight Banner for Center Recommended Plan */}
                  {isRecommended && (
                    <div className="flex items-center justify-center gap-1.5 rounded-t-[20px] sm:rounded-t-[24px] bg-blaze-soft border-b border-blaze/15 py-2 sm:py-2.5 text-[11px] font-bold text-blaze">
                      <Zap className="h-3.5 w-3.5 fill-blaze text-blaze" />
                      <span>Most Popular for Scaling D2C</span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5 sm:p-7">
                    {/* Plan Name */}
                    <h3 className="font-sans text-lg sm:text-[19px] font-bold tracking-tight text-ink">
                      {tier.name}
                    </h3>

                    {/* Hero Roboto Tabular Price + Inline Cadence */}
                    <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
                      <span className="font-sans text-[2rem] sm:text-[2.35rem] font-black tracking-[-0.035em] text-ink tabular-nums leading-none">
                        {tier.price}
                      </span>
                      <span className="font-sans text-xs font-medium text-slate-muted">
                        {tier.cadence}
                      </span>
                    </div>

                    {/* Concise Scope Copy */}
                    <p className="mt-3 min-h-[2.6rem] font-sans text-[13px] leading-relaxed text-slate-warm">
                      {tier.description}
                    </p>

                    {/* Full-Width CTA Pill (Directly Below Description per Reference) */}
                    <button
                      type="button"
                      onClick={() => onSelectPackage(tier.name)}
                      className={`mt-5 flex min-h-[44px] w-full items-center justify-center rounded-full px-5 py-2.5 font-sans text-xs font-bold transition-all ${
                        isRecommended
                          ? 'bg-gradient-to-r from-blaze to-[#0077ED] text-white shadow-blaze hover:opacity-95'
                          : 'bg-blaze-soft/85 text-blaze hover:bg-blaze hover:text-white'
                      }`}
                    >
                      {tier.ctaLabel}
                    </button>

                    {/* Margin Guardrail Highlight Note if present */}
                    {tier.highlightNote && (
                      <p className="mt-3.5 rounded-xl bg-blaze-soft/50 border border-blaze/15 px-3 py-2 text-[11px] font-medium leading-snug text-ink/85">
                        {tier.highlightNote}
                      </p>
                    )}

                    {/* Clean Scope Checklist */}
                    <ul className="mt-5 space-y-2.5 pt-1">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 font-sans text-[12.5px] sm:text-[13px] text-ink/80"
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isRecommended ? 'text-blaze' : 'text-blaze/70'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Horizontal Scroll Cue + Prev/Next Controls for Extra 2 Plans (Tablet & Desktop Only) */}
          {isScrollableCarousel && (
            <div className="mt-5 hidden sm:flex items-center justify-between gap-3 px-1">
              <p className="text-[11.5px] font-medium text-slate-muted">
                {canScrollRight
                  ? 'Showing 3 core plans · Scroll right for Launch Bundle & Full Partner →'
                  : 'Viewing all 5 transparent plans ✓'}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  disabled={!canScrollLeft}
                  aria-label="Scroll pricing plans left"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/12 bg-white text-ink shadow-sm transition-all hover:border-blaze hover:text-blaze disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  disabled={!canScrollRight}
                  aria-label="Scroll pricing plans right"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/12 bg-white text-ink shadow-sm transition-all hover:border-blaze hover:bg-blaze hover:text-white disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Commercial Terms Strip */}
        <p className="mt-6 text-center font-sans text-xs text-slate-muted">
          {siteData.pricing.commercialTermsBar}
        </p>
      </div>
    </section>
  );
};
