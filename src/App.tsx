import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProofStrip } from './components/ProofStrip';
import { useLenisScroll } from './hooks/useLenisScroll';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { siteData } from './data/siteData';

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

export function App() {
  const [selectedPackage, setSelectedPackage] = useState<string>(
    siteData.leadForm.defaultPackage
  );
  const [faqPromptRequest, setFaqPromptRequest] = useState<{
    text: string;
    seq: number;
  } | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollTo } = useLenisScroll(reducedMotion);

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
      scrollTo(href);
    },
    [scrollTo]
  );

  const handleBookCall = useCallback(() => {
    scrollTo('#lead-form');
    window.setTimeout(() => {
      document.getElementById('lead-fullname')?.focus({ preventScroll: true });
    }, 380);
  }, [scrollTo]);

  const handleSelectPackage = useCallback(
    (packageName: string) => {
      setSelectedPackage(packageName);
      scrollTo('#lead-form');
    },
    [scrollTo]
  );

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
          className="h-full w-full origin-left bg-gradient-to-r from-blaze via-[#FF4D94] to-[#FF6B00] will-change-transform"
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
        <GrowthAIAgent
          onNavigate={handleNavigate}
          onSelectPackage={handleSelectPackage}
          externalPrompt={faqPromptRequest}
        />
      </Suspense>
    </div>
  );
}

export default App;
