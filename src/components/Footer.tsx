import React, { useRef, useState } from 'react';
import { ArrowRight, Clock, Mail, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
  useScrollReveal,
} from '../hooks/useScrollReveal';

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

  return (
    <>
      <footer ref={footerRef} className="relative z-10 pb-28 pt-6 sm:pb-16 overflow-x-clip">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Dark Editorial Pre-Footer Banner (matches reference bottom CTA strip) */}
          <div className="zoom-stage-container mobile-glint-sweep prefooter-banner mb-14 rounded-3xl bg-ink px-6 py-8 sm:px-10 sm:py-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between shadow-editorial-lg">
            <div className="motion-left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {siteData.footer.ctaBannerTitle}{' '}
                <span className="bg-gradient-to-r from-[#60A5FA] via-[#93C5FD] to-white bg-clip-text text-transparent">
                  {siteData.footer.ctaBannerHighlight}
                </span>{' '}
                {siteData.footer.ctaBannerSuffix}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-white/75">
                {siteData.footer.ctaBannerSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('#lead-form')}
              className="motion-right inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-blaze hover:opacity-95 active:translate-y-[2px] transition-all"
            >
              <span>{siteData.footer.ctaBannerButton.replace(' →', '')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="footer-grid grid grid-cols-1 gap-7 md:grid-cols-12 border-t border-ink/10 pt-8 sm:pt-10">
            <div className="footer-col-reveal md:col-span-5">
              <img
                src={siteData.brand.logoUrl}
                alt={siteData.brand.logoAlt}
                loading="lazy"
                decoding="async"
                className="h-9 sm:h-10 w-auto object-contain"
              />
              <p className="mt-3.5 font-display text-lg sm:text-xl font-bold text-ink">
                {siteData.footer.proposition}
              </p>
              <p className="mt-1.5 max-w-sm text-xs sm:text-sm leading-relaxed text-slate-warm">
                {siteData.footer.description}
              </p>
            </div>

            <div className="footer-col-reveal md:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blaze">
                {siteData.footer.quickLinksHeading}
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-1 sm:gap-0.5">
                {siteData.navigation.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.href);
                      }}
                      className="flex items-center justify-between rounded-xl border border-ink/8 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink shadow-xs hover:border-blaze/35 hover:text-blaze transition-colors sm:inline-flex sm:min-h-[38px] sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-1 sm:text-sm sm:font-medium sm:text-slate-warm sm:shadow-none sm:hover:text-ink"
                    >
                      <span>{link.label}</span>
                      <span className="text-blaze/60 sm:hidden" aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col-reveal md:col-span-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink mb-3">
                {siteData.footer.operationsHeading}
              </p>
              <div className="rounded-2xl border border-ink/8 bg-white p-4 shadow-xs space-y-3">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-ink">
                    {siteData.brand.location}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-slate-warm">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-blaze" />
                    <span>{siteData.brand.workingHours}</span>
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-ink/8 pt-3">
                  <a
                    href={`mailto:${siteData.brand.email}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-blaze-soft/60 px-3 py-2 font-mono text-xs font-semibold text-blaze hover:bg-blaze-soft transition-colors"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{siteData.brand.email}</span>
                    </span>
                    <span className="text-[11px] shrink-0" aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={`mailto:${siteData.brand.secondaryEmail}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 font-mono text-xs font-medium text-slate-warm hover:text-blaze transition-colors"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{siteData.brand.secondaryEmail}</span>
                    </span>
                    <span className="text-[11px] opacity-70 shrink-0" aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div data-keep-clear className="mt-7 border-t border-ink/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-muted">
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
