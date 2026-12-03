import { flushSync } from 'react-dom';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>;
    ready: Promise<void>;
    updateCallbackDone: Promise<void>;
  };
};

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';

/** Runs a DOM state update inside native View Transitions API when available. */
export function runWithViewTransition(
  update: () => void,
  reducedMotion = false
): void {
  if (typeof document === 'undefined' || reducedMotion) {
    update();
    return;
  }

  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition === 'function') {
    try {
      doc.startViewTransition(() => {
        flushSync(update);
      });
      return;
    } catch {
      // Fallback cleanly if a transition is skipped
    }
  }

  update();
}

/** Snappy native WAAPI GPU FLIP zoom expansion (260ms) from origin card rect. */
export function flipZoomFromOrigin(
  targetEl: HTMLElement,
  originRect: DOMRect | null,
  options: {
    backdropEl?: HTMLElement | null;
    durationSec?: number;
    reducedMotion?: boolean;
  } = {}
): void {
  const { backdropEl = null, durationSec = 0.26, reducedMotion = false } = options;
  if (reducedMotion) return;

  const duration = Math.round(durationSec * 1000);
  if (backdropEl) {
    backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: Math.min(200, duration),
      easing: 'ease-out',
    });
  }

  const finalRect = targetEl.getBoundingClientRect();
  if (!originRect || finalRect.width === 0 || finalRect.height === 0) {
    targetEl.animate(
      [
        { opacity: 0.2, transform: 'translate3d(0, 14px, 0) scale(0.95)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      ],
      { duration, easing: EASE_OUT }
    );
    return;
  }

  const dx =
    originRect.left + originRect.width / 2 - (finalRect.left + finalRect.width / 2);
  const dy =
    originRect.top + originRect.height / 2 - (finalRect.top + finalRect.height / 2);
  const scale = Math.max(
    0.45,
    Math.min(0.96, originRect.width / finalRect.width)
  );

  targetEl.animate(
    [
      { opacity: 0.35, transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})` },
      { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
    ],
    { duration, easing: EASE_OUT }
  );
}

/** Fast WAAPI FLIP reverse-zoom back toward source card (190ms) before closing. */
export function flipZoomToOrigin(
  targetEl: HTMLElement | null,
  originRect: DOMRect | null,
  onDone: () => void,
  options: {
    backdropEl?: HTMLElement | null;
    durationSec?: number;
    reducedMotion?: boolean;
  } = {}
): void {
  const { backdropEl = null, durationSec = 0.19, reducedMotion = false } = options;
  if (reducedMotion || !targetEl) {
    onDone();
    return;
  }

  const duration = Math.round(durationSec * 1000);
  if (backdropEl) {
    backdropEl.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration,
      easing: EASE_IN,
      fill: 'forwards',
    });
  }

  const currentRect = targetEl.getBoundingClientRect();
  let endTransform = 'translate3d(0, 10px, 0) scale(0.94)';
  if (originRect && currentRect.width > 0) {
    const dx =
      originRect.left + originRect.width / 2 - (currentRect.left + currentRect.width / 2);
    const dy =
      originRect.top + originRect.height / 2 - (currentRect.top + currentRect.height / 2);
    const scale = Math.max(
      0.45,
      Math.min(0.92, originRect.width / Math.max(1, currentRect.width))
    );
    endTransform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
  }

  const anim = targetEl.animate(
    [
      { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      { opacity: 0, transform: endTransform },
    ],
    { duration, easing: EASE_IN, fill: 'forwards' }
  );
  anim.onfinish = onDone;
}

/** Snapshot `[data-flip-id]` rects prior to tab filtering. */
export function captureFlipRects(
  containerEl: HTMLElement | null,
  selector = '[data-flip-id]'
): Map<string, DOMRect> {
  const rects = new Map<string, DOMRect>();
  if (!containerEl) return rects;
  containerEl.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    const id = el.dataset.flipId;
    if (id) rects.set(id, el.getBoundingClientRect());
  });
  return rects;
}

/** Fast native WAAPI FLIP layout transition (240ms) for filtered grid items. */
export function playFlipLayout(
  containerEl: HTMLElement | null,
  prevRects: Map<string, DOMRect>,
  selector = '[data-flip-id]',
  durationSec = 0.24
): void {
  if (!containerEl) return;
  const duration = Math.round(durationSec * 1000);

  containerEl.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    const id = el.dataset.flipId;
    const prev = id ? prevRects.get(id) : undefined;
    const next = el.getBoundingClientRect();

    if (!prev) {
      el.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.96)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        { duration, easing: EASE_OUT }
      );
      return;
    }

    const dx = prev.left - next.left;
    const dy = prev.top - next.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

    el.animate(
      [
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.98)` },
        { transform: 'translate3d(0, 0, 0) scale(1)' },
      ],
      { duration, easing: EASE_OUT }
    );
  });
}
