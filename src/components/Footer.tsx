import React, { useRef, useState } from 'react';
import { ArrowRight, Clock, Mail, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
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

  return (
    <>
      <footer ref={footerRef} className="relative z-10 pb-24 pt-6 sm:pb-16 overflow-x-clip">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Dark Editorial Pre-Footer Banner (matches reference bottom CTA strip) */}
          <div className="zoom-stage-container prefooter-banner mb-14 rounded-3xl bg-ink px-6 py-8 sm:px-10 sm:py-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between shadow-editorial-lg">
            <div className="motion-left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {siteData.footer.ctaBannerTitle}{' '}
                <span className="text-blaze">{siteData.footer.ctaBannerHighlight}</span>{' '}
                {siteData.footer.ctaBannerSuffix}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-white/70">
                {siteData.footer.ctaBannerSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('#lead-form')}
              className="motion-right inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-blaze px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-blaze hover:bg-blaze-hover transition-colors"
            >
              <span>{siteData.footer.ctaBannerButton.replace(' →', '')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 border-t border-ink/10 pt-10">
            <div className="md:col-span-5">
              <img
                src={siteData.brand.logoUrl}
                alt={siteData.brand.logoAlt}
                loading="lazy"
                decoding="async"
                className="h-10 w-auto object-contain"
              />
              <p className="mt-4 font-display text-xl font-bold text-ink">
                {siteData.footer.proposition}
              </p>
              <p className="mt-2 max-w-sm text-xs sm:text-sm leading-relaxed text-slate-warm">
                {siteData.footer.description}
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blaze">
                {siteData.footer.quickLinksHeading}
              </p>
              <ul className="mt-3 space-y-0.5">
                {siteData.navigation.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.href);
                      }}
                      className="inline-flex min-h-[44px] items-center text-xs sm:text-sm font-medium text-slate-warm hover:text-ink transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
                  {siteData.footer.operationsHeading}
                </p>
                <div className="mt-3 space-y-2 text-xs sm:text-sm text-slate-warm">
                  <p className="font-medium text-ink">{siteData.brand.location}</p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-blaze" />
                    <span>{siteData.brand.workingHours}</span>
                  </p>
                  <div className="flex flex-col items-start gap-0.5 pt-1">
                    <a
                      href={`mailto:${siteData.brand.email}`}
                      className="inline-flex min-h-[34px] items-center gap-2 font-mono text-xs font-semibold text-blaze hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span>{siteData.brand.email}</span>
                    </a>
                    <a
                      href={`mailto:${siteData.brand.secondaryEmail}`}
                      className="inline-flex min-h-[30px] items-center gap-2 font-mono text-xs font-medium text-slate-warm hover:text-blaze hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      <span>{siteData.brand.secondaryEmail}</span>
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-muted">
                  {siteData.footer.legalHeading}
                </p>
                <div className="mt-1 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setPolicyModal('commercial')}
                    className="min-h-[44px] text-xs font-semibold text-slate-warm hover:text-ink underline-offset-4 hover:underline"
                  >
                    {siteData.footer.commercialLinkLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPolicyModal('privacy')}
                    className="min-h-[44px] text-xs font-semibold text-slate-warm hover:text-ink underline-offset-4 hover:underline"
                  >
                    {siteData.footer.privacyLinkLabel}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-ink/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-muted">
            <p>{siteData.footer.copyright}</p>
            <p className="font-semibold text-ink">{siteData.brand.domain}</p>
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
