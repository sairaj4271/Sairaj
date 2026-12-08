import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Parakeet } from './Parakeet';
import { BIRD_ASPECT, MIN_BIRD_WIDTH, birdWidthFor, type BirdMoment } from './birdConfig';
import { requestBirdMoment } from './birdDirector';

interface Lane {
  /** px from the top of the container */
  top: number;
  /** usable height in px */
  height: number;
}

interface BirdFlightProps {
  moment: BirdMoment;
  /** Element whose visibility triggers the pass (usually the section). */
  triggerRef: RefObject<Element | null>;
  /** Free horizontal band (no text/photos) the birds may use, relative to the container. */
  getLane: () => Lane | null;
  /** Start only when true (in addition to being in view). */
  enabled?: boolean;
}

interface Planned {
  key: string;
  width: number;
  from: number;
  to: number;
  ys: number[];
  pass: BirdMoment['birds'][number];
}

/**
 * One-shot parakeet pass across a free band of its (position: relative, overflow: hidden)
 * container. Plays once when the trigger comes into view, then unmounts. Never rendered for
 * reduced-motion visitors; click-through so it never blocks interaction.
 */
export function BirdFlight({ moment, triggerRef, getLane, enabled = true }: BirdFlightProps) {
  const reduce = useReducedMotion();
  const inView = useInView(triggerRef, { once: true, amount: 0.35 });
  const [planned, setPlanned] = useState<Planned[] | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inView || !enabled || reduce) return;
    const total = Math.max(...moment.birds.map((b) => b.delay + b.duration));
    const wait = requestBirdMoment(moment.id, total);
    if (wait === null) return;

    let clear: ReturnType<typeof setTimeout>;
    const start = setTimeout(() => {
      const lane = getLane();
      const span = layerRef.current?.clientWidth ?? window.innerWidth;
      if (!lane) return;
      let width = birdWidthFor(window.innerWidth);
      // shrink to fit the lane; skip if it would be too small to read as a parakeet
      width = Math.min(width, Math.floor((lane.height - 6) / BIRD_ASPECT));
      if (width < MIN_BIRD_WIDTH) return;
      setPlanned(
        moment.birds.map((b, i) => {
          const w = Math.round(width * (b.scale ?? 1));
          const free = Math.max(0, lane.height - w * BIRD_ASPECT);
          return {
            key: `${moment.id}-${i}`,
            width: w,
            from: b.dir === 1 ? -w - 24 : span + 24,
            to: b.dir === 1 ? span + 24 : -w - 24,
            ys: b.lane.map((f) => Math.round(lane.top + free * f)),
            pass: b,
          };
        }),
      );
      clear = setTimeout(() => setPlanned(null), (total + 0.3) * 1000);
    }, wait);

    return () => {
      clearTimeout(start);
      clearTimeout(clear);
    };
    // getLane is read at start time only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, enabled, reduce, moment]);

  return (
    <div ref={layerRef} className="bird-layer" aria-hidden="true">
      {planned?.map(({ key, width, from, to, ys, pass }) => (
        <motion.div
          key={key}
          className="bird"
          style={{ width }}
          initial={{ x: from, y: ys[0], rotate: 0, opacity: 0 }}
          animate={{ x: [from, to], y: ys, rotate: [pass.dir * 3, pass.dir * -4, pass.dir * -1], opacity: [0, 1, 1, 1] }}
          transition={{ duration: pass.duration, delay: pass.delay, ease: [0.42, 0.05, 0.55, 0.95] }}
        >
          <div className="parakeet-flight__bob" style={{ transform: pass.dir === -1 ? 'scaleX(-1)' : undefined }}>
            <Parakeet flap={pass.flap} ringed={pass.ringed} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/** Lane = the section's top padding (above its heading), which never holds content. */
export function topPaddingLane(el: Element | null): Lane | null {
  if (!el) return null;
  const pad = parseFloat(getComputedStyle(el).paddingTop) || 0;
  return pad > 0 ? { top: 4, height: pad - 8 } : null;
}
