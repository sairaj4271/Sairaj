import { useEffect, useState } from 'react';

/**
 * Becomes `true` once web fonts and the window have loaded, and at least
 * `minDurationMs` has passed, so the loading screen never just flickers.
 */
export function usePageReady(minDurationMs = 1800): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const minDelay = new Promise((r) => setTimeout(r, minDurationMs));
    const windowLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((r) => window.addEventListener('load', r, { once: true }));
    const fonts = document.fonts?.ready ?? Promise.resolve();
    // Never block forever on a slow network.
    const safety = new Promise((r) => setTimeout(r, 6000));

    Promise.race([Promise.all([minDelay, windowLoaded, fonts]), safety]).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [minDurationMs]);

  return ready;
}
