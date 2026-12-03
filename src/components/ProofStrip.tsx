import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Clapperboard,
  Layers,
  Play,
  Rocket,
  ShoppingBag,
  TrendingUp,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
  useScrollReveal,
} from '../hooks/useScrollReveal';

const PILLAR_ICONS = [TrendingUp, Clapperboard, Layers] as const;
const MILESTONE_ICONS = [Wallet, ShoppingBag, Rocket, BarChart3] as const;

const STUDIO_SHOWREEL_VIDEO =
  'https://cdn.shopify.com/videos/c/vp/2ea7bf0f5b3641fbb17da72eb97a0844/2ea7bf0f5b3641fbb17da72eb97a0844.SD-480p-0.9Mbps-85699323.mp4';
const MOBILE_REEL_VIDEO =
  'https://d1311wbk6unapo.cloudfront.net/NushopCatalogue/tr:q-50/6a3e5549317e68f10eeeb63a/cat_vid/1791298674832_0ZN8N31TR3_2026-10-06_1.mp4';

export const ProofStrip: React.FC = () => {
  const stripRef = useRef<HTMLElement>(null);
  const laptopVideoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(stripRef, reducedMotion, 36);
  useContainerZoomReveal(stripRef, reducedMotion);

  useScrollReveal(stripRef, reducedMotion, {
    selector: '.portal-pillar-card',
    triggerSelector: '.portal-pillars-grid',
    y: 22,
    scale: 0.94,
    stagger: 0.08,
    duration: 0.44,
  });

  useScrollReveal(stripRef, reducedMotion, {
    selector: '.milestone-card',
    triggerSelector: '.milestone-grid',
    y: 20,
    scale: 0.94,
    stagger: 0.06,
    duration: 0.4,
  });

  useEffect(() => {
    if (reducedMotion || !stripRef.current) return;
    const grid = stripRef.current.querySelector('.milestone-grid');
    if (!grid) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();

        grid.querySelectorAll<HTMLElement>('.milestone-counter').forEach((el) => {
          const target = Number(el.dataset.target || '0');
          const prefix = el.dataset.prefix || '';
          const suffix = el.dataset.suffix || '';
          const start = performance.now();
          const dur = 750;

          const step = (now: number) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.2 }
    );

    io.observe(grid);
    return () => io.disconnect();
  }, [reducedMotion]);

  const toggleSound = () => {
    const vid = laptopVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    const vid = laptopVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const marqueeItems = [
    ...siteData.proofStrip.marqueeItems,
    ...siteData.proofStrip.marqueeItems,
  ];

  const pillarCardStyles = [
    'bg-white text-ink border border-ink/10 hover:border-blaze/30',
    'bg-blaze text-white border border-blaze shadow-blaze',
    'bg-gradient-to-br from-[#FF6B00] to-[#E62E7A] text-white border border-[#FF6B00]/30 shadow-editorial',
  ];

  return (
    <section
      ref={stripRef}
      aria-label={siteData.proofStrip.sectionLabel}
      className="relative overflow-x-clip"
    >
      {/* Distinct Perforated Cut-Line Ticket Marquee Tape */}
      <div className="marquee-container relative overflow-hidden border-y-2 border-dashed border-blaze/45 bg-white py-3 shadow-[0_10px_26px_-14px_rgba(25,11,40,0.16)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-white to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-white to-transparent"
        />

        <div className="marquee-track animate-marquee items-center">
          {marqueeItems.map((item, index) => (
            <div
              key={`${item}-${index}`}
              className="flex items-center gap-4 px-3 whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-ink/20 bg-[#FAF8FC] px-3.5 py-1 shadow-[0_1px_4px_rgba(25,11,40,0.04)]">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00]" />
                <span className="font-sans text-xs sm:text-[13px] font-bold tracking-wide text-ink">
                  {item}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="text-xs font-black text-blaze/70 select-none"
              >
                ✦
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Unified Editorial Showcase: "You Can Trust Us." + Live Dual-Device Marketing Showreel + Pillars */}
      <div className="py-10 sm:py-14 border-b border-ink/8 bg-canvas-soft/20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="zoom-stage-container rounded-3xl border border-blaze/15 bg-gradient-to-br from-white via-[#FCF8FE] to-[#FFF7F2] p-5 sm:p-7 lg:p-8 shadow-editorial-lg">
            {/* Top Split: Giant "You can trust us." Editorial Statement Left | Live MacBook + Mobile Video Showreel Right */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center border-b border-ink/8 pb-7">
              {/* Left Column: Editorial Headline + Compact Pillars */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div className="motion-left">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blaze" />
                    <span className="text-[11px] font-black uppercase tracking-[0.15em] text-ink">
                      {siteData.proofStrip.aboutEyebrow}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.35rem] leading-[0.94] font-black tracking-[-0.04em] text-ink">
                    You can{' '}
                    <span className="bg-gradient-to-r from-blaze to-[#FF6B00] bg-clip-text text-transparent">
                      trust us.
                    </span>
                  </h2>

                  <p className="mt-3 text-xs sm:text-sm font-medium leading-relaxed text-slate-warm">
                    Let us run your Meta performance &amp; studio creative — engineered for real net profit across India.
                  </p>
                </div>

                {/* Compact Stacked Visual Growth Pillars */}
                <div className="portal-pillars-grid mt-5 space-y-2.5">
                  {siteData.services.items.map((pillar, idx) => {
                    const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                    const isLight = idx === 0;
                    return (
                      <div
                        key={pillar.id}
                        className={`editorial-glint portal-pillar-card rounded-2xl px-4 py-3 transition-transform duration-200 hover:-translate-y-0.5 flex items-center justify-between gap-3 ${
                          pillarCardStyles[idx % 3]
                        }`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`block font-mono text-[9px] font-bold tracking-widest ${
                              isLight ? 'text-blaze' : 'text-white/80'
                            }`}
                          >
                            {pillar.tag}
                          </span>
                          <h3 className="font-display text-sm sm:text-[15px] font-black leading-snug truncate">
                            {pillar.title}
                          </h3>
                        </div>

                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            isLight
                              ? 'bg-blaze-soft text-blaze'
                              : 'bg-white/20 text-white'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Tilted Live-Playing MacBook Pro Showreel + Overlapping Vertical Mobile Reel */}
              <div className="motion-right lg:col-span-7 relative flex items-center justify-center py-2">
                <div className="relative w-full max-w-[540px]">
                  {/* Ambient Pink/Orange Spotlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-blaze/15 via-transparent to-[#FF6B00]/15 blur-2xl"
                  />

                  {/* Tilted MacBook Pro Mockup playing live Meta Marketing Showreel */}
                  <div className="relative ml-auto w-[92%] sm:w-[88%] rotate-[2deg] hover:rotate-0 transition-transform duration-300">
                    <div className="rounded-t-2xl border-[5px] border-ink bg-ink overflow-hidden shadow-[0_24px_50px_-14px_rgba(25,11,40,0.3)]">
                      {/* Slim Browser Chrome Bar */}
                      <div className="flex items-center justify-between bg-ink px-3 py-1.5 text-[9px] font-mono text-white/75">
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-blaze" />
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
                          <span className="ml-1 font-bold text-white/90">
                            {siteData.brand.domain} · Live Campaign Reel
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={toggleSound}
                          aria-label={isMuted ? 'Unmute showreel' : 'Mute showreel'}
                          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold text-white hover:bg-blaze transition-colors"
                        >
                          {isMuted ? (
                            <VolumeX className="h-2.5 w-2.5" />
                          ) : (
                            <Volume2 className="h-2.5 w-2.5" />
                          )}
                          <span>{isMuted ? 'Sound Off' : 'Live Audio'}</span>
                        </button>
                      </div>

                      {/* Real Playing Horizontal Showreel Stage */}
                      <div className="relative aspect-[16/10] w-full bg-ink overflow-hidden">
                        <video
                          ref={laptopVideoRef}
                          src={STUDIO_SHOWREEL_VIDEO}
                          poster="/images/real/doshmukti-studio.jpg"
                          autoPlay={!reducedMotion}
                          loop
                          muted={isMuted}
                          playsInline
                          preload="metadata"
                          onClick={togglePlay}
                          className="h-full w-full object-cover cursor-pointer"
                        />

                        {/* Subtle Live Performance Metrics Overlay inside Studio Monitor */}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent p-3 sm:p-4 flex items-end justify-between gap-2">
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-blaze px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-white">
                              <span className="h-1 w-1 rounded-full bg-white animate-pulse" />
                              Campaign Active
                            </span>
                            <p className="mt-1 font-display text-xs sm:text-sm font-black text-white">
                              Studio Creative + Meta ROAS Scale
                            </p>
                          </div>

                          <div className="flex gap-1.5 shrink-0">
                            <span className="rounded-lg bg-white/95 px-2 py-1 text-center">
                              <span className="block text-[7px] font-bold uppercase text-slate-muted">
                                Blended
                              </span>
                              <span className="font-mono text-[10px] font-black text-blaze">
                                3.8× ROAS
                              </span>
                            </span>
                            <span className="rounded-lg bg-white/95 px-2 py-1 text-center hidden sm:block">
                              <span className="block text-[7px] font-bold uppercase text-slate-muted">
                                Lift
                              </span>
                              <span className="font-mono text-[10px] font-black text-[#FF6B00]">
                                +280% Orders
                              </span>
                            </span>
                          </div>
                        </div>

                        {!isPlaying && (
                          <button
                            type="button"
                            onClick={togglePlay}
                            aria-label="Play showreel video"
                            className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-blaze shadow-editorial-lg"
                          >
                            <Play className="h-5 w-5 fill-current translate-x-0.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* MacBook Aluminum Keyboard Deck Base */}
                    <div className="mx-[-3%] rounded-b-xl border border-ink/15 bg-gradient-to-b from-[#ECE9F2] to-[#D6CFE3] px-4 py-2 shadow-editorial">
                      <div className="mx-auto h-2.5 w-14 rounded-sm border border-ink/15 bg-white/50" />
                    </div>
                  </div>

                  {/* Overlapping Bottom-Left Tilted iPhone Playing Vertical D2C Ad Film */}
                  <div className="hidden sm:block absolute -left-2 -bottom-5 z-20 -rotate-[6deg] hover:rotate-0 transition-transform duration-300 w-[132px] md:w-[148px] rounded-[24px] border-[4px] border-ink bg-ink p-1.5 shadow-[0_22px_45px_-12px_rgba(25,11,40,0.34)]">
                    <div className="mx-auto mb-1 h-2.5 w-10 rounded-full bg-ink z-20 relative" />
                    <div className="relative aspect-[9/15] w-full overflow-hidden rounded-[16px] bg-ink">
                      <video
                        src={MOBILE_REEL_VIDEO}
                        poster="/images/real/vastrika-studio.jpg"
                        autoPlay={!reducedMotion}
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-2">
                        <p className="text-[8px] font-black uppercase tracking-wider text-[#FF6B00]">
                          9:16 Ad Reel
                        </p>
                        <p className="text-[9px] font-bold text-white leading-tight">
                          High-CTR Creative
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Architectural 4-Column Verified Proof Ledger */}
            <div className="pt-6">
              <div className="milestone-grid rounded-2xl border border-ink/8 bg-white/95 shadow-[0_12px_32px_-16px_rgba(25,11,40,0.08)] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-ink/8">
                {siteData.proofStrip.milestones.map((milestone, idx) => {
                  const Icon = MILESTONE_ICONS[idx % MILESTONE_ICONS.length];
                  const isOrange = idx % 2 === 1;
                  return (
                    <div
                      key={milestone.id}
                      className="milestone-card group relative p-4 sm:p-5 transition-colors duration-200 hover:bg-canvas-soft/45 flex flex-col justify-between"
                    >
                      {/* Top hairline gradient highlight on hover */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity ${
                          isOrange
                            ? 'bg-gradient-to-r from-[#FF6B00] to-blaze'
                            : 'bg-gradient-to-r from-blaze to-[#FF6B00]'
                        }`}
                      />

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-[10px] font-bold tracking-[0.14em] ${
                              isOrange ? 'text-[#FF6B00]' : 'text-blaze'
                            }`}
                          >
                            0{idx + 1} · VERIFIED
                          </span>
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                              isOrange
                                ? 'bg-[#FFF3EB] text-[#FF6B00]'
                                : 'bg-blaze-soft text-blaze'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        {milestone.isCounter ? (
                          <p
                            className="milestone-counter mt-3 font-sans text-2xl sm:text-[1.6rem] font-black tracking-[-0.03em] text-ink tabular-nums leading-none"
                            data-target={milestone.numericValue}
                            data-prefix={milestone.prefix ?? ''}
                            data-suffix={milestone.suffix ?? ''}
                          >
                            {milestone.displayValue}
                          </p>
                        ) : (
                          <p className="mt-3 font-sans text-2xl sm:text-[1.6rem] font-black tracking-[-0.03em] text-ink leading-none">
                            {milestone.displayValue}
                          </p>
                        )}

                        <h3 className="mt-1.5 font-sans text-xs font-bold text-ink">
                          {milestone.label}
                        </h3>
                      </div>

                      <p className="mt-2 font-sans text-[11px] leading-relaxed text-slate-warm line-clamp-2">
                        {milestone.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
