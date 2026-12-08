import { useMemo } from 'react';
import { motion } from 'framer-motion';
import './PetalShower.css';

interface PetalShowerProps {
  /** Number of petals (halved automatically on small screens). */
  count?: number;
}

const HUES = ['#f2c4c0', '#e9a5a5', '#f6dcd6', '#d98c8c', '#f0d2b6'];

/**
 * A single, finite shower of rose petals that falls once through its container.
 * Mount it at the moment the shower should start; it does not loop.
 */
export function PetalShower({ count = 14 }: PetalShowerProps) {
  const total = typeof window !== 'undefined' && window.innerWidth < 640 ? Math.ceil(count * 0.6) : count;

  const petals = useMemo(
    () =>
      Array.from({ length: total }, (_, i) => ({
        id: i,
        left: 4 + Math.random() * 92,
        size: 10 + Math.random() * 9,
        delay: i * 0.11 + Math.random() * 0.15, // first petals appear immediately
        duration: 2.6 + Math.random() * 1.2,
        drift: (Math.random() - 0.5) * 90,
        spin: (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 260),
        hue: HUES[i % HUES.length],
      })),
    [total],
  );

  return (
    <div className="petal-shower" aria-hidden="true">
      {petals.map((p) => (
        <motion.svg
          key={p.id}
          className="petal-shower__petal"
          width={p.size}
          height={p.size * 1.3}
          viewBox="0 0 20 26"
          style={{ left: `${p.left}%` }}
          initial={{ top: '-4%', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            top: ['-4%', '104%'],
            x: [0, p.drift * 0.6, p.drift],
            rotate: p.spin,
            opacity: [0, 0.95, 0.95, 0],
          }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn', times: [0, 0.15, 0.85, 1] }}
        >
          <path d="M10 1 C17 6 19 15 10 25 C1 15 3 6 10 1 Z" fill={p.hue} />
          <path d="M10 4 Q11 14 10 22" stroke="rgba(255,255,255,0.45)" strokeWidth={0.8} fill="none" />
        </motion.svg>
      ))}
    </div>
  );
}
