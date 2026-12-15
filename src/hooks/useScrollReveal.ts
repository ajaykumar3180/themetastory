import { RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface ScrollRevealOptions {
  selector: string;
  triggerSelector?: string;
  x?: number;
  y?: number;
  alternateX?: number;
  triSplitX?: number;
  scale?: number;
  stagger?: number;
  duration?: number;
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Crisp native IntersectionObserver + WAAPI compositor transitions when scrolling into view. */
export function useScrollReveal(
  scopeRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
  options: ScrollRevealOptions,
  deps: readonly unknown[] = []
): void {
  const {
    selector,
    triggerSelector,
    x = 0,
    y = 26,
    alternateX,
    triSplitX,
    scale = 0.94,
    stagger = 0.065,
    duration = 0.46,
  } = options;

  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;
    const scopeEl = scopeRef.current;
    const triggerEl = triggerSelector
      ? scopeEl.querySelector<HTMLElement>(triggerSelector) ?? scopeEl
      : scopeEl;
    const elements = Array.from(scopeEl.querySelectorAll<HTMLElement>(selector));
    if (elements.length === 0) return;

    // Pre-hide only if trigger hasn't appeared yet so reveal never flashes backward
    elements.forEach((el) => {
      el.style.opacity = '0';
    });

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();

        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        elements.forEach((el, idx) => {
          const rawFromX =
            typeof triSplitX === 'number'
              ? idx % 3 === 0
                ? -Math.max(triSplitX, 34)
                : idx % 3 === 2
                  ? Math.max(triSplitX, 34)
                  : 0
              : typeof alternateX === 'number'
                ? idx % 2 === 0
                  ? -Math.max(alternateX, 28)
                  : Math.max(alternateX, 28)
                : x;
          const fromX = isMobile ? Math.max(-14, Math.min(14, rawFromX)) : rawFromX;
          const fromY =
            typeof triSplitX === 'number' && idx % 3 === 1 ? Math.max(y, 28) : y;

          const anim = el.animate(
            [
              {
                opacity: 0,
                transform: `translate3d(${fromX}px, ${fromY}px, 0) scale(${scale})`,
              },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            ],
            {
              duration: Math.round(duration * 1000),
              delay: Math.round(idx * stagger * 1000),
              easing: EASE,
              fill: 'both',
            }
          );
          anim.onfinish = () => {
            el.style.opacity = '';
          };
        });
      },
      {
        threshold: 0.04,
        rootMargin:
          typeof window !== 'undefined' && window.innerWidth < 768
            ? '0px 0px -36px 0px'
            : '0px 0px -85px 0px',
      }
    );

    io.observe(triggerEl);
    return () => {
      io.disconnect();
      elements.forEach((el) => {
        el.style.opacity = '';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, ...deps]);
}

/** Crisp opposing directional entrance with mobile-safe horizontal clamping + layered depth. */
export function useDirectionalSplit(
  scopeRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
  offset = 34
): void {
  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;
    const scopeEl = scopeRef.current;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const safeOffset = isMobile ? Math.min(offset, 14) : offset;
    const targets = Array.from(
      scopeEl.querySelectorAll<HTMLElement>('.motion-left, .motion-right')
    );
    if (targets.length === 0) return;

    targets.forEach((el) => {
      el.style.opacity = '0';
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          const fromX = el.classList.contains('motion-left') ? -safeOffset : safeOffset;
          const anim = el.animate(
            [
              {
                opacity: 0,
                transform: `translate3d(${fromX}px, ${isMobile ? 14 : 4}px, 0) scale(0.975)`,
              },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            ],
            {
              duration: isMobile ? 420 : 480,
              easing: EASE,
              fill: 'both',
            }
          );
          anim.onfinish = () => {
            el.style.opacity = '';
          };
        });
      },
      {
        threshold: 0.04,
        rootMargin: isMobile ? '0px 0px -36px 0px' : '0px 0px -80px 0px',
      }
    );

    targets.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      targets.forEach((el) => {
        el.style.opacity = '';
      });
    };
  }, [scopeRef, reducedMotion, offset]);
}

