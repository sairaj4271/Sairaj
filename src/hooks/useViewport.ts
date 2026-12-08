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

/** Current viewport size (excluding scrollbar), updated on resize / orientation change. */
export function useViewport(): Viewport {
  const [size, setSize] = useState<Viewport>(read);

  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return size;
}
