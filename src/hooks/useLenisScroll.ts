import { useCallback } from 'react';

/** Lightweight native smooth anchor scrolling with zero wheel hijacking. */
export function useLenisScroll(reducedMotion: boolean) {
  const scrollTo = useCallback(
    (target: string | HTMLElement, offset = -92) => {
      if (typeof window === 'undefined') return;
      const el =
        typeof target === 'string'
          ? document.querySelector<HTMLElement>(target)
          : target;
      if (!el) return;

      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion]
  );

  return { scrollTo };
}
