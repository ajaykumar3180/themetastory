import { RefObject, useEffect, useState } from 'react';

/** `onScreen` follows visibility; `entered` latches the first time, for one-off entrances. */
export function useOnScreen(ref: RefObject<HTMLElement>, ratio = 0.3) {
  const [state, setState] = useState({ onScreen: false, entered: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const onScreen = entry.intersectionRatio >= ratio;
        setState((s) => ({ onScreen, entered: s.entered || onScreen }));
      },
      { threshold: [0, ratio] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, ratio]);

  return state;
}
