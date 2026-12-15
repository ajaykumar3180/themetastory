import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { siteData } from '../data/siteData';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { isConstrainedConnection } from '../lib/videoWarmup';

interface BrandFilmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookCall: () => void;
  onMediaReady?: () => void;
}

const VIDEO_SRC = '/videos/brand-film.mp4';

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const BrandFilmModal: React.FC<BrandFilmModalProps> = ({
  isOpen,
  onClose,
  onBookCall,
  onMediaReady,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const readyNotifiedRef = useRef(false);
  const [allowAutoPreload, setAllowAutoPreload] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(38);

  useEscapeKey(isOpen, onClose);

  // Defer full video preload until initial Hero paint settles, and skip on Save-Data / 2G
  useEffect(() => {
    if (isOpen) {
      setAllowAutoPreload(true);
      return;
    }
    if (isConstrainedConnection()) return;

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(() => setAllowAutoPreload(true), {
        timeout: 900,
      });
      return () => window.cancelIdleCallback(idleId);
    }

    const timer = globalThis.setTimeout(() => {
      setAllowAutoPreload(true);
    }, 900);
    return () => globalThis.clearTimeout(timer);
  }, [isOpen]);

  // Lock page scroll only while the brand film modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const notifyReady = useCallback(() => {
    if (readyNotifiedRef.current) return;
    readyNotifiedRef.current = true;
    onMediaReady?.();
  }, [onMediaReady]);

  // Play instantly from preloaded buffer when opened; pause when closed
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isOpen) {
      video.pause();
      return;
    }

    setHasEnded(false);
    setCurrentTime(0);
    setIsBuffering(video.readyState < 3);
    video.currentTime = 0;
    video.muted = true;
    video.defaultMuted = true;
    setIsMuted(true);

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [isOpen]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
        setHasEnded(false);
      }
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, []);

  const handleReplay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setHasEnded(false);
    video.play().then(() => setIsPlaying(true)).catch(() => {});
  }, []);

  const handleBookClick = useCallback(() => {
    videoRef.current?.pause();
    onBookCall();
  }, [onBookCall]);

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Keep the <video preload="auto"> mounted in the DOM from initial page load so it buffers
  // immediately and plays at 0ms latency as soon as the visitor scrolls.
  return (
    <div
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen ? 'true' : undefined}
      aria-labelledby={isOpen ? 'brand-film-title' : undefined}
      aria-hidden={!isOpen}
      onClick={isOpen ? onClose : undefined}
      className={`fixed inset-0 flex items-center justify-center p-3 sm:p-6 bg-[#070D1D]/80 backdrop-blur-md transition-opacity duration-200 ${
        isOpen
          ? 'z-[80] opacity-100 visible pointer-events-auto'
          : '-z-10 opacity-0 invisible pointer-events-none'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-4xl overflow-hidden rounded-[22px] sm:rounded-[28px] border border-white/15 bg-[#0B1426] text-white shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] transition-transform duration-200 ${
          isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-2'
        }`}
      >
        {/* Subtle Gold & Logo-Blue Top Hairline */}
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full bg-gradient-to-r from-[#0A43B8] via-[#E5B946] to-[#0077ED]"
        />

        {/* Top Bar: Film Badge + Skip Video */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5 sm:py-3 border-b border-white/10 bg-[#0B1426]/95">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#00A8F3] animate-pulse" />
            <span
              id="brand-film-title"
              className="truncate font-sans text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-white/90"
            >
              The Meta Story · Brand Film
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={onClose}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-[11px] font-bold text-white hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B946]"
            >
              <span>Skip Video</span>
              <SkipForward className="h-3 w-3" />
            </button>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={onClose}
              aria-label="Close brand film"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/85 hover:bg-white hover:text-[#0B1426] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B946]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Full-HD 16:9 Cinema Stage (zero re-encode, pre-buffered from page open) */}
        <div className="relative aspect-video w-full bg-black overflow-hidden group">
          <video
            ref={videoRef}
            src={VIDEO_SRC}
            muted={isMuted}
            playsInline
            preload={allowAutoPreload || isOpen ? 'auto' : 'metadata'}
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onCanPlay={() => {
              setIsBuffering(false);
              notifyReady();
            }}
            onCanPlayThrough={notifyReady}
            onWaiting={() => {
              if (isOpen) setIsBuffering(true);
            }}
            onPlaying={() => {
              setIsBuffering(false);
              setIsPlaying(true);
            }}
            onTimeUpdate={(e) => {
              if (isOpen) setCurrentTime(e.currentTarget.currentTime);
            }}
            onPlay={() => {
              setIsPlaying(true);
              setHasEnded(false);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              setHasEnded(true);
            }}
            className="h-full w-full object-contain cursor-pointer"
          />

          {/* Subtle Buffering Spinner only if still loading on slow network */}
          {isOpen && isBuffering && !hasEnded && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/30">
              <Loader2 className="h-8 w-8 animate-spin text-[#00A8F3]" />
            </div>
          )}

          {/* Prominent Sound Toggle Pill when Muted */}
          {isMuted && !hasEnded && (
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={toggleMute}
              className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0B1426]/80 backdrop-blur-md px-3 py-1.5 text-[11px] font-bold text-white shadow-lg hover:bg-blaze transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5 text-[#00A8F3]" />
              <span>Tap for Sound</span>
            </button>
          )}

          {/* Center Play / Replay Overlay when Paused or Ended */}
          {(!isPlaying || hasEnded) && !isBuffering && (
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={hasEnded ? handleReplay : togglePlay}
              aria-label={hasEnded ? 'Replay brand film' : 'Play brand film'}
              className="absolute inset-0 m-auto z-20 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-white/30 bg-[#0B1426]/80 text-white shadow-2xl backdrop-blur-md hover:scale-105 hover:bg-blaze transition-all"
            >
              {hasEnded ? (
                <RotateCcw className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 fill-current translate-x-0.5" />
              )}
            </button>
          )}

          {/* Bottom Scrubber + Controls Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pt-6 pb-2.5 sm:px-5 sm:pb-3">
            <div
              role="slider"
              aria-label="Video progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={isOpen ? 0 : -1}
              onClick={(e) => {
                const video = videoRef.current;
                if (!video || !duration) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                video.currentTime = ratio * duration;
                setCurrentTime(video.currentTime);
              }}
              className="mb-2 h-1.5 w-full cursor-pointer rounded-full bg-white/25 overflow-hidden"
            >
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#0A43B8] via-[#0077ED] to-[#00A8F3] transition-[width] duration-100"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-white/15 px-2.5 text-white hover:bg-white/25 transition-colors"
                >
                  {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-white/15 px-2.5 text-white hover:bg-white/25 transition-colors"
                >
                  {isMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3 text-[#00A8F3]" />}
                  <span>{isMuted ? 'Muted' : 'Sound'}</span>
                </button>
              </div>

              <span className="font-mono text-[10.5px] text-white/75 tabular-nums">
                {formatClock(currentTime)} / {formatClock(duration)}
              </span>
            </div>
          </div>
        </div>

        {/* Trending Bottom CTA Dock */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white px-4 py-3.5 sm:px-6 sm:py-4 text-ink">
          <div className="min-w-0 text-center sm:text-left">
            <p className="font-sans text-xs sm:text-sm font-black tracking-tight text-ink">
              Ready to scale your D2C brand with profitable Meta Ads &amp; Studio Reels?
            </p>
            <p className="mt-0.5 text-[11px] text-slate-warm">
              {siteData.hero.primaryCtaMicroCopy}
            </p>
          </div>

          <div className="flex items-center justify-center sm:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink/15 bg-canvas px-4 py-2 text-xs font-bold text-ink/80 hover:border-blaze hover:text-blaze transition-colors"
            >
              Skip
            </button>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={handleBookClick}
              className="fx-btn inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] pl-5 pr-2 py-1.5 text-xs sm:text-sm font-bold text-white shadow-blaze hover:opacity-95 active:translate-y-[1px] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B946]"
            >
              <span>{siteData.hero.primaryCta}</span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-blaze ring-1 ring-[#E5B946]/60">
                <ArrowUpRight className="fx-arrow-up h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