/** Layered 3D depth rise + foreground stagger when `.zoom-stage-container` enters viewport. */
export function useContainerZoomReveal(
  scopeRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
  selector = '.zoom-stage-container'
): void {
  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;
    const scopeEl = scopeRef.current;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const containers = Array.from(scopeEl.querySelectorAll<HTMLElement>(selector));
    if (containers.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          el.animate(
            [
              {
                opacity: 0.25,
                transform: `perspective(960px) translate3d(0, ${isMobile ? 22 : 28}px, 0) rotateX(${isMobile ? 3.5 : 2.5}deg) scale(0.95)`,
              },
              {
                opacity: 1,
                transform: 'perspective(960px) translate3d(0, 0, 0) rotateX(0deg) scale(1)',
              },
            ],
            { duration: isMobile ? 480 : 520, easing: EASE }
          );

          // Multi-plane foreground layer stagger inside each card/stage
          el.querySelectorAll<HTMLElement>('.layer-fg').forEach((fg, idx) => {
            fg.animate(
              [
                {
                  opacity: 0,
                  transform: `translate3d(0, ${isMobile ? 16 : 20}px, 0) scale(0.93)`,
                },
                { opacity: 1, transform: 'translate3d(0, -1px, 0) scale(1.01)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              {
                duration: 460,
                delay: 85 + idx * 55,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both',
              }
            );
          });
        });
      },
      { threshold: 0.06, rootMargin: isMobile ? '0px 0px -24px 0px' : '0px 0px -50px 0px' }
    );

    containers.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [scopeRef, reducedMotion, selector]);
}

/** Pure CSS-transform sliding tab pill using DOM offset measurements (zero library overhead). */
export function useSlidingPillIndicator(
  tablistRef: RefObject<HTMLElement>,
  pillRef: RefObject<HTMLElement>,
  activeKey: string | number,
  reducedMotion: boolean,
  duration = 260
): void {
  const mountedRef = useRef(false);

  useLayoutEffect(() => {
    const listEl = tablistRef.current;
    const pillEl = pillRef.current;
    if (!listEl || !pillEl) return;

    const updatePosition = (instant: boolean) => {
      const activeBtn = listEl.querySelector<HTMLElement>('[data-tab-active="true"]');
      if (!activeBtn) return;

      pillEl.style.transition =
        instant || reducedMotion
          ? 'none'
          : `transform ${duration}ms ${EASE}, width ${duration}ms ${EASE}, height ${duration}ms ${EASE}`;
      pillEl.style.width = `${activeBtn.offsetWidth}px`;
      pillEl.style.height = `${activeBtn.offsetHeight}px`;
      pillEl.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;
      pillEl.style.opacity = '1';
    };

    updatePosition(!mountedRef.current);
    mountedRef.current = true;

    const ro = new ResizeObserver(() => updatePosition(true));
    ro.observe(listEl);

    return () => ro.disconnect();
  }, [tablistRef, pillRef, activeKey, reducedMotion, duration]);
}

/** Tracks active section reliably even across React.lazy mounted sections. */
export function useScrollActiveSection(sectionIds: readonly string[]): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? 'top');

  useEffect(() => {
    if (typeof window === 'undefined' || sectionIds.length === 0) return;
    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      const focusLine = window.innerHeight * 0.36;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60;

      if (nearBottom) {
        const lastExisting = [...sectionIds]
          .reverse()
          .find((id) => Boolean(document.getElementById(id)));
        if (lastExisting) {
          setActiveId(lastExisting);
          return;
        }
      }

      let current = sectionIds[0] ?? 'top';
      // The nearest section above the focus line wins, whatever order the tabs are in.
      let nearest = -Infinity;
      for (const id of sectionIds) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= focusLine && top > nearest) {
          nearest = top;
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [sectionIds]);

  return activeId;
}

