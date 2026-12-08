import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Parakeet } from '@/components/birds/Parakeet';
import { BIRD_ASPECT, MIN_BIRD_WIDTH, birdWidthFor } from '@/components/birds/birdConfig';
import { reserveBirdStage } from '@/components/birds/birdDirector';

interface FlightPlan {
  id: string;
  /** 1 = left to right, -1 = right to left */
  dir: 1 | -1;
  /** Position inside the bird lane (0 = top, 1 = bottom) at start, middle and end. */
  lane: [number, number, number];
  delay: number;
  duration: number;
  flap: number;
  scale: number;
  ringed: boolean;
}

/** The storyteller (ringed male) and, this once, his companion; gone before the curtains settle. */
const FLIGHTS: FlightPlan[] = [
  { id: 'raja', dir: 1, lane: [0.9, 0.35, 0.6], delay: 0.4, duration: 2.9, flap: 0.17, scale: 1, ringed: true },
  { id: 'rani', dir: -1, lane: [0.15, 0.6, 0.3], delay: 0.95, duration: 2.6, flap: 0.15, scale: 0.86, ringed: false },
];
const TOTAL_S = Math.max(...FLIGHTS.map((f) => f.delay + f.duration));

interface Lane {
  /** px relative to the stage wrapper's top (negative = above the photo) */
  top: number;
  height: number;
}

/**
 * Rose-ringed parakeets that fly once across the screen while the golden curtain opens, then
 * unmount for good. They use the dedicated lane between the reception heading and the photo
 * (see `.rcp-hero` margin), so they never cross the photograph or the reception text.
 * Click-through; clipped by the section, so no horizontal scroll.
 */
export function ParakeetFlight({ play }: { play: boolean }) {
  const [lane, setLane] = useState<Lane | null>(null);

  useEffect(() => {
    if (!play) return;
    const hero = document.querySelector('#reception .rcp-hero');
    const wrap = document.querySelector('#reception .rcp-stage-wrap');
    if (!hero || !wrap) return;
    const gap = wrap.getBoundingClientRect().top - hero.getBoundingClientRect().bottom;
    if (gap < 40) return;
    reserveBirdStage('reception', TOTAL_S);
    setLane({ top: -gap + 4, height: gap - 8 });
    const t = setTimeout(() => setLane(null), (TOTAL_S + 0.3) * 1000);
    return () => clearTimeout(t);
  }, [play]);

  if (!lane) return null;

  const bw = Math.min(birdWidthFor(window.innerWidth) * 1.15, (lane.height - 4) / BIRD_ASPECT);
  if (bw < MIN_BIRD_WIDTH) return null;
  const span = window.innerWidth;

  return (
    <div className="parakeet-layer" aria-hidden="true">
      {FLIGHTS.map((f) => {
        const w = Math.round(bw * f.scale);
        const free = Math.max(0, lane.height - w * BIRD_ASPECT);
        const ys = f.lane.map((v) => Math.round(lane.top + free * v));
        const from = f.dir === 1 ? -w - 20 : span + 20;
        const to = f.dir === 1 ? span + 20 : -w - 20;
        return (
          <motion.div
            key={f.id}
            className="parakeet-flight"
            style={{ width: w }}
            initial={{ x: from, y: ys[0], rotate: 0, opacity: 0 }}
            animate={{ x: [from, to], y: ys, rotate: [f.dir * 3, f.dir * -4, f.dir * -1], opacity: [0, 1, 1, 1] }}
            transition={{ duration: f.duration, delay: f.delay, ease: [0.4, 0.05, 0.55, 0.95] }}
          >
            <div className="parakeet-flight__bob" style={{ transform: f.dir === -1 ? 'scaleX(-1)' : undefined }}>
              <Parakeet flap={f.flap} ringed={f.ringed} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
