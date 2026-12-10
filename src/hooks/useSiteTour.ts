import { useEffect } from 'react';
import { presentSection, wait } from '@/components/storybook/tour';

/** Keys that scroll the page. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar']);
/** Pause after the website appears, before the first glide. */
const START_DELAY_MS = 600;

/**
 * Automatic website tour: once `active` (the opening book has gone), the window glides through
 * the sections in page order, giving each one time to be read (timing shared with the book, see
 * tour.ts). The first time the guest scrolls by hand (wheel, touch drag, scroll keys, scrollbar)
 * or starts typing in a form, the tour stops for the rest of the visit. Skipped entirely for
 * guests who prefer reduced motion.
 */
export function useSiteTour(active: boolean, sectionIds: readonly string[]) {
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let stopped = false;
    const alive = () => !stopped;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      events.forEach(([ev, fn]) => window.removeEventListener(ev, fn, true));
    };

    const onKey = (e: Event) => {
      const k = (e as KeyboardEvent).key;
      const inField = (e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable="true"]');
      if (SCROLL_KEYS.has(k) && !inField) stop();
    };
    // a press on the page's own scrollbar (the root element itself is the target)
    const onPointer = (e: Event) => {
      if (e.target === document.documentElement) stop();
    };
    const onFocus = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('input, textarea, select')) stop();
    };
    const events: [string, EventListener][] = [
      ['wheel', stop],
      ['touchmove', stop],
      ['keydown', onKey],
      ['pointerdown', onPointer],
      ['focusin', onFocus],
    ];
    events.forEach(([ev, fn]) => window.addEventListener(ev, fn, { capture: true, passive: true }));

    void (async () => {
      if (!(await wait(START_DELAY_MS, alive))) return;
      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (!section) continue;
        if (!(await presentSection(section, alive))) return;
      }
      stop(); // reached the closing section: the guest has the page from here
    })();

    return stop;
  }, [active, sectionIds]);
}