/** Shared tween runner for numeric tokens inside formatted metric strings (e.g. "+18.0%", "₹1,450", "3.45×"). */
function startMetricTween(
  targetText: string,
  reducedMotion: boolean,
  duration: number,
  delayMs: number,
  onUpdate: (text: string) => void
): () => void {
  let rafId = 0;
  let delayId = 0;
  let lastEmitted = '';

  const emit = (next: string) => {
    if (next === lastEmitted) return;
    lastEmitted = next;
    onUpdate(next);
  };

  if (reducedMotion || typeof window === 'undefined') {
    emit(targetText);
    return () => {};
  }

  const match = targetText.match(/^([^\d-]*-?)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) {
    emit(targetText);
    return () => {};
  }

  const [, prefix, numStr, suffix] = match;
  const targetVal = Number(numStr.replace(/,/g, ''));
  if (!Number.isFinite(targetVal)) {
    emit(targetText);
    return () => {};
  }

  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  const useCommas = numStr.includes(',');

  const runTween = () => {
    const startTime = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = targetVal * eased;

      const fixed =
        decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));

      let formatted = fixed;
      if (useCommas) {
        const [intPart, decPart] = fixed.split('.');
        const intFormatted = Number(intPart).toLocaleString('en-IN');
        formatted = decPart !== undefined ? `${intFormatted}.${decPart}` : intFormatted;
      }

      if (p < 1) {
        emit(`${prefix}${formatted}${suffix}`);
        rafId = requestAnimationFrame(step);
      } else {
        emit(targetText);
      }
    };

    rafId = requestAnimationFrame(step);
  };

  if (delayMs > 0) {
    emit(`${prefix}${decimals > 0 ? (0).toFixed(decimals) : '0'}${suffix}`);
    delayId = window.setTimeout(runTween, delayMs);
  } else {
    runTween();
  }

  return () => {
    if (delayId) window.clearTimeout(delayId);
    if (rafId) cancelAnimationFrame(rafId);
  };
}

/** Smoothly counts numeric tokens inside formatted metric strings (e.g. "+18.0%", "₹1,450", "3.45×"). */
export function useAnimatedMetricText(
  targetText: string,
  reducedMotion: boolean,
  duration = 560,
  delayMs = 0
): string {
  const [display, setDisplay] = useState(targetText);

  useEffect(() => {
    return startMetricTween(targetText, reducedMotion, duration, delayMs, setDisplay);
  }, [targetText, reducedMotion, duration, delayMs]);

  return display;
}

/** Direct DOM-ref metric counter: animates formatted numbers at 60fps with zero React re-renders. */
export function useAnimatedMetricRef<T extends HTMLElement = HTMLSpanElement>(
  targetText: string,
  reducedMotion: boolean,
  duration = 560,
  delayMs = 0
): RefObject<T> {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    return startMetricTween(targetText, reducedMotion, duration, delayMs, (next) => {
      if (ref.current) ref.current.textContent = next;
    });
  }, [targetText, reducedMotion, duration, delayMs]);

  return ref;
}

/** Smoothly animates a reactive numeric value (for interactive sliders & viewport reveal). */
export function useSmoothNumber(
  targetValue: number,
  reducedMotion: boolean,
  duration = 360
): number {
  const [value, setValue] = useState(targetValue);
  const prevRef = useRef(targetValue);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const fromVal = prevRef.current;

    if (reducedMotion || typeof window === 'undefined' || fromVal === targetValue) {
      prevRef.current = targetValue;
      setValue(targetValue);
      return;
    }

    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = fromVal + (targetValue - fromVal) * eased;
      prevRef.current = next;
      setValue(next);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        prevRef.current = targetValue;
        setValue(targetValue);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetValue, reducedMotion, duration]);

  return value;
}
