import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './FloatingPetals.css';

interface FloatingPetalsProps {
  /** Number of petals. Halved automatically on small screens. */
  count?: number;
}

interface Petal {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  spin: number;
  hue: string;
}

const HUES = ['#f2c4c0', '#e9a5a5', '#f6dcd6', '#d98c8c', '#f0d2b6'];

// Small seeded PRNG so petals don't reshuffle between renders.
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Decorative rose petals drifting down the screen. Hidden for reduced-motion users. */
export function FloatingPetals({ count = 18 }: FloatingPetalsProps) {
  const reduce = useReducedMotion();
  const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
  const total = isSmall ? Math.ceil(count / 2) : count;

  const petals = useMemo<Petal[]>(() => {
    const rand = seeded(42);
    return Array.from({ length: total }, (_, id) => ({
      id,
      left: rand() * 100,
      size: 10 + rand() * 14,
      duration: 11 + rand() * 10,
      delay: -rand() * 20, // negative: already mid-fall on first paint
      drift: (rand() - 0.5) * 160,
      spin: (rand() > 0.5 ? 1 : -1) * (180 + rand() * 360),
      hue: HUES[Math.floor(rand() * HUES.length)],
    }));
  }, [total]);

  if (reduce) return null;

  return (
    <div className="petals" aria-hidden="true">
      {petals.map((p) => (
        <motion.svg
          key={p.id}
          className="petal"
          width={p.size}
          height={p.size * 1.3}
          viewBox="0 0 20 26"
          style={{ left: `${p.left}%` }}
          initial={{ y: '-10vh', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: '110vh',
            x: [0, p.drift * 0.5, p.drift, p.drift * 0.4],
            rotate: p.spin,
            opacity: [0, 0.9, 0.9, 0],
          }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        >
          <path d="M10 1 C17 6 19 15 10 25 C1 15 3 6 10 1 Z" fill={p.hue} />
          <path d="M10 4 Q11 14 10 22" stroke="rgba(255,255,255,0.45)" strokeWidth={0.8} fill="none" />
        </motion.svg>
      ))}
    </div>
  );
}
