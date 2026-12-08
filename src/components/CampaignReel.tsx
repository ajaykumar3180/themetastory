import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { siteData } from '../data/siteData';
import { useOnScreen } from '../hooks/useOnScreen';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useAnimatedMetricText } from '../hooks/useScrollReveal';
import './ServicesShowcase.css';

const reels = siteData.reelPortfolio.items;
const film = reels.find((r) => r.id === 'shellom-sacred-craft') ?? reels[0];
/* Same film as siteData's 480p link, in the 720p rendition: this is the large player. */
const FILM_URL =
  'https://cdn.shopify.com/videos/c/vp/2ea7bf0f5b3641fbb17da72eb97a0844/2ea7bf0f5b3641fbb17da72eb97a0844.HD-720p-1.6Mbps-85699323.mp4';
const BLENDED_ROAS = '3.8×';

const FRAMES = [...reels, ...reels];
const STEP = 360 / FRAMES.length;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const RoasValue: React.FC<{ value: string; still: boolean }> = ({ value, still }) => (
  <>{useAnimatedMetricText(value, still, 900, 2300)}</>
);

export const CampaignReel: React.FC = () => {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const userPaused = useRef(reducedMotion);
  const { onScreen, entered } = useOnScreen(rootRef, 0.3);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Plays only while on screen, and never overrides a visitor who pressed pause.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (onScreen && !userPaused.current) video.play().catch(() => {});
    else video.pause();
  }, [onScreen]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    userPaused.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted && video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    }
  };

  const onTime = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    if (seekRef.current) {
      seekRef.current.value = String(pct);
      seekRef.current.style.setProperty('--pct', `${pct}%`);
    }
    if (timeRef.current)
      timeRef.current.textContent = `${clock(video.currentTime)} / ${clock(video.duration)}`;
  };

  const seek = (pct: number) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    video.currentTime = (pct / 100) * video.duration;
    onTime();
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Live campaign reel"
      data-keep-clear
      className={`cr ${entered || reducedMotion ? 'is-in' : ''} ${onScreen ? '' : 'is-idle'}`}
    >
      <div className="cr-bar cr-bar-top">
        <span className="flex min-w-0 items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5B946]" />
          <span className="truncate text-[11px] font-bold text-white/90">Live Campaign Reel</span>
        </span>
        <button type="button" onClick={toggleSound} aria-pressed={!muted} aria-label="Sound" className="cr-sound">
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{muted ? 'Sound Off' : 'Sound On'}</span>
          <span aria-hidden="true" className={`cr-eq ${!muted && playing ? 'is-live' : ''}`}><i /><i /><i /></span>
        </button>
      </div>

      <div className="cr-stage">
        {/* Film strip made of the studio's own reels, curving behind the phone */}
        <div aria-hidden="true" className="cr-tilt">
          <div className="cr-ring">
            {FRAMES.map((reel, i) => (
              <span key={i} className="cr-frame" style={{ '--a': `${i * STEP}deg` } as React.CSSProperties}>
                <img src={reel.imageUrl} alt="" loading="lazy" decoding="async" />
              </span>
            ))}
          </div>
        </div>
        <span aria-hidden="true" className="cr-shade" />

        <div className="cr-display">
          <div className="cr-screen">
            <img src={film.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <video
              ref={videoRef}
              src={entered ? FILM_URL : undefined}
              loop
              muted
              playsInline
              preload="metadata"
              onClick={togglePlay}
              onPlaying={() => setStarted(true)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={onTime}
              onLoadedMetadata={onTime}
              className={`cr-video ${started ? 'is-started' : ''}`}
            />
            <div className="cr-caption">
              <span className="cr-status"><i />Campaign Active</span>
              <p className="cr-title">Studio Creative + Meta ROAS Scale</p>
            </div>
          </div>
        </div>

        <div className="cr-roas">
          <div className="cr-roas-card">
            <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-slate-warm">Blended ROAS</span>
            <span className="mt-1 block font-display text-2xl font-black leading-none text-blaze tabular-nums sm:text-3xl">
              <span className="sr-only">{BLENDED_ROAS}</span>
              <span aria-hidden="true">
                {entered ? <RoasValue value={BLENDED_ROAS} still={reducedMotion} /> : BLENDED_ROAS}
              </span>
            </span>
            <span aria-hidden="true" className="mt-2 block h-[2px] w-full rounded-full bg-[#E5B946]" />
          </div>
        </div>
      </div>

      <div className="cr-bar cr-bar-bottom">
        <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause reel' : 'Play reel'} className="cr-play">
          {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-px fill-current" />}
        </button>
        <input
          ref={seekRef}
          type="range"
          min={0}
          max={100}
          step={0.5}
          defaultValue={0}
          aria-label="Seek reel"
          onChange={(e) => seek(Number(e.target.value))}
          className="cr-seek"
        />
        <span ref={timeRef} className="shrink-0 font-mono text-[10px] text-white/70 tabular-nums">0:00 / {film.duration}</span>
      </div>
    </div>
  );
};
