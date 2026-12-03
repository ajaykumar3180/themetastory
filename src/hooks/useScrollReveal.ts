import { RefObject, useEffect, useLayoutEffect, useRef } from 'react';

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

        elements.forEach((el, idx) => {
          const fromX =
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
      { threshold: 0.04, rootMargin: '0px 0px -75px 0px' }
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

/** Crisp opposing directional entrance on `.motion-left` & `.motion-right` headings. */
export function useDirectionalSplit(
  scopeRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
  offset = 34
): void {
  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;
    const scopeEl = scopeRef.current;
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
          const fromX = el.classList.contains('motion-left') ? -offset : offset;
          const anim = el.animate(
            [
              { opacity: 0, transform: `translate3d(${fromX}px, 0, 0) scale(0.98)` },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            ],
            { duration: 460, easing: EASE, fill: 'both' }
          );
          anim.onfinish = () => {
            el.style.opacity = '';
          };
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -65px 0px' }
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

/** Clean portal scale entrance when `.zoom-stage-container` enters viewport (no scroll-scrub lag). */
export function useContainerZoomReveal(
  scopeRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
  selector = '.zoom-stage-container'
): void {
  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;
    const scopeEl = scopeRef.current;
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
              { opacity: 0.35, transform: 'translate3d(0, 24px, 0) scale(0.94)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            ],
            { duration: 480, easing: EASE }
          );
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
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
  reducedMotion: boolean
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
          : `transform 260ms ${EASE}, width 260ms ${EASE}, height 260ms ${EASE}`;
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
  }, [tablistRef, pillRef, activeKey, reducedMotion]);
}
