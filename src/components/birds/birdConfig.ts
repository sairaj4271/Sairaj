/**
 * Central configuration for the storyteller parakeets.
 *
 * One primary bird ("Raja", a ringed male) carries the story through the invitation in the
 * repository's section order; a second bird ("Rani", unringed female) joins only occasionally.
 * Directions alternate so the bird appears to keep travelling down the page with the guest.
 */

export interface BirdPass {
  /** 1 = left → right, -1 = right → left */
  dir: 1 | -1;
  /** Seconds after the trigger. */
  delay: number;
  /** Crossing time in seconds. */
  duration: number;
  /** Wing-beat cycle in seconds. */
  flap: number;
  ringed: boolean;
  /** Vertical position inside the bird lane at start, middle, end (0 = top, 1 = bottom). */
  lane: [number, number, number];
  /** Size relative to the primary bird. */
  scale?: number;
}

export interface BirdMoment {
  id: string;
  birds: BirdPass[];
}

const primary = (dir: 1 | -1, lane: [number, number, number], delay = 0.15): BirdPass => ({
  dir,
  delay,
  duration: 2.6,
  flap: 0.17,
  ringed: true,
  lane,
});

/** Moments in the actual section order of the site. */
export const BIRD_MOMENTS = {
  /** Opening: delivery flight is choreographed separately (see DeliveryBird). */
  bookReveal: { id: 'book-reveal', birds: [primary(-1, [0.7, 0.3, 0.5])] },
  couple: { id: 'couple', birds: [primary(1, [0.8, 0.35, 0.55])] },
  families: { id: 'families', birds: [primary(-1, [0.55, 0.3, 0.5])] },
  saveTheDate: { id: 'save-the-date', birds: [primary(1, [0.6, 0.25, 0.45])] },
  // Reception curtain reveal keeps its own two-bird choreography (ParakeetFlight).
  ourStory: {
    id: 'our-story',
    birds: [
      primary(1, [0.75, 0.3, 0.5]),
      { dir: 1, delay: 0.55, duration: 2.8, flap: 0.15, ringed: false, lane: [0.35, 0.65, 0.45], scale: 0.85 },
    ],
  },
  location: { id: 'location', birds: [primary(-1, [0.7, 0.4, 0.6])] },
  /** Farewell: one graceful pass above the closing wishes. */
  closing: { id: 'closing', birds: [{ ...primary(1, [0.7, 0.3, 0.5], 0.6), duration: 3.2 }] },
} satisfies Record<string, BirdMoment>;

/** Primary bird width (px) for a given viewport width. */
export function birdWidthFor(viewportWidth: number) {
  return Math.round(Math.min(150, Math.max(92, viewportWidth * 0.1)));
}

/** Bird height is half its width (viewBox 200x100). */
export const BIRD_ASPECT = 0.5;

/** Smallest lane in which a bird is still clearly readable; below this the pass is skipped. */
export const MIN_BIRD_WIDTH = 72;
