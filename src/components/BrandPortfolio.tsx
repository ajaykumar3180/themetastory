import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, ScanLine, Sparkles, X } from 'lucide-react';
import { BrandPortfolioItem, siteData } from '../data/siteData';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useDirectionalSplit,
  useScrollReveal,
} from '../hooks/useScrollReveal';
import {
  flipZoomFromOrigin,
  flipZoomToOrigin,
  runWithViewTransition,
} from '../lib/viewTransitions';

interface BrandCardProps {
  brand: BrandPortfolioItem;
  onSelect: (brand: BrandPortfolioItem, rect: DOMRect) => void;
}

const BrandCard: React.FC<BrandCardProps> = React.memo(({
  brand,
  onSelect,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    if (!cardRef.current) return;
    onSelect(brand, cardRef.current.getBoundingClientRect());
  };

  return (
    <article className="brand-reveal-card group relative h-full">
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`View ${brand.name} case study`}
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="editorial-glint flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-ink/10 bg-white shadow-[0_14px_36px_-18px_rgba(25,11,40,0.14)] transition-[border-color,box-shadow] duration-200 hover:border-blaze/35 hover:shadow-editorial-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
      >
        {/* Unified 4:3 Studio Photo Stage — Zero Cropping on Mobile & Desktop */}
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F7F3EE]">
          <img
            src={brand.imageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-xl opacity-75 saturate-110"
          />
          <img
            src={brand.imageUrl}
            alt={`${brand.name} — ${brand.category}`}
            loading="lazy"
            className="relative z-10 h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Clean Architectural Content Body */}
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 bg-white font-sans">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-blaze truncate">
                {brand.index} · {brand.category}
              </span>
              <span className="shrink-0 rounded-full bg-canvas-soft px-2.5 py-0.5 text-[9.5px] font-semibold tracking-wide text-slate-warm">
                {brand.outcomeBadge}
              </span>
            </div>

            <h3 className="mt-2.5 font-sans text-xl sm:text-[22px] font-black tracking-[-0.025em] text-ink">
              {brand.name}
            </h3>
            <p className="mt-1.5 min-h-[2.6rem] font-sans text-[13px] leading-relaxed text-slate-warm line-clamp-2">
              {brand.description}
            </p>
          </div>

          <div className="mt-4">
            <div className="grid grid-cols-2 divide-x divide-ink/8 border-y border-ink/8 py-2.5">
              {brand.metrics.map((metric, mIdx) => (
                <div
                  key={metric.label}
                  className={mIdx === 1 ? 'pl-4' : 'pr-4'}
                >
                  <p className="font-mono text-[9.5px] font-medium uppercase tracking-wider text-slate-muted">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 font-sans text-[13px] font-bold text-ink truncate">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink/75 group-hover:text-blaze transition-colors">
                Case Study →
              </span>
              <a
                href={brand.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00] px-4 py-1.5 text-[11px] font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
              >
                <span>{brand.ctaLabel.replace(' ↗', '')}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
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
  const [activeBrand, setActiveBrand] = useState<BrandPortfolioItem | null>(null);
  const originRectRef = useRef<DOMRect | null>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 20);

  useScrollReveal(sectionRef, reducedMotion, {
    selector: '.brand-reveal-card',
    triggerSelector: '.brand-grid',
    triSplitX: 0,
    y: 12,
    scale: 0.99,
    stagger: 0.05,
    duration: 0.28,
  });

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

  return (
    <section
      id="case-studies"
      ref={sectionRef}
      className="relative py-12 sm:py-16 border-b border-ink/8 overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="motion-left">
            <div className="flex items-center gap-2.5">
              <span className="h-0.5 w-6 bg-blaze rounded-full" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-warm">
                {siteData.brandPortfolio.eyebrow}
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-black tracking-tight text-ink">
              {siteData.brandPortfolio.title}
            </h2>
          </div>

          <p className="motion-right max-w-md text-sm sm:text-base text-slate-warm leading-relaxed">
            {siteData.brandPortfolio.subtitle}
          </p>
        </div>

        {/* Unified 4:3 Ratio Portfolio Grid — Balanced 1-Col Mobile & 3-Col Desktop */}
        <div className="zoom-stage-container brand-grid mt-8 mx-auto max-w-lg lg:max-w-none grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
          {brands.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              onSelect={handleOpenBrand}
            />
          ))}
        </div>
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
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00] px-5 py-2.5 text-xs font-bold text-white shadow-blaze hover:opacity-95 transition-opacity"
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
