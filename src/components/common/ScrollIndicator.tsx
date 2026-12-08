import { motion, useReducedMotion } from 'framer-motion';

interface ScrollIndicatorProps {
  /** id of the element to scroll to. */
  targetId: string;
  label?: string;
  /** Compact cue (label + arrow, no mouse outline) for tight spaces such as under the book. */
  compact?: boolean;
  className?: string;
}

/** Animated "scroll" cue that smooth-scrolls to the next section when tapped. */
export function ScrollIndicator({ targetId, label = 'Scroll', compact = false, className }: ScrollIndicatorProps) {
  const reduce = useReducedMotion();

  const go = () => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      className={`scroll-indicator ${compact ? 'scroll-indicator--compact' : ''} ${className ?? ''}`}
      onClick={go}
      aria-label={`${label} to next section`}
    >
      <span className="scroll-indicator__label">{label}</span>
      {!compact && (
        <span className="scroll-indicator__mouse" aria-hidden="true">
          <motion.span
            className="scroll-indicator__wheel"
            animate={reduce ? undefined : { y: [0, 10, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      )}
      <motion.svg
        width="14"
        height="10"
        viewBox="0 0 14 10"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        animate={reduce ? undefined : { y: [0, 4, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M1 1 L7 7 L13 1" />
      </motion.svg>
    </button>
  );
}
