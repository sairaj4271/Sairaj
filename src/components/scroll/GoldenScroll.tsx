import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ScrollRod } from './ScrollRod';
import { Tassel } from './Tassel';
import { HandHint } from './HandHint';
import { CelebrationBurst } from '@/components/effects/CelebrationBurst';
import { PetalShower } from '@/components/effects/PetalShower';
import './GoldenScroll.css';

interface GoldenScrollProps {
  /** Content printed on the parchment; revealed as the scroll unrolls. */
  children: ReactNode;
  /** Called once when the parchment has fully unrolled. */
  onReveal?: () => void;
}

const TAP_SLOP = 6; // px of movement still treated as a tap
const COMMIT_RATIO = 0.3; // release past this fraction and the scroll finishes opening
// Quick start (Ganesh shows within ~1s of a tap) with a soft settle at the end.
const UNROLL_EASE = [0.35, 0.1, 0.25, 1] as const;

/**
 * Traditional golden scroll: a metallic top rod, rolled parchment on a lower rod
 * and a hanging tassel. Drag the tassel down (mouse or touch), or tap it, to unroll.
 * Only the tassel captures the pointer, so normal page scrolling is never blocked.
 */
export function GoldenScroll({ children, onReveal }: GoldenScrollProps) {
  const reduce = useReducedMotion();
  const pull = useMotionValue(0); // visible parchment height in px
  const tilt = useMotionValue(0);
  const tassleTilt = useSpring(tilt, { stiffness: 260, damping: 9 });

  const contentRef = useRef<HTMLDivElement>(null);
  const fullRef = useRef(0);
  const drag = useRef<{ x: number; y: number; start: number; moved: number } | null>(null);
  const committed = useRef(false);

  const [interacted, setInteracted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  // Rose petals start the instant the guest first touches / taps the tassel.
  const [showerOn, setShowerOn] = useState(false);
  const startShower = useCallback(() => setShowerOn(true), []);

  // Track the full parchment height (fonts/images can change it).
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const measure = () => {
      fullRef.current = el.offsetHeight;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /**
   * Finish unrolling. Timeline for a tap (from closed): petals at 0s, parchment starts
   * at ~0.25s, Ganesh by ~0.8s, date/details through ~2s, fully open at ~2.65s.
   */
  const reveal = useCallback(() => {
    if (committed.current) return;
    committed.current = true;
    setInteracted(true);
    startShower();
    tilt.set(0);
    const remaining = 1 - pull.get() / Math.max(fullRef.current, 1);
    animate(pull, fullRef.current, {
      delay: reduce || remaining < 0.95 ? 0 : 0.25,
      duration: reduce ? 0.2 : 0.6 + 1.8 * remaining,
      ease: UNROLL_EASE,
      onComplete: () => {
        setRevealed(true);
        setBurstKey((k) => k + 1);
        onReveal?.();
      },
    });
  }, [onReveal, pull, reduce, startShower, tilt]);

  const onPointerMove = (e: { clientX: number; clientY: number }) => {
    const d = drag.current;
    if (!d || committed.current) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.moved = Math.max(d.moved, Math.hypot(dx, dy));
    if (d.moved > TAP_SLOP) setInteracted(true);
    const full = fullRef.current;
    const next = Math.min(full, Math.max(0, d.start + dy));
    pull.set(next);
    tilt.set(Math.max(-22, Math.min(22, -dx * 0.35)));
    if (next >= full * 0.92) {
      drag.current = null;
      reveal();
    }
  };

  const endDrag = () => {
    detachWindow.current?.();
    const d = drag.current;
    drag.current = null;
    tilt.set(0);
    if (!d || committed.current) return;
    if (d.moved <= TAP_SLOP || pull.get() > fullRef.current * COMMIT_RATIO) {
      reveal(); // tap, or pulled far enough
    } else {
      animate(pull, 0, { type: 'spring', stiffness: 260, damping: 26 }); // roll back up
    }
  };

  // While dragging, listen on window too, so a release anywhere (even if the
  // browser drops pointer capture) always finishes or rolls back the scroll.
  const detachWindow = useRef<(() => void) | null>(null);
  useEffect(() => () => detachWindow.current?.(), []);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (committed.current || drag.current) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* not capturable; the window listeners below still track the drag */
    }
    drag.current = { x: e.clientX, y: e.clientY, start: pull.get(), moved: 0 };
    startShower(); // petals begin as soon as the pull starts
    const move = (ev: globalThis.PointerEvent) => onPointerMove(ev);
    const up = () => endDrag();
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    detachWindow.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      detachWindow.current = null;
    };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      reveal();
    }
  };

  return (
    <div className={`golden-scroll ${revealed ? 'is-revealed' : ''}`}>
      <ScrollRod className="golden-scroll__rod-top" />

      <motion.div className="golden-scroll__paper" style={{ height: revealed ? 'auto' : pull }}>
        <div ref={contentRef} className="golden-scroll__content">
          {children}
        </div>
      </motion.div>

      <div className="golden-scroll__bottom">
        <ScrollRod rolled className="golden-scroll__rod-bottom" />
        <motion.button
          type="button"
          className="golden-scroll__tassel"
          style={{ rotate: tassleTilt }}
          aria-label={revealed ? 'Save the date revealed' : 'Pull the tassel to reveal the date'}
          aria-disabled={revealed}
          onPointerDown={onPointerDown}
          onLostPointerCapture={() => drag.current && endDrag()}
          onKeyDown={onKeyDown}
        >
          <Tassel className={interacted ? '' : 'is-idle'} />
        </motion.button>
        {!interacted && <HandHint />}
      </div>

      {showerOn && <PetalShower count={14} />}
      {/* Small floral celebration once fully open (kept light). */}
      {burstKey > 0 && <CelebrationBurst burstKey={burstKey} count={26} />}
    </div>
  );
}
