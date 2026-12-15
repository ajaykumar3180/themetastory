import { siteData } from '../data/siteData';

export const CAMPAIGN_FILM_URL =
  'https://cdn.shopify.com/videos/c/vp/2ea7bf0f5b3641fbb17da72eb97a0844/2ea7bf0f5b3641fbb17da72eb97a0844.HD-720p-1.6Mbps-85699323.mp4';

let started = false;
const warmedUrls = new Set<string>();

/** True when the visitor requested Save-Data or is on a 2G connection. */
export function isConstrainedConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return Boolean(nav.connection?.saveData || nav.connection?.effectiveType === '2g');
}

/**
 * Sequentially warm the opening 1.5 MB of each video in the HTTP cache after the
 * primary brand film has buffered, so clicking any reel plays without cold-start delay.
 */
export function startBackgroundVideoWarmup(): void {
  if (started || typeof window === 'undefined') return;
  started = true;

  if (isConstrainedConnection()) {
    return;
  }

  const urls: string[] = [
    CAMPAIGN_FILM_URL,
    ...siteData.reelPortfolio.items
      .map((item) => item.videoUrl)
      .filter((u): u is string => Boolean(u)),
  ];

  const run = async () => {
    for (const url of urls) {
      if (warmedUrls.has(url)) continue;
      warmedUrls.add(url);
      try {
        await fetch(url, {
          headers: { Range: 'bytes=0-1572863' },
          cache: 'force-cache',
        });
      } catch {
        // Ignore network errors during background warmup
      }
    }
  };

  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
      () => {
        void run();
      },
      { timeout: 1500 }
    );
  } else {
    globalThis.setTimeout(() => {
      void run();
    }, 300);
  }
}
