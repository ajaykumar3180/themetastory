import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { WhatsAppLauncher } from './WhatsAppLauncher';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface HeaderProps {
  onBookCall: () => void;
  onNavigate: (href: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onBookCall, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [showMobileTopBtn, setShowMobileTopBtn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setShowMobileTopBtn(y > 240);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEscapeKey(mobileOpen, () => setMobileOpen(false));

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen || !drawerRef.current || reducedMotion) return;

    drawerRef.current.animate(
      [
        { opacity: 0.5, clipPath: 'inset(0% 0% 100% 0%)' },
        { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
    );
  }, [mobileOpen, reducedMotion]);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <>
      {/* Full-Width Edge-to-Edge Navbar (Static on Mobile | Solid Full-Width Fixed on Desktop) */}
      <header
        className={`relative lg:fixed lg:inset-x-0 lg:top-0 z-50 w-full border-b border-ink/10 bg-white transition-shadow duration-200 ${
          scrolled
            ? 'shadow-[0_4px_24px_-8px_rgba(25,11,40,0.12)]'
            : ''
        }`}
      >
        {/* Desktop Full-Width Navbar Container */}
        <div className="hidden lg:flex mx-auto max-w-6xl px-6 h-[68px] items-center justify-between">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#top');
            }}
            className="flex items-center py-1 group shrink-0"
          >
            <span className="sr-only">{siteData.brand.wordmark}</span>
            <img
              src={siteData.brand.logoUrl}
              alt={siteData.brand.logoAlt}
              className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {siteData.navigation.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="rounded-full px-3.5 py-2 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-ink/85 hover:text-blaze hover:bg-blaze-soft/50 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <WhatsAppLauncher showLabel className="h-9 px-3.5" />

            <button
              type="button"
              onClick={onBookCall}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00] pl-4 pr-1.5 text-xs font-bold tracking-wide text-white shadow-sm hover:opacity-95 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
            >
              <span>{siteData.navigation.desktopCta}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-blaze">
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Static Top Navbar (clean, non-blocking while scrolling) */}
        <div className="flex lg:hidden mx-auto max-w-6xl px-4 h-[60px] items-center justify-between">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#top');
            }}
            className="flex items-center py-1"
          >
            <span className="sr-only">{siteData.brand.wordmark}</span>
            <img
              src={siteData.brand.logoUrl}
              alt={siteData.brand.logoAlt}
              className="h-7 w-auto object-contain"
            />
          </a>

          <div className="flex items-center gap-1.5">
            <WhatsAppLauncher className="h-9 w-9" />

            <button
              type="button"
              onClick={onBookCall}
              className="inline-flex h-9 items-center gap-1 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00] px-3.5 text-[11px] font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <span>{siteData.navigation.mobileCta}</span>
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={siteData.navigation.mobileMenuOpenAriaLabel}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/12 bg-canvas-soft/60 text-ink hover:border-blaze hover:text-blaze transition-colors"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Back-to-Top Button (Visible only on scroll down so mobile stays uncluttered) */}
      {showMobileTopBtn && (
        <button
          type="button"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reducedMotion ? 'auto' : 'smooth',
            })
          }
          aria-label="Back to top"
          className="fixed left-3.5 bottom-4 z-40 lg:hidden inline-flex h-10 items-center gap-1.5 rounded-full border border-blaze/30 bg-white/95 backdrop-blur-md px-3.5 text-[11px] font-bold text-ink shadow-[0_10px_28px_-6px_rgba(25,11,40,0.24)] hover:border-blaze hover:text-blaze transition-all"
        >
          <ArrowUp className="h-3.5 w-3.5 text-blaze stroke-[2.5]" />
          <span>Top</span>
        </button>
      )}

      {/* Mobile Editorial Drawer Menu */}
      {mobileOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#FAF8FC] px-6 py-6 lg:hidden"
        >
          <div className="flex items-center justify-between">
            <img
              src={siteData.brand.logoUrl}
              alt={siteData.brand.logoAlt}
              className="h-8 w-auto object-contain"
            />

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={siteData.navigation.mobileMenuCloseAriaLabel}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/12 bg-white text-ink hover:bg-blaze hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="my-auto flex flex-col gap-1">
            {siteData.navigation.links.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className="mobile-stagger-item group flex min-h-[50px] items-baseline justify-between border-b border-ink/10 py-3"
              >
                <span className="font-sans text-2xl font-black tracking-tight text-ink group-hover:text-blaze transition-colors">
                  {link.label}
                </span>
                <span className="font-mono text-xs font-bold text-blaze">
                  0{index + 1}
                </span>
              </a>
            ))}
          </nav>

          <div className="mobile-stagger-item space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookCall();
              }}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blaze to-[#FF6B00] py-3.5 text-sm font-bold text-white shadow-blaze"
            >
              <span>{siteData.navigation.desktopCta}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.3]" />
            </button>
            <p className="text-center text-xs font-medium text-slate-warm">
              {siteData.navigation.mobileDrawerFooter}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
