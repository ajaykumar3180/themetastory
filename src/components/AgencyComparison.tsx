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
        <div className="comparison-card-reveal relative overflow-hidden rounded-[24px] sm:rounded-[32px] border border-ink/10 bg-white px-4 pt-7 pb-6 sm:px-10 sm:pt-12 sm:pb-8 shadow-editorial-lg">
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
            <div className="mt-2 flex flex-col items-center">
              <div className="relative inline-flex items-center justify-center gap-1.5 sm:gap-2">
                <span
                  aria-hidden="true"
                  className="hidden sm:block text-blaze text-xl font-black -translate-y-4 -rotate-12 select-none"
                >
                  ✦
                </span>
                <h2
                  aria-label="Why Founders Switch?"
                  className="font-display text-[1.9rem] sm:text-5xl lg:text-[3.25rem] font-black tracking-[-0.025em] text-ink leading-[1.06] uppercase"
                >
                  <span aria-hidden="true" className="inline-flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-1">
                    <span className="whitespace-nowrap">WHY</span>
                    <span className="inline-flex items-center whitespace-nowrap">
                      F
                      <span className="mx-[0.04em] inline-flex h-[0.76em] w-[0.76em] items-center justify-center rounded-full border-[3px] sm:border-[4.5px] border-ink bg-white">
                        <span className="h-[0.36em] w-[0.36em] rounded-full bg-gradient-to-tr from-blaze to-[#0077ED] ring-[1.5px] sm:ring-2 ring-ink" />
                      </span>
                      UNDERS
                    </span>
                    <span className="whitespace-nowrap">SWITCH?</span>
                  </span>
                </h2>
                <span
                  aria-hidden="true"
                  className="hidden sm:block text-[#FF6B00] text-xl font-black translate-y-2 rotate-12 select-none"
                >
                  ✦
                </span>
              </div>

              <p className="mt-3 max-w-lg text-xs sm:text-sm text-slate-warm leading-relaxed">
                {siteData.comparison.subtitle}
              </p>

              {/* Center Featured Bridge Pill */}
              <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#081B4B] via-[#0A43B8] to-[#0066E6] px-4 sm:px-5 py-2 text-[11px] sm:text-[13px] font-black uppercase tracking-wider text-white shadow-blaze">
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
                <span className="mt-1 h-1 w-14 rounded-full bg-gradient-to-r from-blaze to-[#0077ED]" />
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
          <div className="relative z-10 mt-6 lg:hidden space-y-5">
            <div className="relative flex justify-center pt-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(1,30,124,0.16)_0%,rgba(255,107,0,0.08)_60%,transparent_80%)] blur-lg"
              />
              <img
                src="/images/hero-founder-cutout.png"
                alt="The Meta Story Growth Strategist"
                width={326}
                height={480}
                loading="lazy"
                decoding="async"
                className="relative z-10 h-44 w-auto object-contain drop-shadow-[0_14px_24px_rgba(25,11,40,0.18)]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mobile The Meta Story Card (Deep Navy Signature Surface) */}
              <div className="rounded-2xl border border-[#081B4B] bg-[#081B4B] p-4 sm:p-5 text-white shadow-[0_18px_40px_-20px_rgba(8,27,75,0.45)]">
                <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3">
                  <h3 className="font-display text-base font-black uppercase tracking-wide text-white">
                    {siteData.comparison.columns.theMetaStory}
                  </h3>
                  <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#93C5FD]">
                    CM2 First
                  </span>
                </div>
                <ul className="mt-3.5 space-y-3">
                  {rows.map((row) => (
                    <li key={row.id} className="comparison-row-reveal flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                      <div>
                        <p className="text-xs font-bold text-white leading-snug">{row.criterion}</p>
                        <p className="text-[11px] text-white/75 leading-snug">{row.theMetaStory}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mobile Typical Agencies Card */}
              <div className="rounded-2xl border border-ink/10 bg-[#FAFAFC] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 border-b border-ink/8 pb-3">
                  <h3 className="font-display text-base font-black uppercase tracking-wide text-slate-warm">
                    {siteData.comparison.columns.typicalAgency}
                  </h3>
                  <span className="rounded-full bg-crimson-soft px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-crimson">
                    Legacy Model
                  </span>
                </div>
                <ul className="mt-3.5 space-y-3">
                  {rows.map((row) => (
                    <li key={row.id} className="comparison-row-reveal flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                      <div>
                        <p className="text-xs font-bold text-ink/85 leading-snug">{row.typicalAgency}</p>
                        <p className="text-[11px] text-slate-muted leading-snug">{row.criterion}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Graphic Anchor Pills (Matching Poster Layout) */}
          <div className="relative z-20 mt-5 pt-4 border-t border-ink/8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-2">
              <a
                href={`mailto:${siteData.brand.email}`}
                className="inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl sm:rounded-full border border-blaze/25 bg-[#F4F7FF] sm:bg-white px-3.5 py-2 sm:py-1.5 font-mono text-[11.5px] font-semibold text-ink shadow-xs hover:border-blaze hover:text-blaze transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-blaze" />
                <span className="truncate">{siteData.brand.email}</span>
              </a>
              <a
                href={`mailto:${siteData.brand.secondaryEmail}`}
                className="inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl sm:rounded-full border border-ink/12 bg-[#FAFAFC] sm:bg-white px-3.5 py-2 sm:py-1.5 font-mono text-[11.5px] font-medium text-slate-warm shadow-xs hover:border-blaze hover:text-blaze transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-muted" />
                <span className="truncate">{siteData.brand.secondaryEmail}</span>
              </a>
            </div>

            <a
              href="#lead-form"
              className="inline-flex min-h-[44px] sm:min-h-0 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl sm:rounded-full bg-gradient-to-r from-[#081B4B] via-[#011E7C] to-[#0A43B8] px-5 py-2.5 sm:py-2 font-sans text-xs font-bold uppercase tracking-wider text-white shadow-blaze hover:opacity-95 transition-opacity"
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
