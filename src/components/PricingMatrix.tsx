import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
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

const TIER_META: Record<
  string,
  { kicker: string; summary: string; cta: string }
> = {
  'brand-starter': {
    kicker: '01 · Launch Foundation',
    summary: 'Brand identity, Instagram setup & 15 launch reels.',
    cta: 'Start Brand Starter',
  },
  'meta-growth': {
    kicker: 'Most Popular · Scaling D2C',
    summary: 'Profit-tied Meta media buying, A/B testing & sprint ledgers.',
    cta: 'Scale with Meta Growth',
  },
  'studio-lite': {
    kicker: '02 · Creative Engine',
    summary: 'Monthly performance reels, static ads & Meta buying.',
    cta: 'Start Studio Lite',
  },
  'launch-bundle': {
    kicker: '3-Month Complete Sprint',
    summary: 'Brand Starter + Studio Lite + Meta Growth unified in one 90-day sprint.',
    cta: 'Book Launch Bundle',
  },
  'brand-growth-partner': {
    kicker: 'End-to-End D2C Partner',
    summary: 'Logistics, inventory, custom unit-economics dashboards & Meta scale.',
    cta: 'Apply as Growth Partner',
  },
};

function splitPrice(rawPrice: string): { prefix: string | null; amount: string } {
  if (rawPrice.startsWith('From ')) {
    return { prefix: 'Starting from', amount: rawPrice.slice(5) };
  }
  return { prefix: null, amount: rawPrice };
}

