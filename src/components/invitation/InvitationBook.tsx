import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useViewport } from '@/hooks/useViewport';
import { weddingData } from '@/data/weddingData';
import { BookCover, BookCoverInside } from './BookCover';
import { BookPage } from './BookPage';
import { TapHint } from './TapHint';
import './InvitationBook.css';

interface InvitationBookProps {
  /** Called whenever the book opens (true) or closes (false). */
  onToggle?: (open: boolean) => void;
  /**
   * Automatic presentation: when this becomes true the book opens by itself (once), using the
   * same opening animation and tap lock as a manual tap. Ignored if the book is already open.
   */
  autoOpen?: boolean;
  /**
   * The guest deliberately used the book: a tap / click, a horizontal swipe across it, or
   * Enter / Space. A vertical swipe that scrolls the page does NOT count.
   */
  onUserInteract?: () => void;
  /** Called when an opening has fully finished (cover open, spread settled). */
  onOpenSettled?: () => void;
}

const BOOK_RATIO = 1.4; // height / width
const OPEN_EASE = [0.65, 0, 0.35, 1] as const;

/**
 * Wine-velvet 3D invitation book. Tap / click / Enter / Space opens the cover;
 * the open spread is re-centred and scaled down to fit narrow screens.
 */
export function InvitationBook({
  onToggle,
  autoOpen = false,
  onUserInteract,
  onOpenSettled,
}: InvitationBookProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const { width: vw, height: vh } = useViewport();

  // One closed page width that fits both viewport width and height.
  const bookW = Math.round(Math.min(vw * 0.78, 360, (vh * 0.68) / BOOK_RATIO));
  // When open the spread is 2x wide; shrink it to fit the screen.
  const openScale = Math.min(1, (vw * 0.88) / (bookW * 2));

  const duration = reduce ? 0 : 1.6;
  const settleTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  // While the cover is moving, extra taps are ignored so a quick double tap can't reverse it
  // mid-turn and leave the book half-open.
  const busyUntil = useRef(0);

  // Notify the parent outside the state updater (updaters must stay pure).
  const toggle = useCallback(() => {
    const now = performance.now();
    if (now < busyUntil.current) return;
    busyUntil.current = now + duration * 1000;
    const next = !open;
    setOpen(next);
    onToggle?.(next);
    if (next) {
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => onOpenSettled?.(), duration * 1000);
    }
  }, [open, onToggle, onOpenSettled, duration]);

  /**
   * One click handler for the whole book (the cover button's own click bubbles up here, so
   * keyboard Enter/Space still works and nothing fires twice). A closed book opens on a tap
   * anywhere on it: mobile browsers can resolve a tap on the tilted 3D cover to the page
   * beneath it, which previously did nothing. An open book closes only via the cover.
   */
  const onBookClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!open || (e.target as Element).closest('.book__cover')) toggle();
  };

  // Horizontal swipe across the book = deliberate book interaction (vertical = page scroll).
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipeStart.current;
    swipeStart.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) onUserInteract?.();
  };
  const onPointerCancel = () => {
    swipeStart.current = null; // the browser took over (page scroll): not a book interaction
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') onUserInteract?.();
  };

  // Automatic presentation: open once when asked, unless the guest already opened it.
  // Goes through `toggle`, so it shares the lock: auto and manual turns can never overlap.
  const autoOpened = useRef(false);
  useEffect(() => {
    if (!autoOpen || autoOpened.current || open) return;
    autoOpened.current = true;
    toggle();
  }, [autoOpen, open, toggle]);

  return (
    <div className="book-stage">
      <motion.div
        className="book-float"
        animate={open || reduce ? { y: 0 } : { y: [0, -10, 0] }}
        transition={open ? { duration: 0.6 } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          onClick={onBookClick}
          // capture phase: the guest's intent is recorded before the tap opens/closes the book
          onClickCapture={onUserInteract}
          onKeyDownCapture={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          className="book"
          style={{ '--book-w': `${bookW}px`, '--book-h': `${Math.round(bookW * BOOK_RATIO)}px` } as CSSProperties}
          initial={false}
          animate={{
            // Shift by half a (scaled) page so the open spread is centred.
            x: open ? `${openScale * 50}%` : '0%',
            scale: open ? openScale : 1,
            rotateX: open ? 0 : 10,
            rotateY: open ? 0 : -14,
          }}
          transition={{ duration, ease: OPEN_EASE }}
        >
          <div className="book__back" aria-hidden="true" />
          <div className="book__edges" aria-hidden="true" />
          <BookPage revealed={open} />

          <motion.button
            type="button"
            className="book__cover"
            aria-label={open ? 'Close the invitation' : 'Open the invitation'}
            aria-expanded={open}
            initial={false}
            animate={{ rotateY: open ? -178 : 0 }}
            transition={{ duration, ease: OPEN_EASE }}
            whileHover={open || reduce ? undefined : { rotateY: -12 }}
            whileTap={open || reduce ? undefined : { scale: 0.985 }}
          >
            <BookCover monogram={weddingData.couple.monogram} />
            <BookCoverInside />
          </motion.button>
        </motion.div>
      </motion.div>

      <TapHint visible={!open} />
    </div>
  );
}
