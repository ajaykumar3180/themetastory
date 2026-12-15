import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ScanLine, Sparkles, X } from 'lucide-react';
import { BrandPortfolioItem, siteData } from '../data/siteData';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useDirectionalSplit, useSlidingPillIndicator } from '../hooks/useScrollReveal';
import {
  flipZoomFromOrigin,
  flipZoomToOrigin,
  runWithViewTransition,
} from '../lib/viewTransitions';
import { cssVars, MaskText, Reveal } from './Reveal';

/** Space between slides on mobile (`gap-3.5`), equal to the page gutter so no neighbour peeks in. */
const SLIDE_GAP = 14;

interface BrandCardProps {
  brand: BrandPortfolioItem;
  order: number;
  isCurrent: boolean;
  onSelect: (brand: BrandPortfolioItem, rect: DOMRect) => void;
}

const BrandCard: React.FC<BrandCardProps> = React.memo(({
  brand,
  order,
  isCurrent,
  onSelect,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    if (!cardRef.current) return;
    onSelect(brand, cardRef.current.getBoundingClientRect());
  };

  /** Mouse only: the card leans a few degrees towards the pointer. */
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 5}deg`);
    el.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 4}deg`);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
  };

  return (
    <article
      style={cssVars({ '--d': `${order * 130}ms` })}
      className={`bp-item fx-card group relative h-full w-full shrink-0 snap-center sm:shrink ${
        isCurrent ? 'is-current' : ''
      }`}
    >
      <div
        ref={cardRef}
        onClick={handleOpen}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="bp-tilt editorial-glint flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[22px] sm:rounded-[24px] border border-ink/10 bg-white shadow-[0_12px_30px_-18px_rgba(25,11,40,0.14)] hover:border-blaze/45 hover:shadow-[0_22px_44px_-16px_rgba(1,30,124,0.22)]"
      >
        {/* Crisp Full-Subject 16:10 Stage — Zero Cropped Faces/Packaging */}
        <div className="bp-stage relative aspect-[16/10] w-full shrink-0 sm:h-48 lg:h-52 overflow-hidden bg-[#F7F3EE]">
          <img
            src={brand.imageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-md opacity-75 saturate-110"
          />
          <img
            src={brand.imageUrl}
            alt={`${brand.name} — ${brand.category}`}
            loading="lazy"
            decoding="async"
            className="bp-photo relative z-10 h-full w-full object-contain"
          />
        </div>

        {/* Clean Compact Architectural Content Body */}
        <div className="flex flex-1 min-w-0 flex-col justify-between p-4 sm:p-5 bg-white font-sans">
          <div>
            <div style={cssVars({ '--r': 4 })} className="bp-rise fx-up flex items-center justify-between gap-2">
              <span className="font-mono text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.11em] text-blaze truncate">
                {brand.index} · {brand.category}
              </span>
              <span className="shrink-0 rounded-full bg-canvas-soft px-2 py-0.5 text-[9px] sm:text-[9.5px] font-semibold tracking-wide text-slate-warm">
                {brand.outcomeBadge}
              </span>
            </div>

            <h3 style={cssVars({ '--r': 5 })} className="bp-rise fx-up mt-1.5 sm:mt-2 font-sans text-lg sm:text-xl font-black tracking-[-0.025em] text-ink leading-tight">
              {brand.name}
            </h3>
            <p style={cssVars({ '--r': 6 })} className="bp-rise fx-up mt-1 sm:min-h-[2.4rem] font-sans text-xs sm:text-[13px] leading-snug sm:leading-relaxed text-slate-warm line-clamp-2">
              {brand.description}
            </p>
          </div>

          <div className="mt-3 sm:mt-3.5">
            <div style={cssVars({ '--r': 7 })} className="bp-rise fx-up grid grid-cols-2 divide-x divide-ink/8 border-y border-ink/8 py-2">
              {brand.metrics.map((metric, mIdx) => (
                <div
                  key={metric.label}
                  className={mIdx === 1 ? 'pl-3 sm:pl-4' : 'pr-3 sm:pr-4'}
                >
                  <p className="font-mono text-[9px] sm:text-[9.5px] font-medium uppercase tracking-wider text-slate-muted">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 font-sans text-xs sm:text-[13px] font-bold text-ink truncate">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>

            <div
              data-keep-clear
              style={cssVars({ '--r': 8 })}
              className="bp-rise fx-up mt-3 flex items-center justify-between gap-2"
            >
              <button
                type="button"
                aria-label={`View ${brand.name} case study`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpen();
                }}
                className="fx-btn -ml-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold text-ink/75 hover:text-blaze focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
              >
                <span>Case Study</span>
                <ArrowRight className="fx-arrow h-3.5 w-3.5" />
              </button>
              <a
                href={brand.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="fx-btn inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] px-4 py-1.5 text-[11.5px] font-bold text-white shadow-[0_2px_0_0_#E5B946] focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2"
              >
                <span>{brand.ctaLabel.replace(' ↗', '')}</span>
                <ArrowUpRight className="fx-arrow-up h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
});

export const BrandPortfolio: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  /** Slide a tab tap is heading to, so the tabs don't flicker through the ones in between. */
  const headingToRef = useRef<number | null>(null);
  const [activeBrand, setActiveBrand] = useState<BrandPortfolioItem | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const originRectRef = useRef<DOMRect | null>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 20);
  useSlidingPillIndicator(tabsRef, pillRef, activeSlideIdx, reducedMotion, 420);

  const handleOpenBrand = useCallback(
    (brand: BrandPortfolioItem, rect: DOMRect) => {
      originRectRef.current = rect;
      isClosingRef.current = false;
      runWithViewTransition(() => setActiveBrand(brand), reducedMotion);
    },
    [reducedMotion]
  );

  const handleCloseBrand = useCallback(() => {
    if (!activeBrand || isClosingRef.current) return;
    isClosingRef.current = true;
    flipZoomToOrigin(
      modalCardRef.current,
      originRectRef.current,
      () => {
        isClosingRef.current = false;
        setActiveBrand(null);
      },
      { backdropEl: backdropRef.current, durationSec: 0.28, reducedMotion }
    );
  }, [activeBrand, reducedMotion]);

  useEscapeKey(Boolean(activeBrand), handleCloseBrand);

  useLayoutEffect(() => {
    if (!activeBrand || !modalCardRef.current) return;
    flipZoomFromOrigin(modalCardRef.current, originRectRef.current, {
      backdropEl: backdropRef.current,
      durationSec: 0.36,
      reducedMotion,
    });
  }, [activeBrand, reducedMotion]);

  const brands = siteData.brandPortfolio.items;

  const scrollRafRef = useRef(0);

  const runTrackScroll = useCallback(() => {
    scrollRafRef.current = 0;
    if (typeof window !== 'undefined' && window.innerWidth >= 640) return;
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    if (!track || !first) return;
    const position = track.scrollLeft / (first.offsetWidth + SLIDE_GAP);

    Array.from(track.children).forEach((card, i) => {
      const p = Math.max(-1, Math.min(1, i - position));
      (card as HTMLElement).style.setProperty('--p', p.toFixed(3));
      (card as HTMLElement).style.setProperty('--a', Math.abs(p).toFixed(3));
    });

    const headingTo = headingToRef.current;
    if (headingTo !== null) {
      if (Math.abs(position - headingTo) < 0.02) headingToRef.current = null;
      return;
    }
    setActiveSlideIdx(Math.min(track.children.length - 1, Math.max(0, Math.round(position))));
  }, []);

  const handleTrackScroll = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(runTrackScroll);
  }, [runTrackScroll]);

  useEffect(() => {
    runTrackScroll();
    window.addEventListener('resize', handleTrackScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', handleTrackScroll);
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, [handleTrackScroll, runTrackScroll]);

  const scrollToBrandSlide = (idx: number) => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    if (!track || !first) return;
    headingToRef.current = idx;
    setActiveSlideIdx(idx);
    track.scrollTo({
      left: idx * (first.offsetWidth + SLIDE_GAP),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="case-studies"
      ref={sectionRef}
      className="relative py-8 sm:py-14 border-b border-ink/8 overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
        <div className="flex flex-col gap-2 sm:gap-3 md:flex-row md:items-end md:justify-between">
          <Reveal ratio={0.6}>
            <div className="flex items-center gap-2.5">
              <span className="fx-rule h-0.5 w-6 bg-blaze rounded-full" />
              <span className="fx-up text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
                {siteData.brandPortfolio.eyebrow}
              </span>
            </div>
            <h2 className="mt-2 font-display text-[1.7rem] leading-[1.08] sm:text-4xl lg:text-[2.5rem] font-black tracking-tight text-ink">
              <MaskText text={siteData.brandPortfolio.title} />
            </h2>
          </Reveal>

          <p className="motion-right max-w-md text-xs sm:text-base text-slate-warm leading-relaxed">
            {siteData.brandPortfolio.subtitle}
          </p>
        </div>

        {/* Mobile brand selector, in step with the swipe track below */}
        <Reveal ratio={0.5} className="mt-4 sm:hidden">
          <div
            ref={tabsRef}
            role="group"
            aria-label={siteData.brandPortfolio.title}
            className="relative flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            <span
              ref={pillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-[1] rounded-full bg-gradient-to-r from-blaze to-[#0077ED] shadow-[0_2px_0_0_#E5B946] opacity-0"
            />
            {brands.map((b, idx) => {
              const active = activeSlideIdx === idx;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={active}
                  data-tab-active={active}
                  onClick={() => scrollToBrandSlide(idx)}
                  style={cssVars({ '--r': idx * 1.5 })}
                  className={`fx-up relative z-[2] inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border px-3 text-[12px] font-bold transition-colors duration-300 ${
                    active ? 'border-transparent text-white' : 'border-ink/10 text-slate-warm'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] transition-colors duration-300 ${
                      active ? 'text-[#FDE68A]' : 'text-slate-muted'
                    }`}
                  >
                    {b.index}
                  </span>
                  <span>{b.name}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* One full card per swipe on mobile | Balanced grid on larger screens */}
        <Reveal ratio={0.15}>
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            onPointerDown={() => {
              headingToRef.current = null;
            }}
            className="brand-grid mt-3 sm:mt-8 flex overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory gap-3.5 pb-5 -mx-3.5 px-3.5 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-5 lg:gap-6 items-stretch"
          >
            {brands.map((brand, idx) => (
              <BrandCard
                key={brand.id}
                brand={brand}
                order={idx}
                isCurrent={activeSlideIdx === idx}
                onSelect={handleOpenBrand}
              />
            ))}
          </div>
        </Reveal>
      </div>

      {/* Shared-Element FLIP Spotlight Case View (showcases brand die-cut spotlight cutout) */}
      {activeBrand && (
        <div
          ref={backdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="brand-preview-title"
          onClick={handleCloseBrand}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-ink/55 backdrop-blur-sm"
        >
          <div
            ref={modalCardRef}
            onClick={(e) => e.stopPropagation()}
            className="editorial-card relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-br from-white via-[#FAF5FD] to-[#FFF4EC] p-5 sm:p-7 shadow-editorial-lg"
          >
            <button
              type="button"
              onClick={handleCloseBrand}
              aria-label="Close case study"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white text-ink hover:bg-blaze hover:text-white transition-colors shadow-sm"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
              <div className="md:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blaze-soft border border-blaze/20 px-3 py-1 text-[10px] font-bold tracking-wider text-blaze">
                  <Sparkles className="h-3 w-3" />
                  {activeBrand.outcomeBadge}
                </span>

                <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                  {activeBrand.index} • {activeBrand.category}
                </p>
                <h3
                  id="brand-preview-title"
                  className="mt-1 font-display text-2xl sm:text-3xl font-black tracking-tight text-ink"
                >
                  {activeBrand.name}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm font-semibold text-ink/90">
                  {activeBrand.spotlightTagline}
                </p>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-warm">
                  {activeBrand.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {activeBrand.spotlightTelemetry.map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-1 rounded-lg border border-ink/10 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-ink"
                    >
                      <ScanLine className="h-3 w-3 text-blaze" />
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {activeBrand.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-ink/8 bg-white p-3"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-muted">
                        {metric.label}
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold text-ink">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={activeBrand.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] px-5 py-2.5 text-xs font-bold text-white shadow-blaze hover:opacity-95 transition-opacity"
                  >
                    <span>{activeBrand.ctaLabel.replace(' ↗', '')}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCloseBrand}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink/15 bg-white px-5 py-2.5 text-xs font-semibold text-ink hover:border-blaze transition-colors"
                  >
                    Back
                  </button>
                </div>
              </div>

              <div className="md:col-span-6 relative">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-ink/10 bg-[#F7F3EE] shadow-editorial">
                  <img
                    src={activeBrand.imageUrl}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-xl opacity-75"
                  />
                  <img
                    src={activeBrand.imageUrl}
                    alt={`${activeBrand.name} Brand Highlight`}
                    className="relative z-10 h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
