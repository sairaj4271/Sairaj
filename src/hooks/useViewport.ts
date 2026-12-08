import { useEffect, useState } from 'react';

export interface Viewport {
  width: number;
  height: number;
}

// clientWidth excludes the vertical scrollbar, so layouts never overflow.
const read = (): Viewport => ({
  width: document.documentElement.clientWidth || window.innerWidth,
  height: window.innerHeight,
});

/**
 * Mobile browsers resize the viewport height while scrolling (the address bar slides in
 * and out). Treat height-only changes smaller than this as scrolling, not a real resize,
 * so layouts don't re-render and jump mid-scroll.
 */
const BROWSER_CHROME_PX = 160;

/** Current viewport size (excluding scrollbar), updated on real resizes / orientation change. */
export function useViewport(): Viewport {
  const [size, setSize] = useState<Viewport>(read);

  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = read();
        setSize((prev) => {
          const widthChanged = next.width !== prev.width;
          const bigHeightChange = Math.abs(next.height - prev.height) > BROWSER_CHROME_PX;
          return widthChanged || bigHeightChange ? next : prev;
        });
      });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return size;
}
