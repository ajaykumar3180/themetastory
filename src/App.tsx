import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProofStrip } from './components/ProofStrip';
import { useLenisScroll } from './hooks/useLenisScroll';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { siteData } from './data/siteData';
import { startBackgroundVideoWarmup } from './lib/videoWarmup';

const BrandPortfolio = lazy(() =>
  import('./components/BrandPortfolio').then((m) => ({ default: m.BrandPortfolio }))
);
const ReelShowcase = lazy(() =>
  import('./components/ReelShowcase').then((m) => ({ default: m.ReelShowcase }))
);
const PnlCalculator = lazy(() =>
  import('./components/PnlCalculator').then((m) => ({ default: m.PnlCalculator }))
);
const OperatingSystem = lazy(() =>
  import('./components/OperatingSystem').then((m) => ({ default: m.OperatingSystem }))
);
const PricingMatrix = lazy(() =>
  import('./components/PricingMatrix').then((m) => ({ default: m.PricingMatrix }))
);
const AgencyComparison = lazy(() =>
  import('./components/AgencyComparison').then((m) => ({ default: m.AgencyComparison }))
);
const FaqAccordion = lazy(() =>
  import('./components/FaqAccordion').then((m) => ({ default: m.FaqAccordion }))
);
const LeadFormSection = lazy(() =>
  import('./components/LeadFormSection').then((m) => ({ default: m.LeadFormSection }))
);
const Footer = lazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);
const GrowthAIAgent = lazy(() =>
  import('./components/GrowthAIAgent').then((m) => ({ default: m.GrowthAIAgent }))
);
const BrandFilmModal = lazy(() =>
  import('./components/BrandFilmModal').then((m) => ({ default: m.BrandFilmModal }))
);

export function App() {
  const [selectedPackage, setSelectedPackage] = useState<string>(
    siteData.leadForm.defaultPackage
  );
  const [faqPromptRequest, setFaqPromptRequest] = useState<{
    text: string;
    seq: number;
  } | null>(null);
  const [showBrandFilm, setShowBrandFilm] = useState(false);
  const [mountAssistant, setMountAssistant] = useState(false);
  const brandFilmHandledRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollTo } = useLenisScroll(reducedMotion);

  const markBrandFilmSeen = useCallback(() => {
    brandFilmHandledRef.current = true;
  }, []);

  // Defer floating AI assistant hydration slightly so initial Hero FCP/LCP stay unblocked
  useEffect(() => {
    const timer = window.setTimeout(() => setMountAssistant(true), 650);
    return () => window.clearTimeout(timer);
  }, []);

  // Pop open the brand film once per page load (including on refresh) when the visitor starts scrolling
  useEffect(() => {
    const handleFirstScroll = () => {
      if (brandFilmHandledRef.current) return;
      if (window.scrollY >= 24) {
        markBrandFilmSeen();
        setShowBrandFilm(true);
        window.removeEventListener('scroll', handleFirstScroll);
      }
    };

    window.addEventListener('scroll', handleFirstScroll, { passive: true });
    const warmupFallback = window.setTimeout(() => {
      startBackgroundVideoWarmup();
    }, 1400);
    return () => {
      window.removeEventListener('scroll', handleFirstScroll);
      window.clearTimeout(warmupFallback);
    };
  }, [markBrandFilmSeen]);

  // Zero-overhead passive scroll hairline synced via rAF without GSAP overhead
  useEffect(() => {
    if (reducedMotion || !progressBarRef.current) return;
    let rafId = 0;

    const updateBar = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${pct})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateBar);
    };

    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleNavigate = useCallback(
    (href: string) => {
      markBrandFilmSeen();
      scrollTo(href);
    },
    [markBrandFilmSeen, scrollTo]
  );

  const handleBookCall = useCallback(() => {
    markBrandFilmSeen();
    scrollTo('#lead-form');
    window.setTimeout(() => {
      document.getElementById('lead-fullname')?.focus({ preventScroll: true });
    }, 380);
  }, [markBrandFilmSeen, scrollTo]);

  const handleSelectPackage = useCallback(
    (packageName: string) => {
      markBrandFilmSeen();
      setSelectedPackage(packageName);
      scrollTo('#lead-form');
    },
    [markBrandFilmSeen, scrollTo]
  );

  const handleCloseBrandFilm = useCallback(() => {
    setShowBrandFilm(false);
  }, []);

  const handleBookFromFilm = useCallback(() => {
    setShowBrandFilm(false);
    window.setTimeout(() => {
      handleBookCall();
    }, 60);
  }, [handleBookCall]);

  return (
    <div className="relative min-h-screen bg-canvas text-ink overflow-x-clip">
      {/* Lightweight Scroll Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-ink/5"
      >
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-gradient-to-r from-blaze via-[#0077ED] to-[#00A8F3] will-change-transform"
        />
      </div>

      <Header onBookCall={handleBookCall} onNavigate={handleNavigate} />

      <main className="relative z-10">
        <Hero
          onBookCall={handleBookCall}
          onScrollToPnl={() => handleNavigate(siteData.hero.secondaryCtaHref)}
        />
        <ProofStrip />

        <Suspense fallback={null}>
          <BrandPortfolio />
          <ReelShowcase />
          <PnlCalculator onBuildReport={() => handleNavigate('#lead-form')} />
          <OperatingSystem />
          <PricingMatrix onSelectPackage={handleSelectPackage} />
          <AgencyComparison />
          <FaqAccordion
            onAskQuestion={(q) =>
              setFaqPromptRequest((prev) => ({
                text: q,
                seq: (prev?.seq ?? 0) + 1,
              }))
            }
          />
          <LeadFormSection
            selectedPackage={selectedPackage}
            onPackageChange={setSelectedPackage}
          />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer onNavigate={handleNavigate} />
        {mountAssistant && (
          <GrowthAIAgent
            onNavigate={handleNavigate}
            onSelectPackage={handleSelectPackage}
            externalPrompt={faqPromptRequest}
          />
        )}
        {(mountAssistant || showBrandFilm) && (
          <BrandFilmModal
            isOpen={showBrandFilm}
            onClose={handleCloseBrandFilm}
            onBookCall={handleBookFromFilm}
            onMediaReady={startBackgroundVideoWarmup}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
