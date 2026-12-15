import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Calendar, Film, Home, Layers, Menu, Tag, X } from 'lucide-react';
import { siteData } from '../data/siteData';
import { WhatsAppLauncher } from './WhatsAppLauncher';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useScrollActiveSection,
  useSlidingPillIndicator,
} from '../hooks/useScrollReveal';

const DOCK_SECTIONS = ['top', 'services', 'studio', 'pricing', 'lead-form'] as const;

const MOBILE_DOCK_ITEMS: Array<{
  id: (typeof DOCK_SECTIONS)[number];
  href: string;
  label: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'top', href: '#top', label: 'Home', Icon: Home },
  { id: 'services', href: '#services', label: 'Sprints', Icon: Layers },
  { id: 'studio', href: '#studio', label: 'Reels', Icon: Film },
  { id: 'pricing', href: '#pricing', label: 'Plans', Icon: Tag },
  { id: 'lead-form', href: '#lead-form', label: 'Book', Icon: Calendar },
];

interface HeaderProps {
  onBookCall: () => void;
  onNavigate: (href: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onBookCall, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [manualDockId, setManualDockId] = useState<string | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const dockListRef = useRef<HTMLDivElement>(null);
  const dockPillRef = useRef<HTMLSpanElement>(null);
  const lockTimerRef = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const scrollActiveSection = useScrollActiveSection(DOCK_SECTIONS);
  const activeSection = manualDockId ?? scrollActiveSection;

  useSlidingPillIndicator(dockListRef, dockPillRef, activeSection, reducedMotion, 520);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastScrolled = window.scrollY > 20;
    setScrolled(lastScrolled);

    const update = () => {
      rafId = 0;
      const next = window.scrollY > 20;
      if (next !== lastScrolled) {
        lastScrolled = next;
        setScrolled(next);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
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
      {/* Full-Width Edge-to-Edge Navbar (Compact Sticky Mobile | Solid Full-Width Fixed Desktop) */}
      <header
        className={`sticky top-0 lg:fixed lg:inset-x-0 lg:top-0 z-50 w-full border-b border-ink/10 bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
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
              width={1824}
              height={330}
              decoding="async"
              fetchPriority="high"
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
              className="inline-flex h-9 items-center gap-2 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] pl-4 pr-1.5 text-xs font-bold tracking-wide text-white shadow-blaze hover:opacity-95 active:translate-y-[1px] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <span>{siteData.navigation.desktopCta}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-blaze ring-1 ring-[#D4AF37]/45">
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Sticky Top Navbar (always reachable, zero bottom-left text overlap) */}
        <div className="flex lg:hidden mx-auto max-w-6xl px-4 h-[56px] items-center justify-between">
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
              width={1824}
              height={330}
              decoding="async"
              fetchPriority="high"
              className="h-7 w-auto object-contain"
            />
          </a>

          <div className="flex items-center gap-1.5">
            <WhatsAppLauncher className="h-9 w-9" />

            <button
              type="button"
              onClick={onBookCall}
              className="inline-flex h-9 items-center gap-1 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] px-3.5 text-[11px] font-bold text-white shadow-blaze hover:opacity-95 active:translate-y-[1px] transition-all"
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

      {/* Native Mobile App-Shell Floating Bottom Glass Dock with Sliding Cobalt/Sapphire Pill */}
      {!mobileOpen && (
        <nav
          aria-label="Mobile quick dock"
          className="dock fixed inset-x-3 z-40 lg:hidden mx-auto max-w-[390px]"
        >
          <div
            ref={dockListRef}
            className="app-dock-glass relative grid grid-cols-5 gap-1 rounded-full p-1"
          >
            <span
              ref={dockPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] shadow-[0_3px_0_0_#E5B946,0_6px_14px_-4px_rgba(10,67,184,0.35)] opacity-0"
            />
            {MOBILE_DOCK_ITEMS.map(({ id, href, label, Icon }) => {
              const active = activeSection === id;
              return (
                <a
                  key={id}
                  href={href}
                  data-tab-active={active ? 'true' : 'false'}
                  onClick={(e) => {
                    e.preventDefault();
                    setManualDockId(id);
                    if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
                    lockTimerRef.current = window.setTimeout(() => {
                      setManualDockId(null);
                    }, 950);
                    onNavigate(href);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`dock-item relative z-10 flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-full text-[10px] font-bold ${
                    active
                      ? 'text-white'
                      : 'text-slate-warm hover:text-ink'
                  }`}
                >
                  <Icon className="dock-icon h-4 w-4 stroke-[2.2]" />
                  <span className="leading-none">{label}</span>
                </a>
              );
            })}
          </div>
        </nav>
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
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] py-3.5 text-sm font-bold text-white shadow-blaze"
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