const PricingCard: React.FC<{
  tier: PricingTier;
  wide?: boolean;
  onSelect: (name: string) => void;
}> = ({ tier, wide = false, onSelect }) => {
  const isRecommended = tier.id === 'meta-growth';
  const meta = TIER_META[tier.id] ?? {
    kicker: tier.cadence,
    summary: tier.description,
    cta: tier.ctaLabel,
  };
  const { prefix, amount } = splitPrice(tier.price);

  return (
    <article
      className={`pricing-card-reveal relative flex flex-col rounded-[22px] sm:rounded-[26px] transition-all duration-300 hover:-translate-y-1 active:scale-[0.995] ${
        isRecommended
          ? 'order-first md:order-none mobile-glint-sweep border border-[#081B4B] bg-[#081B4B] text-white shadow-[0_24px_54px_-18px_rgba(8,27,75,0.48)]'
          : 'border border-ink/10 bg-white text-ink shadow-[0_14px_36px_-22px_rgba(8,27,75,0.14)] hover:border-blaze/35 hover:shadow-[0_20px_44px_-20px_rgba(1,30,124,0.18)]'
      }`}
    >
      {isRecommended && (
        <div className="flex items-center justify-center gap-1.5 rounded-t-[22px] sm:rounded-t-[26px] bg-gradient-to-r from-[#0A43B8] to-[#0066E6] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white">
          <Zap className="h-3.5 w-3.5 fill-current" />
          <span>{tier.badge ?? meta.kicker}</span>
        </div>
      )}

      <div
        className={`flex flex-1 flex-col p-5 sm:p-7 ${
          wide
            ? 'lg:grid lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-8'
            : ''
        }`}
      >
        {/* Header + Price + Summary */}
        <div className={wide ? 'flex flex-col justify-between h-full' : ''}>
          <div>
            {!isRecommended && (
              <span className="inline-flex items-center rounded-full border border-blaze/15 bg-[#F4F7FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-blaze">
                {meta.kicker}
              </span>
            )}

            <h3
              className={`${
                isRecommended ? '' : 'mt-3'
              } font-display text-xl sm:text-[22px] font-black tracking-tight ${
                isRecommended ? 'text-white' : 'text-ink'
              }`}
            >
              {tier.name}
            </h3>

            <p
              className={`mt-1.5 text-xs sm:text-[13px] leading-relaxed ${
                isRecommended ? 'text-white/75' : 'text-slate-warm'
              }`}
            >
              {meta.summary}
            </p>

            {/* Price Block */}
            <div className="mt-4">
              {prefix && (
                <p
                  className={`text-[10px] font-bold uppercase tracking-[0.1em] ${
                    isRecommended ? 'text-white/60' : 'text-slate-muted'
                  }`}
                >
                  {prefix}
                </p>
              )}
              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span
                  className={`font-display text-[2rem] sm:text-[2.35rem] font-black tracking-[-0.03em] tabular-nums leading-none whitespace-nowrap ${
                    isRecommended ? 'text-white' : 'text-ink'
                  }`}
                >
                  {amount}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isRecommended ? 'text-[#93C5FD]' : 'text-slate-muted'
                  }`}
                >
                  {tier.cadence}
                </span>
              </div>
            </div>

            {tier.highlightNote && (
              <p className="mt-3.5 rounded-xl border border-[#60A5FA]/25 bg-white/8 px-3 py-2 text-[11px] font-medium leading-snug text-white/90">
                {tier.highlightNote}
              </p>
            )}
          </div>

          {wide && (
            <button
              type="button"
              onClick={() => onSelect(tier.name)}
              className="mt-5 hidden lg:inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#081B4B] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.06em] text-white hover:bg-blaze transition-colors"
            >
              <span>{meta.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Scope Divider + Features + CTA */}
        <div
          className={`flex flex-1 flex-col ${
            wide
              ? 'mt-5 border-t border-ink/8 pt-5 lg:mt-0 lg:border-t-0 lg:border-l lg:border-ink/8 lg:pl-8 lg:pt-0'
              : `mt-5 border-t pt-5 ${
                  isRecommended ? 'border-white/15' : 'border-ink/8'
                }`
          }`}
        >
          <p
            className={`text-[10px] font-bold uppercase tracking-[0.12em] ${
              isRecommended ? 'text-[#93C5FD]' : 'text-slate-muted'
            }`}
          >
            What&apos;s Included
          </p>

          <ul className="mt-3 flex-1 space-y-2.5">
            {tier.features.map((feat) => (
              <li
                key={feat}
                className={`flex items-start gap-2.5 text-[12.5px] sm:text-[13px] leading-snug ${
                  isRecommended ? 'text-white/90' : 'text-ink/85'
                }`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isRecommended ? 'text-[#34D399]' : 'text-blaze'
                  }`}
                />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onSelect(tier.name)}
            className={`mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-[0.06em] transition-all ${
              wide ? 'lg:hidden' : ''
            } ${
              isRecommended
                ? 'bg-gradient-to-r from-[#0A43B8] to-[#0066E6] text-white shadow-blaze hover:opacity-95'
                : 'bg-[#F1F4FA] text-[#081B4B] hover:bg-[#081B4B] hover:text-white'
            }`}
          >
            <span>{meta.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

export const PricingMatrix: React.FC<PricingMatrixProps> = ({
  onSelectPackage,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');

  const sectionRef = useRef<HTMLElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 20);
  useSlidingPillIndicator(tablistRef, pillRef, activeFilter, reducedMotion);
  useScrollReveal(
    sectionRef,
    reducedMotion,
    {
      selector: '.pricing-card-reveal',
      triggerSelector: '.pricing-grid',
      y: 22,
      scale: 0.97,
      stagger: 0.07,
      duration: 0.42,
    },
    [activeFilter]
  );

  const plans = siteData.pricing.items;
  const starterPlan = plans.find((p) => p.id === 'brand-starter')!;
  const metaGrowthPlan = plans.find((p) => p.id === 'meta-growth')!;
  const studioPlan = plans.find((p) => p.id === 'studio-lite')!;
  const launchBundlePlan = plans.find((p) => p.id === 'launch-bundle')!;
  const partnerPlan = plans.find((p) => p.id === 'brand-growth-partner')!;

  const corePlans: PricingTier[] = [starterPlan, metaGrowthPlan, studioPlan];
  const scaleBundles: PricingTier[] = [launchBundlePlan, partnerPlan];
  const filteredPlans: PricingTier[] =
    activeFilter === 'launch-creative'
      ? [starterPlan, studioPlan, launchBundlePlan]
      : [metaGrowthPlan, partnerPlan];

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="relative py-12 sm:py-18 border-b border-ink/8 bg-[#FAFAFC] font-sans overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blaze-soft border border-blaze/15 px-3.5 py-1 text-[11px] font-bold text-blaze">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Transparent Pricing</span>
          </div>

          <h2 className="mt-3.5 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-black tracking-[-0.025em] text-ink leading-[1.1] [text-wrap:balance]">
            {siteData.pricing.title}
          </h2>

          <p className="mx-auto mt-2.5 max-w-xl text-xs sm:text-[15px] text-slate-warm leading-relaxed [text-wrap:balance]">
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
                className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-[#081B4B] shadow-sm opacity-0"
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
                    className={`relative z-10 min-h-[38px] whitespace-nowrap shrink-0 rounded-full px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-slate-warm hover:text-ink'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pricing Bento Grid: 3 Core Plans + 2 Full-Scope Packages (All Visible, Zero Hidden Carousel) */}
        <div className="pricing-grid mt-8 sm:mt-11 space-y-5">
          {activeFilter === 'all' ? (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3 items-stretch">
                {corePlans.map((tier) => (
                  <PricingCard
                    key={tier.id}
                    tier={tier}
                    onSelect={onSelectPackage}
                  />
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
                {scaleBundles.map((tier) => (
                  <PricingCard
                    key={tier.id}
                    tier={tier}
                    wide
                    onSelect={onSelectPackage}
                  />
                ))}
              </div>
            </>
          ) : (
            <div
              className={`grid grid-cols-1 gap-5 items-stretch ${
                filteredPlans.length === 2
                  ? 'md:grid-cols-2 max-w-4xl mx-auto'
                  : 'md:grid-cols-3'
              }`}
            >
              {filteredPlans.map((tier) => (
                <PricingCard
                  key={tier.id}
                  tier={tier}
                  onSelect={onSelectPackage}
                />
              ))}
            </div>
          )}
        </div>

        {/* Commercial Terms Strip */}
        <p className="mt-7 text-center text-xs text-slate-muted">
          {siteData.pricing.commercialTermsBar}
        </p>
      </div>
    </section>
  );
};
