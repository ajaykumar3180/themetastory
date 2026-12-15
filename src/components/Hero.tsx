import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { siteData } from '../data/siteData';
import { LiveGrowthCommandCard } from './LiveGrowthCommandCard';
import { HeadlineTicker } from './ProofStrip';
import { GrowthStory } from './GrowthStory';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useAnimatedMetricRef } from '../hooks/useScrollReveal';
import './Hero.css';

const at = (delay: number, duration?: number) =>
  ({ '--d': `${delay}ms`, ...(duration ? { '--t': `${duration}ms` } : {}) }) as React.CSSProperties;

/** Letters arrive from alternating sides of the mask while the tracking closes up. */
const LetterLine: React.FC<{ text: string }> = ({ text }) => {
  let n = 0;
  return (
    <>
      {text.split(' ').map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && ' '}
          <span className="hx-word">
            {Array.from(word).map((char, c) => {
              const i = n++;
              return (
                <span
                  key={c}
                  className="hx-letter"
                  style={{
                    ...at(400 + w * 70 + c * 18),
                    '--y': i % 2 ? '-105%' : '105%',
                    '--x': `${(c - (word.length - 1) / 2) * 0.1}em`,
                  } as React.CSSProperties}
                >
                  {char}
                </span>
              );
            })}
          </span>
        </React.Fragment>
      ))}
    </>
  );
};

/** Colour travels left to right, word by word. */
const InkLine: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(' ').map((word, w) => (
      <React.Fragment key={w}>
        {w > 0 && ' '}
        <span className="hx-ink" style={at(640 + w * 150)}>{word}</span>
      </React.Fragment>
    ))}
  </>
);

const HeroStat: React.FC<{ value: string; delay: number }> = ({ value, delay }) => {
  const still = usePrefersReducedMotion();
  const ref = useAnimatedMetricRef<HTMLSpanElement>(value, still, 750, delay);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">{value}</span>
    </>
  );
};

