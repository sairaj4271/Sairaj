import { useMemo } from 'react';
import { motion } from 'framer-motion';
import './CelebrationBurst.css';

interface CelebrationBurstProps {
  /** Number of particles. */
  count?: number;
  /** Changing this value replays the burst. */
  burstKey: number;
}

const PETAL_COLORS = ['#f2c4c0', '#e9a5a5', '#d98c8c', '#f6dcd6'];
const CONFETTI_COLORS = ['#d4af70', '#e8d28f', '#6e1f2f', '#b08a45', '#f4e3a8'];

/** One-shot rose-petal and gold/wine confetti burst from the centre of its container. */
export function CelebrationBurst({ count = 46, burstKey }: CelebrationBurstProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const isPetal = i % 2 === 0;
        const angle = Math.random() * Math.PI * 2;
        const power = 90 + Math.random() * 150;
        return {
          id: `${burstKey}-${i}`,
          isPetal,
          color: isPetal
            ? PETAL_COLORS[i % PETAL_COLORS.length]
            : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          dx: Math.cos(angle) * power,
          dy: Math.sin(angle) * power * 0.7 - 60,
          fall: 160 + Math.random() * 160,
          spin: (Math.random() - 0.5) * 900,
          delay: Math.random() * 0.15,
          duration: 2.2 + Math.random() * 1.1,
          size: isPetal ? 10 + Math.random() * 8 : 6 + Math.random() * 5,
        };
      }),
    [count, burstKey],
  );

  return (
    <div className="celebration-burst" aria-hidden="true">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className={p.isPetal ? 'burst-petal' : 'burst-confetti'}
          style={{ background: p.color, width: p.size, height: p.isPetal ? p.size * 1.25 : p.size * 0.45 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
          animate={{
            x: [0, p.dx, p.dx * 1.15],
            y: [0, p.dy, p.dy + p.fall],
            rotate: p.spin,
            opacity: [1, 1, 0],
            scale: [0.4, 1, 0.9],
          }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut', times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
