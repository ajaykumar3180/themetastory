import React, { useRef } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, XCircle } from 'lucide-react';
import { siteData } from '../data/siteData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useDirectionalSplit,
  useScrollReveal,
} from '../hooks/useScrollReveal';

export const AgencyComparison: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 20);
  useScrollReveal(sectionRef, reducedMotion, {
    selector: '.comparison-card-reveal',
    y: 16,
    duration: 0.34,
  });
  useScrollReveal(sectionRef, reducedMotion, {
    selector: '.comparison-row-reveal',
    triggerSelector: '.comparison-card-reveal',
    y: 16,
    scale: 0.98,
    stagger: 0.055,
    duration: 0.38,
  });

  const rows = siteData.comparison.rows;

  return (
    <section
      ref={sectionRef}
      className="relative py-12 sm:py-16 border-b border-ink/8 bg-[#FAF8FC] font-sans overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Graphic Poster Card Inspired by High-Impact Visual Comparison */}
        <div className="comparison-card-reveal relative overflow-hidden rounded-[32px] border border-ink/10 bg-white px-5 pt-9 pb-7 sm:px-10 sm:pt-12 sm:pb-8 shadow-editorial-lg">
          {/* Subtle Corner Studio Facet Polygons */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rotate-12 bg-gradient-to-bl from-blaze-soft/75 to-transparent rounded-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 -rotate-12 bg-gradient-to-tr from-[#FFF3EB]/85 to-transparent rounded-3xl"
          />

          {/* Top Graphic Headline Lockup */}
          <div className="relative z-10 text-center">
            <p className="font-sans text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-slate-warm">
              {siteData.comparison.eyebrow}
            </p>

            {/* Playful Graphic Headline */}
            <div className="mt-2 inline-flex flex-col items-center">
              <div className="relative inline-flex items-center justify-center gap-1.5 sm:gap-2">
                <span
                  aria-hidden="true"
                  className="hidden sm:block text-blaze text-xl font-black -translate-y-4 -rotate-12 select-none"
                >
                  ✦
                </span>
                <h2 className="font-sans text-[2.25rem] sm:text-5xl lg:text-[3.25rem] font-black tracking-[-0.035em] text-ink leading-none uppercase">
                  WHY F
                  <span className="inline-flex h-8 w-8 sm:h-11 sm:w-11 mx-0.5 align-middle items-center justify-center rounded-full border-[3.5px] sm:border-[4.5px] border-ink bg-white">
                    <span className="h-3.5 w-3.5 sm:h-5 sm:w-5 rounded-full bg-gradient-to-tr from-blaze to-[#143CB8] ring-2 ring-ink" />
                  </span>
                  UNDERS SWITCH?
                </h2>
                <span
                  aria-hidden="true"
                  className="hidden sm:block text-[#FF6B00] text-xl font-black translate-y-2 rotate-12 select-none"
                >
                  ✦
                </span>
              </div>

              <p className="mt-2.5 max-w-lg text-xs sm:text-sm text-slate-warm leading-relaxed">
                {siteData.comparison.subtitle}
              </p>

              {/* Center Featured Bridge Pill */}
              <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blaze to-[#143CB8] px-5 py-2 text-xs sm:text-[13px] font-black uppercase tracking-wider text-white shadow-blaze">
                <span>Built For Real CM2 Profit</span>
              </div>
            </div>
          </div>

          {/* DESKTOP 3-COLUMN VISUAL INFOGRAPHIC STAGE (Left Wins | Center Strategist | Right Old Agencies) */}
          <div className="relative z-10 mt-8 hidden lg:grid lg:grid-cols-12 items-end gap-4">
            {/* LEFT WING: THE META STORY (Right-aligned facing the presenter) */}
            <div className="motion-left lg:col-span-4 pb-10 text-right">
              <div className="mb-5 inline-flex flex-col items-end">
                <h3 className="font-sans text-xl font-black tracking-tight text-ink uppercase">
                  {siteData.comparison.columns.theMetaStory}
                </h3>
                <span className="mt-1 h-1 w-14 rounded-full bg-gradient-to-r from-blaze to-[#143CB8]" />
              </div>

              <ul className="space-y-4">
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="comparison-row-reveal flex items-start justify-end gap-3"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-ink leading-snug">
                        {row.criterion}
                      </p>
                      <p className="text-[11.5px] text-slate-warm leading-snug">
                        {row.theMetaStory}
                      </p>
                    </div>
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blaze text-white shadow-sm">
                      <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CENTER PRESENTER CUTOUT */}
            <div className="lg:col-span-4 relative flex flex-col items-center justify-end">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(1,30,124,0.16)_0%,rgba(255,107,0,0.08)_55%,transparent_75%)] blur-xl"
              />
              <img
                src="/images/hero-founder-cutout.png"
                alt="The Meta Story Growth Strategist"
                loading="lazy"
                decoding="async"
                className="relative z-10 h-[330px] w-auto object-contain drop-shadow-[0_18px_32px_rgba(25,11,40,0.2)]"
              />
            </div>

            {/* RIGHT WING: TYPICAL AGENCIES (Left-aligned facing away) */}
            <div className="motion-right lg:col-span-4 pb-10 text-left">
              <div className="mb-5 inline-flex flex-col items-start">
                <h3 className="font-sans text-xl font-black tracking-tight text-slate-warm uppercase">
                  {siteData.comparison.columns.typicalAgency}
                </h3>
                <span className="mt-1 h-1 w-14 rounded-full bg-ink/15" />
              </div>

              <ul className="space-y-4">
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="comparison-row-reveal flex items-start justify-start gap-3"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-crimson-soft text-crimson border border-crimson/20">
                      <XCircle className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold text-ink/85 leading-snug">
                        {row.typicalAgency}
                      </p>
                      <p className="text-[11.5px] text-slate-muted leading-snug">
                        {row.criterion}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* MOBILE / TABLET CLEAN STACKED INFOGRAPHIC STAGE */}
          <div className="relative z-10 mt-6 lg:hidden space-y-6">
            <div className="flex justify-center">
              <img
                src="/images/hero-founder-cutout.png"
                alt="The Meta Story Growth Strategist"
                loading="lazy"
                decoding="async"
                className="h-48 w-auto object-contain drop-shadow-[0_14px_24px_rgba(25,11,40,0.18)]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mobile The Meta Story Card */}
              <div className="rounded-2xl border border-blaze/25 bg-blaze-soft/35 p-5">
                <h3 className="font-sans text-base font-black uppercase tracking-wide text-blaze">
                  {siteData.comparison.columns.theMetaStory}
                </h3>
                <ul className="mt-3.5 space-y-3">
                  {rows.map((row) => (
                    <li key={row.id} className="comparison-row-reveal flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blaze" />
                      <div>
                        <p className="text-xs font-bold text-ink">{row.criterion}</p>
                        <p className="text-[11px] text-slate-warm">{row.theMetaStory}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mobile Typical Agencies Card */}
              <div className="rounded-2xl border border-ink/10 bg-canvas-soft/60 p-5">
                <h3 className="font-sans text-base font-black uppercase tracking-wide text-slate-warm">
                  {siteData.comparison.columns.typicalAgency}
                </h3>
                <ul className="mt-3.5 space-y-3">
                  {rows.map((row) => (
                    <li key={row.id} className="comparison-row-reveal flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                      <div>
                        <p className="text-xs font-bold text-ink/85">{row.typicalAgency}</p>
                        <p className="text-[11px] text-slate-muted">{row.criterion}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Graphic Anchor Pills (Matching Poster Layout) */}
          <div className="relative z-20 mt-4 pt-4 border-t border-ink/8 flex flex-wrap items-center justify-between gap-3">
            <a
              href={`mailto:${siteData.brand.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-blaze/35 bg-white px-4 py-1.5 font-sans text-xs font-semibold text-ink shadow-sm hover:border-blaze hover:text-blaze transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-blaze" />
              <span>{siteData.brand.email}</span>
            </a>

            <a
              href="#lead-form"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blaze to-[#143CB8] px-5 py-2 font-sans text-xs font-bold text-white shadow-blaze hover:opacity-95 transition-opacity"
            >
              <span>Connect Now</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
