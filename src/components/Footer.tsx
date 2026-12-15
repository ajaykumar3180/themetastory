import React, { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { getWhatsAppNumber } from '../lib/submitLead';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
  useScrollReveal,
} from '../hooks/useScrollReveal';
import { WhatsAppLogoIcon } from './WhatsAppLauncher';

interface FooterProps {
  onNavigate: (href: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [policyModal, setPolicyModal] = useState<'commercial' | 'privacy' | null>(null);
  const footerRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  useEscapeKey(Boolean(policyModal), () => setPolicyModal(null));

  useDirectionalSplit(footerRef, reducedMotion, 32);
  useContainerZoomReveal(footerRef, reducedMotion);
  useScrollReveal(footerRef, reducedMotion, {
    selector: '.footer-col-reveal',
    triggerSelector: '.footer-grid',
    y: 18,
    scale: 0.98,
    stagger: 0.07,
    duration: 0.38,
  });

  const whatsappHref = `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(
    siteData.whatsappLauncher.prefilledMessage
  )}`;

  return (
    <>
      <footer
        ref={footerRef}
        className="relative z-10 bg-[#FAFAFC] pb-28 pt-8 sm:pb-14 sm:pt-10 overflow-x-clip"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6 sm:space-y-8">
          {/* Deep Navy Pre-Footer CTA Banner */}
          <div className="zoom-stage-container mobile-glint-sweep prefooter-banner rounded-[24px] bg-[#081B4B] px-6 py-7 sm:px-10 sm:py-9 flex flex-col gap-5 md:flex-row md:items-center md:justify-between shadow-[0_22px_54px_-22px_rgba(8,27,75,0.45)]">
            <div className="motion-left max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
                {siteData.footer.ctaBannerTitle}{' '}
                <span className="bg-gradient-to-r from-[#60A5FA] via-[#93C5FD] to-white bg-clip-text text-transparent">
                  {siteData.footer.ctaBannerHighlight}
                </span>{' '}
                {siteData.footer.ctaBannerSuffix}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                {siteData.footer.ctaBannerSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('#lead-form')}
              className="motion-right inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0A43B8] to-[#0066E6] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.06em] text-white shadow-blaze hover:opacity-95 active:translate-y-[1px] transition-all"
            >
              <span>{siteData.footer.ctaBannerButton.replace(' →', '')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Unified Architectural Footer Card */}
          <div className="rounded-[24px] border border-ink/8 bg-white p-5 sm:p-8 shadow-[0_18px_48px_-26px_rgba(8,27,75,0.12)]">
            <div className="footer-grid grid grid-cols-1 gap-7 md:grid-cols-12">
              {/* Column 1: Brand Lockup & Positioning */}
              <div className="footer-col-reveal md:col-span-5 flex flex-col justify-between gap-5">
                <div>
                  <img
                    src={siteData.brand.logoUrl}
                    alt={siteData.brand.logoAlt}
                    width={1824}
                    height={330}
                    loading="lazy"
                    decoding="async"
                    className="h-8 sm:h-9 w-auto object-contain"
                  />
                  <p className="mt-4 font-display text-lg sm:text-xl font-bold tracking-tight text-ink">
                    {siteData.footer.proposition}
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs sm:text-[13.5px] leading-relaxed text-slate-warm">
                    {siteData.footer.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#081B4B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0B235E] transition-colors"
                  >
                    <WhatsAppLogoIcon className="h-4 w-4 text-[#25D366]" />
                    <span>WhatsApp Desk</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/70" />
                  </a>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-ink/10 bg-[#FAFAFC] px-3 py-2 text-[11px] font-semibold text-slate-warm">
                    <MapPin className="h-3.5 w-3.5 text-blaze" />
                    <span>{siteData.brand.coverageBadge}</span>
                  </span>
                </div>
              </div>

              {/* Column 2: Clean Typographic Navigation */}
              <div className="footer-col-reveal md:col-span-3 border-t border-ink/8 pt-6 md:border-t-0 md:border-l md:border-ink/8 md:pl-7 md:pt-0">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-blaze">
                  {siteData.footer.quickLinksHeading}
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 md:grid-cols-1">
                  {siteData.navigation.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(link.href);
                        }}
                        className="group flex min-h-[38px] items-center justify-between border-b border-ink/6 py-1.5 text-xs sm:text-[13.5px] font-semibold text-ink/85 hover:text-blaze md:border-0 md:py-1 transition-colors"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-muted/70 group-hover:text-blaze group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all md:opacity-0 md:group-hover:opacity-100" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Operations & Direct Contact */}
              <div className="footer-col-reveal md:col-span-4 border-t border-ink/8 pt-6 md:border-t-0 md:border-l md:border-ink/8 md:pl-7 md:pt-0">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink">
                  {siteData.footer.operationsHeading}
                </p>

                <div className="mt-3 space-y-1">
                  <p className="text-xs sm:text-[13.5px] font-bold text-ink">
                    {siteData.brand.location}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-warm">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-blaze" />
                    <span>{siteData.brand.workingHours}</span>
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <a
                    href={`mailto:${siteData.brand.email}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-blaze/15 bg-[#F4F7FF] px-3 py-2.5 text-xs font-semibold text-ink hover:border-blaze/40 hover:text-blaze transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-blaze" />
                      <span className="truncate font-mono text-[11.5px]">
                        {siteData.brand.email}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blaze shadow-2xs">
                      Primary
                      <ArrowUpRight className="h-2.5 w-2.5" />
                    </span>
                  </a>

                  <a
                    href={`mailto:${siteData.brand.secondaryEmail}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-[#FAFAFC] px-3 py-2.5 text-xs font-medium text-ink/85 hover:border-blaze/35 hover:text-blaze transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-muted group-hover:text-blaze transition-colors" />
                      <span className="truncate font-mono text-[11.5px]">
                        {siteData.brand.secondaryEmail}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-muted group-hover:text-blaze">
                      Business
                      <ArrowUpRight className="h-2.5 w-2.5" />
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Integrated Legal & Copyright Strip */}
            <div
              data-keep-clear
              className="mt-7 border-t border-ink/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-muted"
            >
              <p className="text-center sm:text-left">{siteData.footer.copyright}</p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setPolicyModal('commercial')}
                  className="font-semibold text-slate-warm hover:text-ink underline-offset-4 hover:underline"
                >
                  {siteData.footer.commercialLinkLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setPolicyModal('privacy')}
                  className="font-semibold text-slate-warm hover:text-ink underline-offset-4 hover:underline"
                >
                  {siteData.footer.privacyLinkLabel}
                </button>
                <span className="hidden sm:inline text-ink/20">·</span>
                <p className="font-semibold text-ink">{siteData.brand.domain}</p>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {policyModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-ink/55 backdrop-blur-sm"
        >
          <div className="editorial-card relative w-full max-w-md rounded-3xl p-6">
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              aria-label={siteData.footer.closePolicyLabel}
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-canvas text-ink hover:border-blaze"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-display text-xl font-bold text-ink">
              {policyModal === 'commercial'
                ? siteData.footer.commercialLinkLabel
                : siteData.footer.privacyLinkLabel}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-warm">
              {policyModal === 'commercial'
                ? siteData.footer.commercialPolicyText
                : siteData.footer.privacyPolicyText}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="mt-6 min-h-[44px] w-full rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white hover:bg-blaze transition-colors"
            >
              {siteData.footer.closePolicyLabel}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
