import { motion, useReducedMotion } from 'framer-motion';
import ganeshLogo from '@/assets/images/ganesh-logo.png';

interface GaneshEmblemProps {
  /** Rendered width/height of the emblem box in px (or any CSS length). The artwork is fitted inside. */
  size?: number | string;
  /** Play a gentle fade-in the first time the emblem scrolls into view. */
  animated?: boolean;
  className?: string;
  title?: string;
}

/**
 * Lord Ganesha logo: the supplied artwork (src/assets/images/ganesh-logo.png),
 * with its white background removed so it sits cleanly on any background.
 */
export function GaneshEmblem({ size = 96, animated = true, className, title = 'Lord Ganesha' }: GaneshEmblemProps) {
  const reduce = useReducedMotion();
  const play = animated && !reduce;

  return (
    <motion.img
      src={ganeshLogo}
      alt={title}
      className={className}
      // Numeric sizes use attributes so page CSS can still resize them (e.g. short screens);
      // CSS lengths like "42%" go in the style.
      width={typeof size === 'number' ? size : undefined}
      height={typeof size === 'number' ? size : undefined}
      style={{
        objectFit: 'contain',
        ...(typeof size === 'string' ? { width: size, height: size } : {}),
      }}
      draggable={false}
      decoding="async"
      // When not animated, leave opacity to CSS (e.g. the faint inside-cover watermark).
      initial={play ? { opacity: 0, y: 6 } : false}
      whileInView={play ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
