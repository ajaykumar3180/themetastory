import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  MoveHorizontal,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ReelPortfolioItem, siteData } from '../data/siteData';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  useContainerZoomReveal,
  useDirectionalSplit,
} from '../hooks/useScrollReveal';
import {
  flipZoomFromOrigin,
  flipZoomToOrigin,
} from '../lib/viewTransitions';

function wrapContinuousOffset(index: number, pos: number, total: number): number {
  const raw = (((index - pos) % total) + total + total / 2) % total - total / 2;
  return raw;
}

export const ReelShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reels = siteData.reelPortfolio.items;
  const total = reels.length;

  const [centerIdx, setCenterIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [activeReel, setActiveReel] = useState<ReelPortfolioItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  // Continuous physics state (no React re-render per animation frame)
  const currentPosRef = useRef(0);
  const targetPosRef = useRef(0);
  const velocityRef = useRef(0);
  const centerIdxRef = useRef(0);
  const isPointerDownRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const pointerStartPosRef = useRef(0);
  const lastMoveXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const movedDistanceRef = useRef(0);
  const isMobileRef = useRef(false);
  const wheelSnapTimerRef = useRef<number | null>(null);
  const wakeLoopRef = useRef<() => void>(() => {});

  const originRectRef = useRef<DOMRect | null>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const isClosingRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  useDirectionalSplit(sectionRef, reducedMotion, 24);
  useContainerZoomReveal(sectionRef, reducedMotion);

  // Pause 60fps carousel physics & timers whenever ReelShowcase is offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsSectionVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setIsSectionVisible(entry.isIntersecting),
      { rootMargin: '250px 0px', threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Subtle ambient horizontal center-focus advance when idle (pauses on hover, drag, offscreen, or open player)
  useEffect(() => {
    if (reducedMotion || activeReel || hoveredIdx !== null || isDraggingUI || !isSectionVisible) return;
    const interval = window.setInterval(() => {
      if (isPointerDownRef.current) return;
      velocityRef.current = 0;
      targetPosRef.current = Math.round(targetPosRef.current) + 1;
      wakeLoopRef.current();
    }, 5200);
    return () => window.clearInterval(interval);
  }, [reducedMotion, activeReel, hoveredIdx, isDraggingUI, isSectionVisible]);

  useEffect(() => {
    const checkWidth = () => {
      const mob = window.innerWidth < 640;
      isMobileRef.current = mob;
      setIsMobile(mob);
    };
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  // Continuous 60fps 3D concave transform & smooth momentum loop
  useEffect(() => {
    let rafId = 0;

    const applyArcTransforms = (pos: number) => {
      const mob = isMobileRef.current;
      const maxVisible = mob ? 1.85 : 3.25;

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const offset = wrapContinuousOffset(i, pos, total);
        const abs = Math.abs(offset);

        const stepX = mob ? 168 : 198;
        const spreadBoost = mob ? 4 : 3.5;
        const translateX = offset * stepX + Math.sign(offset) * abs * abs * spreadBoost;

        const scale = mob
          ? Math.max(0.74, 1 - Math.min(abs, 2) * 0.13)
          : 0.84 + Math.min(abs, 3) * 0.082;

        const rotateY = -offset * (mob ? 11 : 12.2);

        let opacity = 1;
        if (abs > maxVisible) {
          opacity = Math.max(0, 1 - (abs - maxVisible) / 0.45);
        } else if (mob && abs > 0.35) {
          opacity = Math.max(0.72, 1 - (abs - 0.35) * 0.22);
        }

        const zIndex = mob
          ? Math.round(50 - abs * 10)
          : Math.round(10 + abs * 10);

        el.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = abs < 0.35 ? '' : `brightness(${Math.max(0.84, 1 - abs * 0.05).toFixed(2)})`;
        el.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
      }
    };

    applyArcTransforms(currentPosRef.current);
    if (!isSectionVisible) {
      wakeLoopRef.current = () => {};
      return;
    }

    const tick = () => {
      if (reducedMotion) {
        currentPosRef.current = targetPosRef.current;
      } else if (!isPointerDownRef.current) {
        if (Math.abs(velocityRef.current) > 0.0012) {
          targetPosRef.current += velocityRef.current;
          velocityRef.current *= 0.9;
        } else if (velocityRef.current !== 0) {
          velocityRef.current = 0;
          targetPosRef.current = Math.round(targetPosRef.current);
        }

        const diff = targetPosRef.current - currentPosRef.current;
        currentPosRef.current += diff * 0.14;
      }

      const rounded = ((Math.round(currentPosRef.current) % total) + total) % total;
      if (rounded !== centerIdxRef.current) {
        centerIdxRef.current = rounded;
        setCenterIdx(rounded);
      }

      const settled =
        !isPointerDownRef.current &&
        Math.abs(velocityRef.current) <= 0.0012 &&
        Math.abs(targetPosRef.current - currentPosRef.current) < 0.0008;

      if (settled) {
        currentPosRef.current = targetPosRef.current;
        applyArcTransforms(currentPosRef.current);
        rafId = 0;
        return;
      }

      applyArcTransforms(currentPosRef.current);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };
    wakeLoopRef.current = startLoop;

    if (
      Math.abs(targetPosRef.current - currentPosRef.current) >= 0.0008 ||
      Math.abs(velocityRef.current) > 0.0012
    ) {
      startLoop();
    }

    return () => {
      wakeLoopRef.current = () => {};
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [total, reducedMotion, isSectionVisible]);

  // Smooth trackpad / horizontal wheel scrolling on the arc stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (e: WheelEvent) => {
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (Math.abs(horiz) < 1) return;

      e.preventDefault();
      velocityRef.current = 0;
      targetPosRef.current += horiz * 0.0042;
      wakeLoopRef.current();

      if (wheelSnapTimerRef.current) window.clearTimeout(wheelSnapTimerRef.current);
      wheelSnapTimerRef.current = window.setTimeout(() => {
        targetPosRef.current = Math.round(targetPosRef.current);
        wakeLoopRef.current();
      }, 140);
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', handleWheel);
      if (wheelSnapTimerRef.current) window.clearTimeout(wheelSnapTimerRef.current);
    };
  }, []);

  const rotateToOffsetDelta = useCallback((deltaSteps: number) => {
    velocityRef.current = 0;
    targetPosRef.current = Math.round(targetPosRef.current) + deltaSteps;
    wakeLoopRef.current();
  }, []);

  const focusNearestToIndex = useCallback(
    (targetIdx: number) => {
      velocityRef.current = 0;
      const offset = wrapContinuousOffset(targetIdx, Math.round(currentPosRef.current), total);
      targetPosRef.current = Math.round(currentPosRef.current) + offset;
      wakeLoopRef.current();
    },
    [total]
  );

  // Smooth Cursor / Touch Drag Scrubbing
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isPointerDownRef.current = true;
    velocityRef.current = 0;
    pointerStartXRef.current = e.clientX;
    pointerStartPosRef.current = currentPosRef.current;
    lastMoveXRef.current = e.clientX;
    lastMoveTimeRef.current = performance.now();
    movedDistanceRef.current = 0;
    setIsDraggingUI(true);
    wakeLoopRef.current();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    const dxTotal = e.clientX - pointerStartXRef.current;
    movedDistanceRef.current = Math.max(movedDistanceRef.current, Math.abs(dxTotal));

    const pxPerStep = isMobileRef.current ? 168 : 200;
    const nextPos = pointerStartPosRef.current - dxTotal / pxPerStep;
    currentPosRef.current = nextPos;
    targetPosRef.current = nextPos;

    const now = performance.now();
    const dt = Math.max(8, now - lastMoveTimeRef.current);
    const stepDelta = -(e.clientX - lastMoveXRef.current) / pxPerStep;
    velocityRef.current = (stepDelta / dt) * 16;

    lastMoveXRef.current = e.clientX;
    lastMoveTimeRef.current = now;
    wakeLoopRef.current();
  };

  const handlePointerRelease = () => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    setIsDraggingUI(false);

    if (Math.abs(velocityRef.current) < 0.018) {
      velocityRef.current = 0;
      targetPosRef.current = Math.round(currentPosRef.current);
    }
    wakeLoopRef.current();
  };

  const handleOpenReel = useCallback(
    (reel: ReelPortfolioItem, rect: DOMRect) => {
      originRectRef.current = rect;
      isClosingRef.current = false;
      setIsPlaying(true);
      setIsMuted(false);
      setIsBuffering(false);
      setVideoProgress(0);
      setActiveReel(reel);
    },
    []
  );

  const handleCloseReel = useCallback(() => {
    if (!activeReel || isClosingRef.current) return;
    isClosingRef.current = true;
    modalVideoRef.current?.pause();
    flipZoomToOrigin(
      modalCardRef.current,
      originRectRef.current,
      () => {
        isClosingRef.current = false;
        setActiveReel(null);
      },
      { backdropEl: backdropRef.current, durationSec: 0.28, reducedMotion }
    );
  }, [activeReel, reducedMotion]);

  useEscapeKey(Boolean(activeReel), handleCloseReel);

  useLayoutEffect(() => {
    if (!activeReel || !modalCardRef.current) return;
    flipZoomFromOrigin(modalCardRef.current, originRectRef.current, {
      backdropEl: backdropRef.current,
      durationSec: 0.36,
      reducedMotion,
    });
  }, [activeReel, reducedMotion]);

  useEffect(() => {
    const vid = modalVideoRef.current;
    if (!activeReel || !vid) return;

    vid.currentTime = 0;
    vid.muted = isMuted;
    setIsBuffering(vid.readyState < 3);
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!vid) return;
        vid.muted = true;
        setIsMuted(true);
        vid.play().catch(() => {});
      });
    }
  }, [activeReel]);

  const togglePlayPause = () => {
    const vid = modalVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = modalVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const switchReel = (direction: -1 | 1) => {
    if (!activeReel) return;
    const curIdx = reels.findIndex((r) => r.id === activeReel.id);
    const nextIdx = (curIdx + direction + reels.length) % reels.length;
    rotateToOffsetDelta(direction);
    setVideoProgress(0);
    setIsPlaying(true);
    setIsBuffering(false);
    setActiveReel(reels[nextIdx]);
  };

  const activeCenterReel = reels[centerIdx];
  const modalIndex = activeReel
    ? reels.findIndex((r) => r.id === activeReel.id)
    : -1;

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative py-12 sm:py-16 border-b border-ink/8 bg-[#FAF8FC] overflow-hidden"
    >
      {/* Centered Editorial Heading */}
      <div className="mx-auto max-w-3xl px-4 text-center">
        <div className="motion-left inline-flex items-center gap-2 rounded-full bg-blaze-soft border border-blaze/20 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-blaze" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-blaze">
            {siteData.reelPortfolio.eyebrow}
          </span>
        </div>

        <h2 className="mt-3 font-sans text-3xl sm:text-4xl lg:text-[2.6rem] font-black tracking-[-0.03em] text-ink">
          {siteData.reelPortfolio.title}
        </h2>

        <p className="motion-right mx-auto mt-2 max-w-xl font-sans text-xs sm:text-sm text-slate-warm leading-relaxed">
          {siteData.reelPortfolio.subtitle}
        </p>
      </div>

      {/* Interactive Cursor-Draggable & Trackpad-Scrollable 3D Concave Arc */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerRelease}
        onPointerCancel={handlePointerRelease}
        onPointerLeave={handlePointerRelease}
        style={{
          perspective: isMobile ? '900px' : '1250px',
          perspectiveOrigin: '50% 50%',
          touchAction: 'pan-y',
        }}
        className={`zoom-stage-container relative mx-auto mt-7 sm:mt-9 h-[330px] sm:h-[375px] w-full flex items-center justify-center select-none overflow-hidden ${
          isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {reels.map((reel, idx) => {
          const isCenter = idx === centerIdx;
          const isHovered = idx === hoveredIdx;
          const distFromCenter = Math.abs(wrapContinuousOffset(idx, centerIdx, total));
          const shouldMountPreview = Boolean(reel.videoUrl) && (distFromCenter <= 1 || isHovered);
          const shouldAutoPlayPreview = isSectionVisible && (isCenter || isHovered) && Boolean(reel.videoUrl) && !isDraggingUI;

          return (
            <div
              key={reel.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
              role="button"
              tabIndex={0}
              aria-label={
                isCenter
                  ? `Play ${reel.brand}: ${reel.title}`
                  : `Focus ${reel.brand}: ${reel.title}`
              }
              onClick={(e) => {
                // Ignore accidental click right after dragging smoothly with cursor
                if (movedDistanceRef.current > 8) return;
                if (!isCenter) {
                  focusNearestToIndex(idx);
                } else {
                  handleOpenReel(reel, e.currentTarget.getBoundingClientRect());
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (!isCenter) {
                    focusNearestToIndex(idx);
                  } else {
                    handleOpenReel(reel, e.currentTarget.getBoundingClientRect());
                  }
                }
              }}
              className={`group absolute left-1/2 -ml-[86px] sm:-ml-[102px] h-[295px] w-[172px] sm:h-[345px] sm:w-[204px] overflow-hidden rounded-[22px] bg-ink will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-blaze transition-shadow duration-300 ${
                isCenter
                  ? 'border-2 border-blaze/70 shadow-[0_24px_52px_-12px_rgba(1,30,124,0.42)]'
                  : 'border border-ink/10 shadow-[0_20px_44px_-16px_rgba(25,11,40,0.35)] hover:border-blaze/50'
              }`}
            >
              {/* Clean Thumbnail Image */}
              <img
                src={reel.imageUrl}
                alt={`${reel.brand} ${reel.title}`}
                width={204}
                height={345}
                draggable={false}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover pointer-events-none"
              />

              {/* Keep center & neighbor previews mounted so buffers stay warm while dragging */}
              {shouldMountPreview && (
                <video
                  ref={(el) => {
                    if (!el || reducedMotion) return;
                    el.muted = true;
                    el.defaultMuted = true;
                    if (shouldAutoPlayPreview) {
                      if (el.paused) el.play().catch(() => {});
                    } else if (!el.paused) {
                      el.pause();
                    }
                  }}
                  src={reel.videoUrl}
                  poster={reel.imageUrl}
                  autoPlay={shouldAutoPlayPreview && !reducedMotion}
                  loop
                  muted
                  playsInline
                  preload={shouldAutoPlayPreview ? 'auto' : 'metadata'}
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full object-cover"
                />
              )}

              {/* Subtle Bottom Gradient Scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[42%] bg-gradient-to-t from-ink/90 via-ink/35 to-transparent"
              />

              {/* Top Handle & IG External Link */}
              <div className="absolute inset-x-2.5 top-2.5 z-20 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[9px] font-bold text-ink shadow-sm truncate">
                  {isCenter && (
                    <span className="h-1.5 w-1.5 rounded-full bg-blaze animate-pulse shrink-0" />
                  )}
                  <span className="truncate">{reel.handle}</span>
                </span>

                <a
                  href={reel.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Open ${reel.brand} reel on Instagram`}
                  className="inline-flex h-6 items-center gap-0.5 rounded-full bg-ink/70 backdrop-blur-sm px-2 text-[9px] font-bold text-white hover:bg-blaze transition-colors shrink-0"
                >
                  <span>IG</span>
                  <ArrowUpRight className="h-2.5 w-2.5" />
                </a>
              </div>

              {/* Minimal Play Trigger on Center Card */}
              {isCenter && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/85 text-blaze shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-gradient-to-r group-hover:from-blaze group-hover:to-[#0077ED] group-hover:text-white">
                    <Play className="h-4 w-4 fill-current translate-x-0.5" />
                  </span>
                </div>
              )}

              {/* Clean Minimal Bottom Caption */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 text-left text-white">
                <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#FF9E5E] truncate">
                  {reel.brand}
                </p>
                <p className="mt-0.5 font-sans text-xs font-bold leading-snug text-white truncate">
                  {reel.title}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Centered Drag Hint + Arrow Bar + Active Caption */}
      <div className="mx-auto mt-5 max-w-xl px-4 flex flex-col items-center gap-3">
        <div className="inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-ink/10 bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => rotateToOffsetDelta(-1)}
            aria-label="Previous reel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas-soft text-ink hover:bg-blaze hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={(e) => handleOpenReel(activeCenterReel, e.currentTarget.getBoundingClientRect())}
            className="inline-flex min-w-0 max-w-[195px] sm:max-w-none items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 text-xs font-bold text-ink hover:text-blaze transition-colors"
          >
            <Play className="h-3 w-3 shrink-0 fill-blaze text-blaze" />
            <span className="truncate">
              {activeCenterReel.brand} · {activeCenterReel.title}
            </span>
          </button>

          <a
            href={activeCenterReel.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] px-3 py-1 text-[10px] font-bold text-white hover:opacity-95 transition-opacity"
          >
            <span>Instagram</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>

          <button
            type="button"
            onClick={() => rotateToOffsetDelta(1)}
            aria-label="Next reel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas-soft text-ink hover:bg-blaze hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Dot Track + Drag Instruction */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5">
            {reels.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => focusNearestToIndex(i)}
                aria-label={`Focus reel ${i + 1}: ${r.brand}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === centerIdx
                    ? 'w-5 bg-gradient-to-r from-blaze to-[#0077ED]'
                    : 'w-1.5 bg-ink/20 hover:bg-blaze/50'
                }`}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-muted">
            <MoveHorizontal className="h-3 w-3 text-blaze" />
            Drag or scroll left & right · Click center to play
          </span>
        </div>
      </div>

      {/* Interactive Live Video Reel Cinema Modal */}
      {activeReel && (
        <div
          ref={backdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reel-preview-title"
          onClick={handleCloseReel}
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-ink/60 backdrop-blur-sm"
        >
          <div
            ref={modalCardRef}
            onClick={(e) => e.stopPropagation()}
            className="editorial-card relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-4 sm:p-6 shadow-editorial-lg"
          >
            <button
              type="button"
              onClick={handleCloseReel}
              aria-label={siteData.reelPortfolio.closePreviewLabel}
              className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-canvas text-ink hover:bg-blaze hover:text-white hover:border-blaze transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
              {/* Left: Live 9:16 Vertical Native Video Player */}
              <div className="md:col-span-6 flex justify-center">
                {activeReel.videoUrl ? (
                  <div className="relative aspect-[9/16] w-full max-w-[225px] sm:max-w-[270px] overflow-hidden rounded-[22px] sm:rounded-[24px] border border-ink/12 bg-ink shadow-editorial-lg">
                    <video
                      ref={modalVideoRef}
                      src={activeReel.videoUrl}
                      poster={activeReel.imageUrl}
                      autoPlay
                      preload="auto"
                      playsInline
                      loop
                      muted={isMuted}
                      onClick={togglePlayPause}
                      onCanPlay={() => setIsBuffering(false)}
                      onWaiting={() => setIsBuffering(true)}
                      onPlaying={() => {
                        setIsBuffering(false);
                        setIsPlaying(true);
                      }}
                      onTimeUpdate={(e) => {
                        const v = e.currentTarget;
                        if (v.duration > 0) {
                          setVideoProgress((v.currentTime / v.duration) * 100);
                        }
                      }}
                      className="h-full w-full object-cover cursor-pointer"
                    />

                    {isBuffering && (
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-ink/35">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-ink shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-blaze animate-pulse" />
                        {activeReel.handle}
                      </span>
                      <span className="rounded-full bg-ink/75 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        {activeReel.duration}
                      </span>
                    </div>

                    {!isPlaying && (
                      <button
                        type="button"
                        onClick={togglePlayPause}
                        aria-label="Resume reel video"
                        className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-blaze shadow-editorial-lg"
                      >
                        <Play className="h-6 w-6 fill-current translate-x-0.5" />
                      </button>
                    )}

                    <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl bg-ink/85 backdrop-blur-md px-3 py-2.5 text-white">
                      <div
                        onClick={(e) => {
                          const v = modalVideoRef.current;
                          if (!v || !v.duration) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const ratio = Math.max(
                            0,
                            Math.min(1, (e.clientX - rect.left) / rect.width)
                          );
                          v.currentTime = ratio * v.duration;
                        }}
                        className="mb-2 h-1.5 w-full cursor-pointer rounded-full bg-white/20 overflow-hidden"
                      >
                        <div
                          style={{ width: `${videoProgress}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-blaze to-[#0077ED] transition-[width] duration-100"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={togglePlayPause}
                          aria-label={isPlaying ? 'Pause video' : 'Play video'}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold hover:bg-blaze transition-colors"
                        >
                          {isPlaying ? (
                            <Pause className="h-3 w-3" />
                          ) : (
                            <Play className="h-3 w-3 fill-current" />
                          )}
                          <span>{isPlaying ? 'Pause' : 'Play'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold hover:bg-[#FF6B00] transition-colors"
                        >
                          {isMuted ? (
                            <VolumeX className="h-3 w-3" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                          <span>{isMuted ? 'Muted' : 'Sound'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-[24px] border border-ink/12 bg-white shadow-editorial-lg">
                    <iframe
                      key={activeReel.id}
                      src={activeReel.embedUrl}
                      title={`${activeReel.brand} — ${activeReel.title} (${activeReel.handle})`}
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                      className="h-full w-full border-0 bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Right: Hook Breakdown & Reel Switcher */}
              <div className="md:col-span-6 pr-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blaze-soft border border-blaze/20 px-3 py-1 text-[10px] font-bold tracking-wider text-blaze">
                  <Sparkles className="h-3 w-3" />
                  {activeReel.formatTag}
                </span>

                <p className="mt-4 text-xs font-semibold text-[#FF6B00]">
                  {activeReel.brand} • Reel 0{modalIndex + 1} / 0{reels.length}
                </p>
                <h3
                  id="reel-preview-title"
                  className="mt-1 font-sans text-2xl font-black text-ink"
                >
                  {activeReel.title}
                </h3>

                <div className="mt-4 rounded-2xl border border-ink/8 bg-canvas p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-muted">
                    {siteData.reelPortfolio.previewLabel}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {activeReel.hookLine}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-blaze">
                    <Heart className="h-3.5 w-3.5 fill-blaze" />
                    {activeReel.engagement}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => switchReel(-1)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-2 text-xs font-bold text-ink hover:border-blaze transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev Reel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchReel(1)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-2 text-xs font-bold text-ink hover:border-blaze transition-colors"
                  >
                    <span>Next Reel</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <a
                  href={activeReel.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blaze to-[#0077ED] px-6 py-3 text-xs font-bold text-white shadow-blaze hover:opacity-95 transition-opacity"
                >
                  <span>{activeReel.ctaLabel.replace(' ↗', '')}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