interface HeroProps {
  onBookCall: () => void;
  onScrollToPnl: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onBookCall, onScrollToPnl }) => {
  const topRightSticker = siteData.hero.floatingStickers[0];
  const bottomLeftSticker = siteData.hero.floatingStickers[1];
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const ctaDotRef = useRef<HTMLSpanElement>(null);

  // Depth parallax: backdrop follows scroll (and the mouse), the stats card leans slightly.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      raf = 0;
      const y = Math.min(window.scrollY, 900);
      if (backdropRef.current)
        backdropRef.current.style.transform = `translate3d(${mx * -14}px, ${y * 0.12 + my * -8}px, 0)`;
      if (hasMouse && tiltRef.current)
        tiltRef.current.style.transform = `perspective(900px) rotateX(${my * -4}deg) rotateY(${mx * 5}deg)`;
    };
    const queue = () => {
      if (!raf && window.scrollY < 900) raf = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      queue();
    };
    window.addEventListener('scroll', queue, { passive: true });
    if (hasMouse) section.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('scroll', queue);
      section.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  const pullArrow = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !ctaDotRef.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width - 0.5) * 8;
    const y = ((e.clientY - box.top) / box.height - 0.5) * 8;
    ctaDotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const releaseArrow = () => {
    if (ctaDotRef.current) ctaDotRef.current.style.transform = '';
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative pt-5 pb-6 sm:pt-12 sm:pb-14 lg:pt-28 lg:pb-16 overflow-hidden"
    >
      {/* Perspective Floor Surge + Kinetic Launch Aura */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <span className="hx-guide left-[12%]" style={at(0)} />
        <span className="hx-guide left-1/2" style={at(140)} />
        <span className="hx-guide left-[88%]" style={at(280)} />
        <div className="hero-anim-floor absolute inset-x-[-25%] top-[56%] h-[500px] perspective-grid-floor" />
        <div className="hero-anim-burst absolute left-1/2 top-16 -translate-x-1/2 h-80 w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(1,30,124,0.18),rgba(0,119,237,0.11)_55%,transparent)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Bold Agency Headline Zone */}
        <div className="relative mx-auto max-w-5xl text-center">
          <div style={at(0, 500)} className="hx-rise inline-flex items-center gap-1.5 sm:gap-2 sm:rounded-full sm:border sm:border-ink/15 sm:bg-white sm:px-4 sm:py-1.5 sm:shadow-sm">
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-blaze" />
            <span className="text-[10px] sm:text-[11px] font-black tracking-[0.16em] sm:tracking-[0.14em] text-blaze sm:text-ink uppercase">
              {siteData.hero.eyebrow}
            </span>
          </div>

          {/* Floating Transparent Studio Founder Cutout — Top Left (Desktop/Tablet) */}
          <div style={at(1300)} className="hx-sticker hidden md:flex flex-col items-center absolute -left-2 lg:left-2 top-0 z-20 pointer-events-none select-none">
            <div className="relative flex items-end justify-center">
              <span
                aria-hidden="true"
                className="absolute bottom-2 h-24 w-24 lg:h-28 lg:w-28 rounded-full bg-gradient-to-tr from-blaze/20 to-[#0077ED]/20 border border-blaze/25"
              />
              <img
                src="/images/hero-founder-cutout.png"
                alt="The Meta Story Growth Strategist"
                width={326}
                height={480}
                decoding="async"
                fetchPriority="high"
                className="relative z-10 h-28 lg:h-36 w-auto object-contain drop-shadow-[0_12px_20px_rgba(25,11,40,0.22)]"
              />
            </div>
            <span className="-mt-2 relative z-20 rounded-full border border-ink/10 bg-white px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-blaze shadow-sm">
              10x D2C Team
            </span>
          </div>

          {/* Floating Proof Sticker — Top Right (Desktop/Tablet) */}
          <div style={at(1450)} className="hx-sticker hidden md:flex items-center gap-2.5 absolute -right-2 lg:right-4 top-6 rotate-[5deg] rounded-2xl border border-ink/10 bg-white px-3.5 py-2.5 shadow-sticker z-20">
            <img
              src={topRightSticker.avatar}
              alt={topRightSticker.handle}
              width={36}
              height={36}
              decoding="async"
              className="h-9 w-9 rounded-xl object-cover"
            />
            <div className="text-left">
              <p className="text-[11px] font-black text-ink">{topRightSticker.handle}</p>
              <p className="text-[10px] font-bold text-blaze">{topRightSticker.metric}</p>
            </div>
          </div>

          {/* Hand-drawn Pink Curved Arrow SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 90 60"
            className="hidden md:block absolute right-[15%] lg:right-[19%] top-12 w-16 h-12 text-blaze z-10 pointer-events-none"
            fill="none"
          >
            <path
              className="hx-arrow"
              d="M12 10 C 42 4, 66 20, 58 46 M58 46 L46 39 M58 46 L68 37"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* H1 Headline: masked letters, then a left-to-right colour reveal */}
          <h1 className="hx-title mt-2.5 sm:mt-6 font-display text-[2.75rem] leading-[0.91] sm:text-7xl lg:text-[5.25rem] font-black tracking-[-0.04em] uppercase text-ink" aria-label={siteData.hero.headlineLines.join(' ')}>
            {siteData.hero.headlineLines.map((line, index) => (
              <span key={line} aria-hidden="true" className="block">
                {index === 1 ? <InkLine text={line} /> : <LetterLine text={line} />}
              </span>
            ))}
          </h1>

          {/* Floating Proof Sticker — Bottom Left (Desktop/Tablet) */}
          <div style={at(1600)} className="hx-sticker hidden md:flex items-center gap-2.5 absolute -left-2 lg:left-6 xl:-left-14 -bottom-4 -rotate-[5deg] rounded-2xl border border-ink/10 bg-white px-3.5 py-2.5 shadow-sticker z-20">
            <img
              src={bottomLeftSticker.avatar}
              alt={bottomLeftSticker.handle}
              width={36}
              height={36}
              decoding="async"
              className="h-9 w-9 rounded-xl object-cover"
            />
            <div className="text-left">
              <p className="text-[11px] font-black text-ink">{bottomLeftSticker.handle}</p>
              <p className="text-[10px] font-bold text-[#FF6B00]">{bottomLeftSticker.metric}</p>
            </div>
          </div>

        </div>

        {/* Lower Hero Split Row: Executive Metric Plaque + CTAs + Brand Proof Left | Growth Command Right */}
        <div className="mt-4 sm:mt-14 grid grid-cols-1 items-center gap-5 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 text-center sm:text-left">
            <div className="hx-card">
              <div ref={tiltRef} className="hx-tilt mx-auto sm:mx-0 max-w-md overflow-hidden rounded-2xl border border-blaze/15 bg-gradient-to-br from-white via-[#F6F8FF] to-[#FFFDF5] shadow-[0_14px_32px_-16px_rgba(1,30,124,0.22)]">
                {/* Top Sapphire & Champagne Gold Accent Hairline */}
                <div
                  aria-hidden="true"
                  className="hx-goldline h-[2.5px] w-full bg-gradient-to-r from-blaze via-[#E5B946] to-[#0077ED]"
                />

                {/* 2-Column Highlighted Outcomes */}
                <div className="grid grid-cols-2 divide-x divide-ink/10 px-3 py-3 sm:px-5 sm:py-3.5 text-center sm:text-left">
                  <div className="pr-3 sm:pr-4">
                    <p className="font-display text-2xl sm:text-[1.75rem] font-black tracking-tight text-blaze leading-none tabular-nums">
                      <HeroStat value="+18%" delay={1200} />
                    </p>
                    <p style={at(1500, 400)} className="hx-rise mt-1 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-slate-warm">
                      Net Margin Focus
                    </p>
                  </div>
                  <div className="pl-3 sm:pl-5">
                    <p className="font-display text-2xl sm:text-[1.75rem] font-black tracking-tight text-ink leading-none tabular-nums">
                      <HeroStat value="3.8×" delay={1300} />
                    </p>
                    <p style={at(1600, 400)} className="hx-rise mt-1 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-slate-warm">
                      Blended ROAS
                    </p>
                  </div>
                </div>

                {/* Integrated Discipline Strip */}
                <div className="flex items-center justify-center sm:justify-start gap-2.5 border-t border-blaze/10 bg-blaze/[0.04] px-4 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] text-blaze">
                  <span className="hx-rise" style={at(1580, 350)}>Meta Ads</span>
                  <span className="text-[#C79A2B] text-[9px]" aria-hidden="true">◆</span>
                  <span className="hx-rise" style={at(1650, 350)}>Studio Reels</span>
                  <span className="text-[#C79A2B] text-[9px]" aria-hidden="true">◆</span>
                  <span className="hx-rise" style={at(1720, 350)}>D2C Ops</span>
                </div>
              </div>
            </div>

            <div className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
              <div className="hx-rise flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3" style={at(1800, 600)}>
                <button
                  type="button"
                  onClick={onBookCall}
                  onPointerMove={pullArrow}
                  onPointerLeave={releaseArrow}
                  className="hx-cta inline-flex min-h-[52px] whitespace-nowrap w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] pl-6 pr-2.5 py-2 text-sm font-bold text-white shadow-blaze hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B946]"
                >
                  <span>{siteData.hero.primaryCta}</span>
                  <span ref={ctaDotRef} className="hx-cta-dot flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-blaze ring-1 ring-[#E5B946]/60">
                    <ArrowUpRight className="hx-cta-arrow h-4 w-4 stroke-[2.5]" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onScrollToPnl}
                  className="inline-flex py-1.5 sm:min-h-[52px] whitespace-nowrap w-full sm:w-auto items-center justify-center sm:rounded-full sm:border sm:border-ink/15 sm:bg-white sm:px-6 sm:py-3 text-xs sm:text-sm font-bold text-blaze sm:text-ink underline decoration-blaze/35 underline-offset-4 sm:no-underline sm:shadow-[0_3px_0_0_rgba(25,11,40,0.1)] hover:border-blaze hover:text-blaze active:translate-y-[1px] transition-all"
                >
                  <span>
                    {siteData.hero.secondaryCta.replace(/\s*↓$/, '')}{' '}
                    <span aria-hidden="true" className="hx-down">↓</span>
                  </span>
                </button>
              </div>

              <p style={at(2300, 500)} className="hx-rise inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium leading-snug text-slate-muted sm:text-slate-warm text-center sm:text-left">
                <ShieldCheck className="hx-shield h-3.5 w-3.5 shrink-0 text-blaze" />
                <span>
                  Pre-Call Ad Audit ·{' '}
                  <strong className="font-bold text-ink">3 Actionable Fixes</strong>
                </span>
              </p>
            </div>

            {/* Founder Proof Strip with Real Brand Avatars */}
            <div style={at(2400, 600)} className="hx-rise mt-4 sm:mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3">
              <div className="flex -space-x-2 sm:-space-x-2.5 shrink-0">
                {siteData.brandPortfolio.items.map((brand, i) => (
                  <img
                    key={brand.id}
                    src={brand.imageUrl}
                    alt={brand.name}
                    width={36}
                    height={36}
                    decoding="async"
                    style={at(2420 + i * 80)}
                    className="hx-avatar h-7 w-7 sm:h-9 sm:w-9 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                ))}
              </div>
              <p style={at(2560, 440)} className="hx-fade text-[11px] sm:text-[13px] font-semibold text-slate-warm">
                {siteData.hero.founderProofText}
              </p>
            </div>
          </div>

          {/* Growth Engine story: below the CTAs on mobile, full-width row on desktop */}
          <div className="hx-fade min-w-0 lg:order-last lg:col-span-12" style={at(2700, 700)}>
            <GrowthStory onBookCall={onBookCall} />
          </div>

          {/* Mobile Executive Headline Ticker (Higher up above Growth Pipeline) */}
          <div className="lg:hidden -mx-4 sm:-mx-6">
            <HeadlineTicker />
          </div>

          <div className="hx-card lg:col-span-6">
            <LiveGrowthCommandCard />
          </div>
        </div>
      </div>
    </section>
  );
};
