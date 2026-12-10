import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { FloatingPetals } from '@/components/effects/FloatingPetals';
import { Parakeet } from '@/components/birds/Parakeet';
import { GaneshAura, GoldLotus } from './GaneshAura';
import './LoadingScreen.css';

const EASE = [0.22, 1, 0.36, 1] as const;

/** On exit, the scene dissolves around the birds while they fly away (birds are not faded). */
const fade: Variants = {
  leave: { opacity: 0, transition: { delay: 0.2, duration: 0.85, ease: 'easeInOut' } },
};

/** Champagne-gold dust motes (deterministic positions; fewer shown on phones via CSS). */
const DUST = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * n) * 10000;
    return v - Math.floor(v);
  };
  return { left: 4 + r(12.9) * 92, top: 10 + r(78.2) * 80, size: 2 + r(39.4) * 2.5, delay: -r(5.1) * 9, dur: 7 + r(93.7) * 5 };
});

/**
 * The two parakeets: each glides in from its own side to hover beside the emblem, then, when
 * loading completes, rises away across the top (they cross above the emblem as they leave).
 */
function LoaderBird({ side }: { side: 'left' | 'right' }) {
  const dir = side === 'left' ? 1 : -1; // direction of travel on entry
  const variants: Variants = {
    hidden: { x: `${-dir * 55}vw`, y: '-6vh', opacity: 0, rotate: dir * 6 },
    show: {
      x: 0,
      y: 0,
      opacity: 1,
      rotate: 0,
      transition: { duration: 1.6, delay: side === 'left' ? 0.2 : 0.45, ease: EASE, opacity: { duration: 0.4 } },
    },
    leave: {
      x: `${dir * 48}vw`,
      y: '-42vh',
      rotate: dir * -14,
      opacity: [1, 1, 0],
      transition: { duration: 1.05, ease: [0.5, 0, 0.75, 0.4], delay: side === 'left' ? 0 : 0.08 },
    },
  };

  return (
    <motion.div className={`loader-bird loader-bird--${side}`} variants={variants} aria-hidden="true">
      <div className="loader-bird__hover">
        <div style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}>
          <Parakeet flap={side === 'left' ? 0.17 : 0.19} ringed={side === 'left'} />
        </div>
      </div>
    </motion.div>
  );
}

interface LoadingScreenProps {
  /**
   * The browser blocked music from starting on its own: keep the Ganesha screen up and invite
   * the guest to tap. A tap anywhere calls `onBegin` (which starts the music within the tap).
   */
  awaitingTap?: boolean;
  onBegin?: () => void;
}

/** Full-screen intro loader. Mount inside <AnimatePresence> so it can play its farewell. */
export function LoadingScreen({ awaitingTap = false, onBegin }: LoadingScreenProps) {
  const reduce = useReducedMotion();
  // While it fades out (birds flying away), let taps go straight through to the book.
  const leaving = !useIsPresent();

  return (
    <motion.div
      className="loading-screen"
      role="status"
      aria-live="polite"
      initial="hidden"
      animate="show"
      exit="leave"
      // stays mounted until the birds have left; its children fade individually
      variants={{ leave: { opacity: 1, transition: { duration: reduce ? 0.6 : 1.15 } } }}
      onClick={awaitingTap && !leaving ? onBegin : undefined}
      style={leaving ? { pointerEvents: 'none' } : awaitingTap ? { cursor: 'pointer' } : undefined}
    >
      <motion.div className="loading-screen__backdrop" variants={fade} aria-hidden="true" />
      {!reduce && (
        <motion.div className="loading-screen__dust" variants={fade} aria-hidden="true">
          {DUST.map((d, i) => (
            <span
              key={i}
              style={{
                left: `${d.left}%`,
                top: `${d.top}%`,
                width: d.size,
                height: d.size,
                animationDelay: `${d.delay}s`,
                animationDuration: `${d.dur}s`,
              }}
            />
          ))}
        </motion.div>
      )}
      <motion.div className="loading-screen__petals" variants={fade} aria-hidden="true">
        <FloatingPetals count={6} />
      </motion.div>

      <div className="loading-screen__emblem">
        <motion.span className="loading-screen__halo-wrap" variants={fade} aria-hidden="true">
          <span className="loading-screen__halo" />
        </motion.span>
        <GaneshAura fade={fade} />
        <motion.div className="loading-screen__fill" variants={fade}>
          <motion.div
            className="loading-screen__ring"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>
        <GoldLotus fade={fade} />
        <motion.div variants={fade}>
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: [0.97, 1.03, 0.97] }}
            transition={{
              opacity: { duration: 0.8 },
              scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <GaneshEmblem size={110} />
          </motion.div>
        </motion.div>

        {!reduce && (
          <>
            <LoaderBird side="left" />
            <LoaderBird side="right" />
          </>
        )}
      </div>

      <motion.div className="loading-screen__bar" variants={fade} aria-hidden="true">
        <span className="loading-screen__glint" />
      </motion.div>
      {/* heading and button sit in their own rows (normal flow), so they can never overlap */}
      <motion.div className="loading-screen__text" variants={fade}>
        <motion.p
          className="loading-screen__label"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
        >
          A Beautiful Celebration Awaits
        </motion.p>
      </motion.div>
      {/* the row is always reserved, so the screen never shifts when the button appears */}
      <motion.div className="loading-screen__action" variants={fade}>
        <AnimatePresence>
          {awaitingTap && (
            <motion.button
              key="begin"
              type="button"
              className="loading-screen__begin"
              autoFocus
              onClick={(e) => {
                e.stopPropagation();
                onBegin?.();
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } }}
            >
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
                <path d="M5.5 3.5v9l7-4.5z" fill="currentColor" />
              </svg>
              Tap to Begin the Experience
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
