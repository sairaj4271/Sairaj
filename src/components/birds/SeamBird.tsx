import { useRef } from 'react';
import { BirdFlight } from './BirdFlight';
import type { BirdMoment } from './birdConfig';

interface SeamBirdProps {
  moment: BirdMoment;
  /** Content bottom of the section above (the bird stays below it). */
  aboveSelector: string;
  /** Section below whose arrival triggers the pass. */
  belowSectionSelector: string;
  /** Content top of the section below (the bird stays above it). */
  belowContentSelector: string;
}

/** Half-height of the seam layer in px (it straddles the boundary between two sections). */
const REACH = 200;

/**
 * A bird pass along the boundary between two sections: it uses the free space below the
 * upper section's content and above the lower section's content, so neither section's layout
 * needs to change. Place it between the two sections in the page.
 */
export function SeamBird({ moment, aboveSelector, belowSectionSelector, belowContentSelector }: SeamBirdProps) {
  const seamRef = useRef<HTMLDivElement>(null);
  const belowRef = useRef<Element | null>(null);

  const getLane = () => {
    const seam = seamRef.current?.getBoundingClientRect();
    const above = document.querySelector(aboveSelector)?.getBoundingClientRect();
    const below = document.querySelector(belowContentSelector)?.getBoundingClientRect();
    if (!seam || !above || !below) return null;
    const layerTop = seam.top - REACH;
    const top = Math.max(0, above.bottom - layerTop + 6);
    const bottom = Math.min(REACH * 2, below.top - layerTop - 6);
    return bottom - top > 0 ? { top, height: bottom - top } : null;
  };

  // resolve the trigger section lazily (it renders after this component)
  const triggerRef = {
    get current() {
      if (!belowRef.current) belowRef.current = document.querySelector(belowSectionSelector);
      return belowRef.current;
    },
  };

  return (
    <div ref={seamRef} className="bird-seam" aria-hidden="true">
      <div className="bird-seam__layer">
        <BirdFlight moment={moment} triggerRef={triggerRef} getLane={getLane} />
      </div>
    </div>
  );
}
