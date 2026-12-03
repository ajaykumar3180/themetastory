import React from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { siteData } from '../data/siteData';
import { LiveGrowthCommandCard } from './LiveGrowthCommandCard';

interface HeroProps {
  onBookCall: () => void;
  onScrollToPnl: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onBookCall, onScrollToPnl }) => {
  const topRightSticker = siteData.hero.floatingStickers[0];
  const bottomLeftSticker = siteData.hero.floatingStickers[1];

  return (
    <section
      id="top"
      className="relative pt-10 pb-10 sm:pt-12 sm:pb-14 lg:pt-28 lg:pb-16 overflow-hidden"
    >
      {/* Perspective Floor Surge + Kinetic Launch Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="hero-anim-floor absolute inset-x-[-25%] top-[56%] h-[500px] perspective-grid-floor" />
        <div className="hero-anim-burst absolute left-1/2 top-16 -translate-x-1/2 h-72 w-[540px] rounded-full bg-gradient-to-r from-blaze/25 via-[#FF4D94]/15 to-[#FF6B00]/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Bold Agency Headline Zone */}
        <div className="relative mx-auto max-w-5xl text-center">
          <div className="hero-anim-eyebrow inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-1.5 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-blaze" />
            <span className="text-[11px] font-black tracking-[0.14em] text-ink uppercase">
              {siteData.hero.eyebrow}
            </span>
          </div>

          {/* Floating Transparent Studio Founder Cutout — Top Left (Desktop/Tablet) */}
          <div className="hero-anim-sticker-left hidden md:flex flex-col items-center absolute -left-2 lg:left-2 top-0 z-20 pointer-events-none select-none">
            <div className="relative flex items-end justify-center">
              <span
                aria-hidden="true"
                className="absolute bottom-2 h-24 w-24 lg:h-28 lg:w-28 rounded-full bg-gradient-to-tr from-blaze/25 to-[#FF6B00]/25 border border-blaze/25"
              />
              <img
                src="/images/hero-founder-cutout.png"
                alt="The Meta Story Growth Strategist"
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
          <div className="hero-anim-sticker-right hidden md:flex items-center gap-2.5 absolute -right-2 lg:right-4 top-6 rotate-[5deg] rounded-2xl border border-ink/10 bg-white px-3.5 py-2.5 shadow-sticker z-20">
            <img
              src={topRightSticker.avatar}
              alt={topRightSticker.handle}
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
              className="hero-anim-arrow"
              d="M12 10 C 42 4, 66 20, 58 46 M58 46 L46 39 M58 46 L68 37"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* H1 Headline: 3D Kinetic Perspective Slam (Never opacity: 0 for green LCP) */}
          <h1 className="mt-6 font-display text-[2.75rem] leading-[0.94] sm:text-7xl lg:text-[5.25rem] font-black tracking-[-0.04em] uppercase text-ink">
            {siteData.hero.headlineLines.map((line, index) => (
              <span key={line} className="hero-line-mask">
                <span
                  className={`hero-line-inner hero-anim-line-${Math.min(index, 2)} ${
                    index === 1 ? 'text-blaze' : 'text-ink'
                  }`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          {/* Floating Proof Sticker — Bottom Left (Desktop/Tablet) */}
          <div className="hero-anim-sticker-left hidden md:flex items-center gap-2.5 absolute -left-2 lg:left-6 -bottom-4 -rotate-[5deg] rounded-2xl border border-ink/10 bg-white px-3.5 py-2.5 shadow-sticker z-20">
            <img
              src={bottomLeftSticker.avatar}
              alt={bottomLeftSticker.handle}
              className="h-9 w-9 rounded-xl object-cover"
            />
            <div className="text-left">
              <p className="text-[11px] font-black text-ink">{bottomLeftSticker.handle}</p>
              <p className="text-[10px] font-bold text-[#FF6B00]">{bottomLeftSticker.metric}</p>
            </div>
          </div>

          {/* Mobile Proof Stickers Row (clean 2-up, zero overlap on 375px) */}
          <div className="mt-5 flex md:hidden flex-wrap justify-center gap-2.5">
            {siteData.hero.floatingStickers.slice(0, 2).map((sticker, idx) => (
              <div
                key={sticker.id}
                className={`hero-sticker flex items-center gap-2 rounded-2xl border border-ink/10 bg-white px-3 py-2 shadow-sticker ${
                  idx === 0 ? '-rotate-2' : 'rotate-2'
                }`}
              >
                <img
                  src={sticker.avatar}
                  alt={sticker.handle}
                  className="h-7 w-7 rounded-lg object-cover"
                />
                <div className="text-left">
                  <p className="text-[10px] font-black text-ink">{sticker.handle}</p>
                  <p className="text-[10px] font-bold text-blaze">{sticker.metric}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lower Hero Split Row: CTAs + Brand Proof Left | Growth Command Right */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="hero-anim-split-left lg:col-span-6 text-left">
            <p className="text-base sm:text-[1.15rem] leading-relaxed font-medium text-ink/85 max-w-xl">
              {siteData.hero.subheadline}
            </p>

            <div className="mt-7 flex flex-col sm:flex-row sm:items-start gap-3.5">
              <div className="flex flex-col items-start">
                <button
                  type="button"
                  onClick={onBookCall}
                  className="inline-flex min-h-[52px] whitespace-nowrap w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-blaze pl-6 pr-2.5 py-2 text-sm font-bold text-white shadow-blaze transition-colors duration-200 hover:bg-blaze-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                >
                  <span>{siteData.hero.primaryCta}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-blaze">
                    <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
                  </span>
                </button>

                <p className="mt-2.5 flex items-start gap-1.5 max-w-xs text-xs leading-snug text-slate-warm">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blaze mt-0.5" />
                  <span>{siteData.hero.primaryCtaMicroCopy}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={onScrollToPnl}
                className="inline-flex min-h-[52px] whitespace-nowrap w-full sm:w-auto items-center justify-center rounded-full border-2 border-ink/15 bg-white px-6 py-3 text-sm font-bold text-ink hover:border-blaze hover:text-blaze transition-colors"
              >
                {siteData.hero.secondaryCta}
              </button>
            </div>

            {/* Founder Proof Strip with Real Brand Avatars */}
            <div className="mt-7 flex items-center gap-3.5">
              <div className="flex -space-x-2.5 shrink-0">
                {siteData.brandPortfolio.items.map((brand) => (
                  <img
                    key={brand.id}
                    src={brand.imageUrl}
                    alt={brand.name}
                    className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                ))}
              </div>
              <p className="text-xs sm:text-[13px] font-semibold text-slate-warm">
                {siteData.hero.founderProofText}
              </p>
            </div>
          </div>

          <div className="hero-anim-portal-card lg:col-span-6">
            <LiveGrowthCommandCard />
          </div>
        </div>
      </div>
    </section>
  );
};
