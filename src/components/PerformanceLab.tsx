import React, { useEffect, useRef } from 'react';
import { siteData } from '../data/siteData';
import { useOnScreen } from '../hooks/useOnScreen';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useAnimatedMetricRef } from '../hooks/useScrollReveal';
import './ServicesShowcase.css';

const creative = siteData.reelPortfolio.items.find((r) => r.id === 'vastrika-lookbook-film');
const hookRate = siteData.telemetryCard.stages[1].metricValue;

const HookRate: React.FC<{ still: boolean }> = ({ still }) => {
  const ref = useAnimatedMetricRef<HTMLSpanElement>(hookRate, still, 1000, 1250);
  return <span ref={ref}>{hookRate}</span>;
};

/** The creative on the left, how it is measured on the right. */
export const PerformanceLab: React.FC = () => {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { onScreen, entered } = useOnScreen(rootRef, 0.35);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    if (onScreen) video.play().catch(() => {});
    else video.pause();
  }, [onScreen, reducedMotion]);

  return (
    <div ref={rootRef} className={`pl ${entered || reducedMotion ? 'is-in' : ''}`}>
      <div className="pl-drift">
        <div className="pl-phone">
          <div className="pl-screen">
            <video
              ref={videoRef}
              src={entered ? creative?.videoUrl : undefined}
              poster="/images/real/vastrika-studio.jpg"
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Vertical ad creative"
              className="h-full w-full object-cover"
            />
            <span aria-hidden="true" className="pl-island" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent px-2.5 pb-3 pt-8">
              <p className="text-[9px] font-black uppercase tracking-wider text-[#E5B946]">9:16 Ad Reel</p>
              <p className="text-[10px] font-bold leading-tight text-white">High-CTR Creative</p>
            </div>
          </div>
        </div>
      </div>

      <div data-keep-clear className="pl-card">
        <p className="text-[10px] font-black uppercase tracking-[0.1em] text-blaze">9:16 Performance Lab</p>
        <span className="pl-badge">+280% Orders</span>
        <p className="mt-2.5 text-[11.5px] font-medium leading-snug text-ink">
          UGC hooks + studio product films tested weekly for thumbstop &amp; ROAS lift.
        </p>
        <dl className="mt-3 grid gap-1.5">
          <div className="pl-metric" style={{ '--d': '1.15s' } as React.CSSProperties}>
            <dt>Hook Rate</dt>
            <dd className="text-blaze">
              <span className="sr-only">{hookRate}</span>
              <span aria-hidden="true">{entered ? <HookRate still={reducedMotion} /> : hookRate}</span>
            </dd>
          </div>
          <div className="pl-metric" style={{ '--d': '1.5s' } as React.CSSProperties}>
            <dt>Sprint Cadence</dt>
            <dd>7-Day Cycle</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};
