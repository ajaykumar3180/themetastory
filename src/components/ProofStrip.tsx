import React, { useRef } from 'react';
import {
  BarChart3,
  Rocket,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { siteData } from '../data/siteData';
import { CampaignReel } from './CampaignReel';
import { PerformanceLab } from './PerformanceLab';
import { cssVars, MaskText, Reveal } from './Reveal';
import { ServiceAccordion } from './ServiceAccordion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
  useScrollReveal,
} from '../hooks/useScrollReveal';

const MILESTONE_ICONS = [Wallet, ShoppingBag, Rocket, BarChart3] as const;

interface HeadlineTickerProps {
  className?: string;
}

export const HeadlineTicker: React.FC<HeadlineTickerProps> = ({ className = '' }) => {
  const marqueeItems = [
    ...siteData.proofStrip.marqueeItems,
    ...siteData.proofStrip.marqueeItems,
  ];

  return (
    <div
      className={`marquee-container relative overflow-hidden border-y border-[#E5B946]/45 bg-gradient-to-r from-[#07133B] via-[#011E7C] to-[#08164A] py-2.5 sm:py-3 shadow-[0_12px_28px_-14px_rgba(1,30,124,0.45)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-16 bg-gradient-to-r from-[#07133B] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-16 bg-gradient-to-l from-[#08164A] to-transparent"
      />

      <div className="marquee-track animate-marquee items-center">
        {marqueeItems.map((item, index) => (
          <div
            key={`${item}-${index}`}
            className="flex items-center gap-4 sm:gap-5 px-2.5 sm:px-3 whitespace-nowrap"
          >
            <span className="inline-flex items-center gap-2.5 font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-white">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5B946] shadow-[0_0_8px_rgba(229,185,70,0.85)]" />
              <span>{item}</span>
            </span>
            <span
              aria-hidden="true"
              className="font-mono text-[10px] font-bold text-[#E5B946]/75 select-none"
            >
              ◆
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProofStrip: React.FC = () => {
  const stripRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(stripRef, reducedMotion, 36);
  useContainerZoomReveal(stripRef, reducedMotion);

  useScrollReveal(stripRef, reducedMotion, {
    selector: '.portal-pillar-card',
    triggerSelector: '.portal-pillars-grid',
    y: 28,
    scale: 0.98,
    stagger: 0.14,
    duration: 0.75,
  });

  return (
    <section
      ref={stripRef}
      aria-label={siteData.proofStrip.sectionLabel}
      className="relative overflow-x-clip"
    >
      {/* Executive Headline Ticker Ribbon (Desktop/Tablet below 2-col Hero) */}
      <HeadlineTicker className="hidden lg:block" />

      {/* Unified Editorial Showcase: "You Can Trust Us." + Live Dual-Device Marketing Showreel + Pillars */}
      <div className="py-6 sm:py-14 border-b border-ink/8 bg-canvas-soft/20">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
          <div className="zoom-stage-container rounded-2xl sm:rounded-3xl border border-blaze/15 bg-gradient-to-br from-white via-[#FCF8FE] to-[#FFF7F2] p-3.5 sm:p-7 lg:p-8 shadow-editorial-lg">
            {/* Top Split: Giant "You can trust us." Editorial Statement Left | Live MacBook + Mobile Video Showreel Right */}
            <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] items-start border-b border-ink/8 pb-5 sm:pb-7">
              {/* Left Column: Editorial Headline + Compact Pillars */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div className="motion-left">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blaze" />
                    <span className="text-[10.5px] sm:text-[11px] font-black uppercase tracking-[0.15em] text-ink">
                      {siteData.proofStrip.aboutEyebrow}
                    </span>
                  </div>

                  <h2 className="mt-2.5 sm:mt-3 font-display text-[2.1rem] sm:text-5xl lg:text-[3.35rem] leading-[0.94] font-black tracking-[-0.04em] text-ink">
                    You can{' '}
                    <span className="bg-gradient-to-r from-blaze via-[#0077ED] to-[#00A8F3] bg-clip-text text-transparent">
                      trust us.
                    </span>
                  </h2>

                  <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm font-medium leading-relaxed text-slate-warm">
                    Let us run your Meta performance &amp; studio creative — engineered for real net profit across India.
                  </p>
                </div>

                <ServiceAccordion />
              </div>

              {/* Reel fills the right side on desktop; the lab sits under the services */}
              <div className="min-w-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center">
                <CampaignReel />
              </div>
              <div className="min-w-0 py-2 lg:col-span-5 lg:col-start-1 lg:row-start-2">
                <PerformanceLab />
              </div>
            </div>

            {/* Bottom Architectural Verified Proof Ledger (2x2 Bento on Mobile | 4-Col Desktop) */}
            <div className="pt-4 sm:pt-6">
              <Reveal ratio={0.35}>
                <div data-keep-clear className="milestone-grid rounded-2xl border border-blaze/15 bg-white shadow-[0_14px_34px_-18px_rgba(1,30,124,0.18)] overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-ink/8">
                  {siteData.proofStrip.milestones.map((milestone, idx) => {
                    const Icon = MILESTONE_ICONS[idx % MILESTONE_ICONS.length];
                    const isGold = idx % 2 === 1;
                    return (
                      <div
                        key={milestone.id}
                        style={cssVars({
                          '--d': `${idx * 140}ms`,
                          '--tone': isGold ? '#E5B946' : '#0077ED',
                        })}
                        className="milestone-card fx-card vr-card relative p-3.5 sm:p-5 hover:bg-blaze-soft/30"
                      >
                        <div className="vr-body">
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`font-mono text-[9.5px] sm:text-[10px] font-bold tracking-[0.12em] sm:tracking-[0.14em] ${
                                isGold ? 'text-[#9E700B]' : 'text-blaze'
                              }`}
                            >
                              0{idx + 1} · VERIFIED
                            </span>
                            <span
                              className={`vr-icon flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg ${
                                isGold ? 'bg-[#FDF5DC] text-[#9E700B]' : 'bg-blaze-soft text-blaze'
                              }`}
                            >
                              <Icon className="fx-draw h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            </span>
                          </div>

                          {/* Past results, so the figure is unveiled whole rather than counted up */}
                          <p
                            className={`mt-2 sm:mt-3 font-display text-[1.2rem] sm:text-[1.6rem] font-black tracking-[-0.03em] leading-tight ${
                              isGold ? 'text-ink' : 'text-blaze'
                            }`}
                          >
                            <MaskText text={milestone.displayValue} />
                          </p>

                          <h3
                            style={cssVars({ '--r': 4 })}
                            className="fx-up mt-1 sm:mt-1.5 font-sans text-[11px] sm:text-xs font-bold text-slate-warm sm:text-ink leading-snug"
                          >
                            {milestone.label}
                          </h3>

                          <p
                            style={cssVars({ '--r': 6 })}
                            className="fx-up hidden sm:block mt-2 font-sans text-[11px] leading-relaxed text-slate-warm"
                          >
                            {milestone.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
