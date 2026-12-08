import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * One soft champagne-gold light sweep across the top of the Grand Reception, played once
 * when the guest arrives. It sits behind the content (z 0) and never repeats.
 */
export function GoldSweep() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div ref={ref} className="rcp-sweep" aria-hidden="true">
      <motion.span
        className="rcp-sweep__band"
        initial={{ x: '-130%', opacity: 0 }}
        animate={inView ? { x: '130%', opacity: [0, 1, 1, 0] } : undefined}
        transition={{ duration: 2.4, delay: 0.25, ease: [0.45, 0, 0.25, 1], opacity: { duration: 2.4, delay: 0.25, times: [0, 0.2, 0.75, 1] } }}
      />
    </div>
  );
}
