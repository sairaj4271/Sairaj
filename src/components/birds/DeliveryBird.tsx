import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Parakeet } from './Parakeet';
import { BIRD_ASPECT, birdWidthFor } from './birdConfig';
import { reserveBirdStage } from './birdDirector';

interface DeliveryBirdProps {
  /** Start the delivery (e.g. once the loader has faded). */
  play: boolean;
  /** Where to deliver: the closed invitation book. */
  getTarget: () => DOMRect | null;
}

/** Timeline in seconds. */
const T = { total: 3.4, arrive: 0.5, release: 0.62 };
/** Wait for the loader's fade-out before flying in. */
const START_DELAY_MS = 900;

interface Plan {
  w: number;
  xs: number[];
  ys: number[];
  card: { x0: number; y0: number; x1: number; y1: number };
}

/**
 * Opening moment: the storyteller parakeet flies in from off-screen carrying a small golden
 * invitation card, hovers just above the book's top-right corner (clear of the title and the
 * Ganesha artwork), releases the card onto the book and flies away. Does not block the book:
 * guests can tap it at any time. Skipped for reduced-motion visitors.
 */
export function DeliveryBird({ play, getTarget }: DeliveryBirdProps) {
  const reduce = useReducedMotion();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [released, setReleased] = useState(false);
  // If the guest scrolls away from the book during the delivery, fade the bird out.
  const [scrolledAway, setScrolledAway] = useState(false);

  useEffect(() => {
    if (!plan) return;
    const startY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 80) setScrolledAway(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [plan]);

  useEffect(() => {
    if (!play || reduce) return;
    let rel: ReturnType<typeof setTimeout>;
    let done: ReturnType<typeof setTimeout>;
    // let the loading screen finish fading first
    const begin = setTimeout(() => {
      const r = getTarget();
      // skip if the guest has already scrolled the book out of view
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      reserveBirdStage('opening', T.total);

      const vw = window.innerWidth;
      const w = Math.round(birdWidthFor(vw) * 1.05);
      const h = w * BIRD_ASPECT;
      // hover so the bird sits above the book, with the card hanging over its top-right corner
      const hoverX = r.right - w * 0.6;
      const hoverY = Math.max(6, r.top - h * 1.05);
      const startX = -w - 40;
      const startY = Math.max(10, window.innerHeight * 0.06);
      const midX = vw * 0.28;
      const midY = Math.max(6, hoverY - h * 0.6);
      const exitX = vw + w + 40;
      const exitY = -h - 30;
      // the card hangs at about (78%, 82%) of the bird box
      const cardX = hoverX + w * 0.79 - 17;
      const cardY = hoverY + h * 0.82 - 12;

      setPlan({
        w,
        xs: [startX, midX, hoverX, hoverX + 4, exitX],
        ys: [startY, midY, hoverY, hoverY - 3, exitY],
        card: { x0: cardX, y0: cardY, x1: r.left + r.width * 0.5 - 17, y1: r.top + r.height * 0.1 },
      });
      rel = setTimeout(() => setReleased(true), T.total * T.release * 1000);
      done = setTimeout(() => setPlan(null), (T.total + 0.4) * 1000);
    }, START_DELAY_MS);
    return () => {
      clearTimeout(begin);
      clearTimeout(rel);
      clearTimeout(done);
    };
    // getTarget is read once at start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, reduce]);

  if (!plan) return null;

  return (
    <div
      className="bird-layer bird-layer--fixed"
      aria-hidden="true"
      style={{ opacity: scrolledAway ? 0 : 1, transition: 'opacity 0.35s ease' }}
    >
      <motion.div
        className="bird"
        style={{ width: plan.w }}
        initial={{ x: plan.xs[0], y: plan.ys[0], rotate: 0, opacity: 0 }}
        animate={{ x: plan.xs, y: plan.ys, rotate: [6, -3, 0, 0, -12], opacity: 1 }}
        transition={{
          default: { duration: T.total, times: [0, 0.3, T.arrive, T.release + 0.06, 1], ease: 'easeInOut' },
          opacity: { duration: 0.25 },
        }}
      >
        <div className="parakeet-flight__bob">
          <Parakeet flap={0.16} ringed carrying={!released} />
        </div>
      </motion.div>

      {released && (
        <motion.div
          className="delivered-card"
          initial={{ x: plan.card.x0, y: plan.card.y0, scale: 1, opacity: 1, rotate: 4 }}
          animate={{
            x: plan.card.x1,
            y: plan.card.y1,
            scale: [1, 1.05, 0.55],
            opacity: [1, 1, 0],
            rotate: [4, -6, 0],
            boxShadow: ['0 4px 10px rgba(58,30,10,0.3)', '0 0 22px 8px rgba(244,222,160,0.85)', '0 0 0 0 rgba(244,222,160,0)'],
          }}
          transition={{ duration: 1.0, ease: [0.4, 0, 0.3, 1], times: [0, 0.6, 1] }}
        />
      )}
    </div>
  );
}
