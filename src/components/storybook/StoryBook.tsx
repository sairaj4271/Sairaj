import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { music } from '@/components/music/musicPlayer';
import { BookCoverArt, BookEndpaper } from './BookCoverArt';
import { DivineEffects } from './DivineEffects';
import { StoryBookContext, type BookPhase } from './context';
import { computeLayout, curFor, faceOf, leafCount, pagesAt, type BookLayout, type FaceContent } from './layout';
import { opening, OPENING_SPEED, presentPage, TOUR, wait } from './tour';
import './StoryBook.css';

export interface StoryPage {
  id: string;
  /** Chapter title shown above the open book. */
  title: string;
  content: ReactNode;
}

interface StoryBookProps {
  /** The loading screen has gone: the book may present itself. */
  ready: boolean;
  pages: StoryPage[];
  /** How many pages have their content mounted (the rest are added in idle moments). */
  mounted: number;
  /**
   * The opening is over (shown by itself, or the guest chose to continue): the book hands over
   * to the website and is removed. Called once.
   */
  onFinish?: () => void;
}

/**
 * Seconds for one page turn, the cover opening, and the book settling flat before it opens.
 * All at the opening's pace (1.3x): 1.15 → 0.88 s, 1.7 → 1.31 s, 0.95 → 0.73 s.
 */
const TURN_S = opening(1.15);
const COVER_S = opening(1.7);
const SETTLE_S = opening(0.95);
/** The closed book waits this long for the guest before opening itself (once per visit). */
const OPEN_DELAY_MS = 3000;
/** Golden light from the spine plays for this long before reading begins (2600 → 2000 ms). */
const REVEAL_MS = opening(2600);
/** The open button fades before the book settles (320 → 246 ms). */
const PRE_SETTLE_MS = opening(320);
/** Pause after a page turn before reading the next page (300 → 231 ms). */
const AFTER_TURN_MS = opening(300);
const TURN_EASE = [0.42, 0.06, 0.28, 1] as const;
const SETTLE_EASE = [0.33, 0, 0.2, 1] as const;
/** The closed book rests at an angle, showing its fore-edge and lower edge. */
const CLOSED = { tiltX: 13, tiltY: -19, scale: 0.9 };
/** Gestures that start inside these belong to the page itself (photo carousel, scroll tassel, forms). */
const NO_SWIPE = '.story-carousel, .golden-scroll, [data-no-swipe], input, textarea, select, button, a';

type TourMode = 'auto' | 'manual' | 'done';
type Turning = { leaf: number; dir: 1 | -1 } | null;

/** Page edges peeking out under the top page: one thin line per few leaves, thicker as more remain. */
function stackEdges(leaves: number, dir: 1 | -1) {
  const layers = Math.min(6, Math.max(1, Math.ceil(leaves / 1.5)));
  const out: string[] = [];
  for (let i = 1; i <= layers; i++) {
    out.push(`${dir * i}px ${i * 0.6}px 0 ${i % 2 ? '#e7dcc4' : '#fbf5e8'}`);
  }
  out.push(`${dir * (layers + 1)}px ${layers * 0.6 + 1}px 2px rgba(60, 30, 10, 0.25)`);
  return out.join(', ');
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/** Measures the free area for the book (the space between the title and the controls). */
function useArea() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/* ───────────────────────────── Faces ───────────────────────────── */

interface FaceProps {
  side: 'front' | 'back';
  content: FaceContent;
  host?: HTMLElement;
  /** The page is on show: its live content is attached. */
  shown: boolean;
  /** Steady (not mid-turn): the automatic tour may read it. */
  steady: boolean;
  shade?: MotionValue<number>;
}

/** One side of a leaf: the cover, an endpaper, or a page holding a live section of the invitation. */
const Face = memo(function Face({ side, content, host, shown, steady, shade }: FaceProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const isPage = typeof content === 'number';

  // Move the page's live content (rendered once, through a portal) into this face.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!isPage || !shown || !el || !host) return;
    if (host.parentNode !== el) el.appendChild(host);
    return () => {
      if (host.parentNode === el) el.removeChild(host);
    };
  }, [isPage, shown, host]);

  // "More below" cue for pages longer than the book.
  useEffect(() => {
    const el = scrollRef.current;
    if (!isPage || !shown || !el) return;
    const check = () => setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 12);
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (host) ro.observe(host);
    return () => {
      el.removeEventListener('scroll', check);
      ro.disconnect();
    };
  }, [isPage, shown, host]);

  let body: ReactNode;
  if (content === 'cover') body = <BookCoverArt />;
  else if (!isPage) body = <BookEndpaper kind={content} />;
  else
    body = (
      <div className="sb-paper">
        <div
          ref={scrollRef}
          className="sb-scroll"
          data-shown={shown && steady ? '' : undefined}
          data-side={side}
          tabIndex={shown ? 0 : -1}
        />
        <div className="sb-paper__frame" aria-hidden="true" />
        <div className={`sb-more ${more && shown ? 'is-shown' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 14 9" width="14" height="9">
            <path d="M1 1.5 7 7.5 13 1.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    );

  return (
    <div className={`sb-face sb-face--${side}`}>
      {body}
      <div className="sb-face__gutter" aria-hidden="true" />
      {shade && <motion.div className="sb-face__shade" style={{ opacity: shade }} aria-hidden="true" />}
    </div>
  );
});

/* ───────────────────────────── Leaf ───────────────────────────── */

interface LeafProps {
  index: number;
  mode: BookLayout['mode'];
  pages: number;
  hosts: HTMLElement[];
  flipped: boolean;
  turning: boolean;
  rot: MotionValue<number>;
  z: number;
  shown: Set<number>;
  steady: boolean;
  onCoverTap?: () => void;
}

function Leaf({ index, mode, pages, hosts, flipped, turning, rot, z, shown, steady, onCoverTap }: LeafProps) {
  // while turning: the page lifts towards the guest and its faces shade as they tilt away
  const lift = useTransform(rot, [0, -90, -180], [0, 26, 0]);
  const shadeFront = useTransform(rot, [0, -100], [0, 0.42]);
  const shadeBack = useTransform(rot, [-80, -180], [0.42, 0]);
  const front = faceOf(mode, index, 'front', pages);
  const back = faceOf(mode, index, 'back', pages);
  const hostOf = (c: FaceContent) => (typeof c === 'number' ? hosts[c] : undefined);
  const isShown = (c: FaceContent) => typeof c === 'number' && shown.has(c);

  return (
    <motion.div
      className={`sb-leaf ${index === 0 ? 'sb-leaf--cover' : ''}`}
      style={{
        zIndex: z,
        rotateY: turning ? rot : flipped ? -180 : 0,
        z: turning ? lift : 0,
      }}
      onClick={index === 0 && onCoverTap ? onCoverTap : undefined}
      data-keep-auto={index === 0 && onCoverTap ? '' : undefined}
    >
      <Face
        side="front"
        content={front}
        host={hostOf(front)}
        shown={isShown(front)}
        steady={steady}
        shade={turning ? shadeFront : undefined}
      />
      <Face
        side="back"
        content={back}
        host={hostOf(back)}
        shown={isShown(back)}
        steady={steady}
        shade={turning ? shadeBack : undefined}
      />
    </motion.div>
  );
}

/* ───────────────────────────── The book ───────────────────────────── */

/**
 * The invitation as a luxurious physical storybook. Closed, it rests at an angle showing its
 * spine, gold-embossed cover and page edges. "Open Your Invitation" (or the book itself after a
 * short wait) settles it flat and swings the cover open around the spine; golden light pours
 * from the spine as Radha and Krishna appear, and then each chapter of the invitation is a page
 * turned in 3D, by itself with time to read, until the guest swipes, taps or presses an arrow.
 */
export function StoryBook({ ready, pages, mounted, onFinish }: StoryBookProps) {
  const reduce = !!useReducedMotion();
  const n = pages.length;
  const [areaRef, area] = useArea();
  const layout = useMemo(() => computeLayout(area.w, area.h), [area.w, area.h]);
  const L = leafCount(layout.mode, n);

  // Each page's live content is rendered once (keeping its state) and moved between faces.
  const hosts = useMemo(
    () =>
      pages.map((p) => {
        const el = document.createElement('div');
        el.className = 'sb-host';
        el.dataset.page = p.id;
        return el;
      }),
    [pages],
  );

  const [phase, setPhaseState] = useState<BookPhase>('closed');
  const [cur, setCur] = useState(0);
  const [turning, setTurning] = useState<Turning>(null);
  const [flat, setFlat] = useState(false);
  const [tourMode, setTourMode] = useState<TourMode>('auto');

  const phaseRef = useRef<BookPhase>('closed');
  const curRef = useRef(0);
  const turningRef = useRef(false);
  const modeRef = useRef<TourMode>('auto');
  const tokenRef = useRef(0);
  const layoutRef = useRef(layout);
  const leafCountRef = useRef(L);
  const reduceRef = useRef(reduce);
  layoutRef.current = layout;
  leafCountRef.current = L;
  reduceRef.current = reduce;

  const setPhase = (p: BookPhase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  const rot = useMotionValue(0);
  const tiltX = useMotionValue(reduce ? 0 : CLOSED.tiltX);
  const tiltY = useMotionValue(reduce ? 0 : CLOSED.tiltY);
  const scale = useMotionValue(CLOSED.scale);
  const shift = useMotionValue(0);
  const castOpacity = useTransform(rot, [0, -50, -130, -180], [0, 0.34, 0.22, 0]);

  /** The guest has taken over: no more automatic page turns this visit. */
  const takeManual = useCallback(() => {
    if (modeRef.current !== 'auto') return;
    modeRef.current = 'manual';
    tokenRef.current++;
    setTourMode('manual');
  }, []);

  /** Hands over to the website (once): no more page turns. */
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const finishedRef = useRef(false);
  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    tokenRef.current++;
    onFinishRef.current?.();
  }, []);

  /** Turns one leaf forward (1) or back (-1). Resolves false if it could not turn. */
  const turn = useCallback(
    async (dir: 1 | -1, seconds = TURN_S) => {
      if (turningRef.current) return false;
      const c = curRef.current;
      if (dir === 1 && c >= leafCountRef.current - 1) return false;
      if (dir === -1 && c <= 1) return false; // the book never closes again
      const leaf = dir === 1 ? c : c - 1;
      turningRef.current = true;
      rot.set(dir === 1 ? 0 : -180);
      setTurning({ leaf, dir });
      await nextFrame();
      await animate(rot, dir === 1 ? -180 : 0, { duration: reduceRef.current ? 0 : seconds, ease: TURN_EASE });
      curRef.current = c + dir;
      setCur(c + dir);
      setTurning(null);
      turningRef.current = false;
      return true;
    },
    [rot],
  );

  /** Forward: the next page, or, on the last one, on to the website. */
  const next = useCallback(() => {
    if (turningRef.current) return;
    if (curRef.current >= leafCountRef.current - 1) finish();
    else void turn(1);
  }, [finish, turn]);

  /** Opens the book: the button fades, the book settles flat, and the cover swings open. */
  const open = useCallback(async () => {
    if (phaseRef.current !== 'closed') return;
    setPhase('opening');
    // inside the guest's tap when opened by hand, so browsers allow the music to start
    music.startFromInvitation();
    const r = reduceRef.current;
    await wait(r ? 0 : PRE_SETTLE_MS, () => true);
    const t = { duration: r ? 0 : SETTLE_S, ease: SETTLE_EASE };
    const lay = layoutRef.current;
    await Promise.all([
      animate(tiltX, 0, t),
      animate(tiltY, 0, t),
      animate(scale, 1, t),
      animate(shift, lay.mode === 'spread' ? lay.W / 2 : 0, t),
    ]);
    setFlat(true);
    await nextFrame();
    await nextFrame();
    const light = window.setTimeout(() => setPhase('revealing'), r ? 0 : COVER_S * 420);
    await turn(1, COVER_S);
    window.clearTimeout(light);
    if ((phaseRef.current as BookPhase) !== 'revealing') setPhase('revealing');
    await wait(r ? 200 : REVEAL_MS, () => true);
    setPhase('reading');
  }, [turn, tiltX, tiltY, scale, shift]);

  // The closed book opens by itself after a moment (once per visit) unless the guest has taken over.
  useEffect(() => {
    if (!ready || phase !== 'closed' || tourMode !== 'auto') return;
    const t = window.setTimeout(() => void open(), OPEN_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [ready, phase, tourMode, open]);

  // Automatic reading: each page gets time to be read, long pages glide down, then the page turns.
  useEffect(() => {
    if (phase !== 'reading' || modeRef.current !== 'auto') return;
    const my = ++tokenRef.current;
    const alive = () => tokenRef.current === my && modeRef.current === 'auto';
    void (async () => {
      if (!(await wait(opening(TOUR.firstPageExtraMs), alive))) return;
      while (alive()) {
        const book = areaRef.current;
        const scrollers = Array.from(book?.querySelectorAll<HTMLElement>('.sb-scroll[data-shown]') ?? []).sort(
          (a, b) => (a.dataset.side === 'back' ? 0 : 1) - (b.dataset.side === 'back' ? 0 : 1), // left page first
        );
        for (const sc of scrollers) if (!(await presentPage(sc, alive, OPENING_SPEED))) return;
        if (!alive()) return;
        if (curRef.current >= leafCountRef.current - 1) {
          modeRef.current = 'done';
          setTourMode('done');
          finish(); // the opening has been shown: the book gives way to the website
          return;
        }
        if (!(await turn(1))) return;
        if (!(await wait(AFTER_TURN_MS, alive))) return;
      }
    })();
    return () => {
      tokenRef.current++;
    };
  }, [phase, turn, areaRef, finish]);

  // Rotating a tablet / resizing a window between one page and a spread keeps the same page open.
  const lastMode = useRef(layout.mode);
  useLayoutEffect(() => {
    if (lastMode.current !== layout.mode && curRef.current >= 1) {
      const first = pagesAt(lastMode.current, curRef.current, n)[0] ?? 0;
      const c = Math.min(curFor(layout.mode, first), leafCount(layout.mode, n) - 1);
      curRef.current = c;
      setCur(c);
    }
    lastMode.current = layout.mode;
    if (phaseRef.current !== 'closed' && phaseRef.current !== 'opening') {
      shift.set(layout.mode === 'spread' ? layout.W / 2 : 0);
    }
  }, [layout, n, shift]);

  // Keyboard: arrows turn the pages (and hand control to the guest).
  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      if (phaseRef.current === 'closed') {
        if (dir === 1) {
          e.preventDefault();
          void open();
        }
        return;
      }
      if (phaseRef.current !== 'reading' || finishedRef.current) return;
      e.preventDefault();
      takeManual();
      if (dir === 1) next();
      else void turn(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ready, open, takeManual, turn, next]);

  // Swipe sideways anywhere on the book to turn the page (vertical swipes scroll a long page).
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const onPointerDown = (e: ReactPointerEvent) => {
    // a tap on the open book is the guest taking over (not before it has opened)
    const isOpen = phaseRef.current === 'reading' || phaseRef.current === 'revealing';
    if (isOpen && !(e.target as HTMLElement).closest('[data-keep-auto]')) takeManual();
    swipe.current =
      phaseRef.current === 'reading' && !(e.target as HTMLElement).closest(NO_SWIPE)
        ? { x: e.clientX, y: e.clientY, t: performance.now() }
        : null;
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3 && performance.now() - s.t < 1000) {
      if (dx < 0) next();
      else void turn(-1);
    }
  };

  // Which pages are on show (their live content is attached to the faces).
  const shown = useMemo(() => {
    const s = new Set<number>();
    const add = (leaf: number, side: 'front' | 'back') => {
      if (leaf < 0 || leaf >= L) return;
      const f = faceOf(layout.mode, leaf, side, n);
      if (typeof f === 'number') s.add(f);
    };
    add(cur, 'front');
    if (layout.mode === 'spread') add(cur - 1, 'back');
    if (turning) {
      add(turning.leaf, 'front');
      add(turning.leaf, 'back');
      if (turning.dir === 1) add(turning.leaf + 1, 'front');
      else if (layout.mode === 'spread') add(turning.leaf - 1, 'back');
    }
    return s;
  }, [cur, turning, layout.mode, L, n]);

  const ctx = useMemo(() => ({ phase, isShown: (p: number) => shown.has(p) }), [phase, shown]);

  // Only the leaves around the open spread are rendered.
  const lo = Math.max(0, cur - 2);
  const hi = Math.min(L - 1, cur + 1);
  const leaves: number[] = [];
  for (let i = lo; i <= hi; i++) if (flat || i === 0) leaves.push(i);

  const view = pagesAt(layout.mode, cur, n);
  const chapter = view.map((p) => pages[p]?.title).filter(Boolean).join('  ·  ');
  const opened = phase === 'revealing' || phase === 'reading';
  const lastView = L - 1;
  const remaining = Math.max(0, L - 1 - cur);

  const vars = {
    '--W': `${layout.W}px`,
    '--H': `${layout.H}px`,
    '--T': `${layout.T}px`,
  } as CSSProperties;
  const bookBox = { width: layout.W, height: layout.H, marginLeft: -layout.W / 2, marginTop: -layout.H / 2 };

  return (
    <StoryBookContext.Provider value={ctx}>
      <div
        className={`sb-stage is-${phase} sb-stage--${layout.mode}`}
        data-tour={tourMode}
        data-phase={phase}
        onPointerDownCapture={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
        onWheelCapture={() => {
          if (phaseRef.current === 'reading') takeManual();
        }}
      >
        {/* title row: the welcome line while closed, the chapter once open (same row: nothing shifts) */}
        <header className="sb-head">
          <AnimatePresence mode="wait" initial={false}>
            {!opened ? (
              <motion.h2
                key="welcome"
                className="sb-heading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 10, transition: { duration: 1, delay: 0.3 } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.4 } }}
              >
                A Beautiful Celebration Awaits
              </motion.h2>
            ) : (
              <motion.p
                key={chapter}
                className="sb-chapter"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                aria-live="polite"
              >
                {chapter}
              </motion.p>
            )}
          </AnimatePresence>
        </header>

        <div ref={areaRef} className="sb-area">
          <div className={`sb-float ${phase === 'closed' && !reduce ? 'is-floating' : ''}`} style={vars}>
            <div className="sb-ground" aria-hidden="true" />
            <motion.div
              className={`sb-book ${flat ? 'is-flat' : 'is-3d'} ${opened ? 'is-open' : ''}`}
              style={{ ...bookBox, x: shift, scale, rotateX: tiltX, rotateY: tiltY }}
            >
              {/* boards of the cover peeking around the pages, and the stacked page edges */}
              {flat && <div className="sb-boards" aria-hidden="true" />}
              {flat && <div className="sb-stack sb-stack--right" style={{ boxShadow: stackEdges(remaining, 1) }} aria-hidden="true" />}
              {flat && layout.mode === 'spread' && cur >= 1 && (
                <div className="sb-stack sb-stack--left" style={{ boxShadow: stackEdges(cur - 1, -1) }} aria-hidden="true" />
              )}

              {/* thickness of the closed book: back board, fore-edge, lower edge and spine */}
              {!flat && (
                <div className="sb-block" aria-hidden="true">
                  <div className="sb-block__back" />
                  <div className="sb-block__edge sb-block__edge--fore" />
                  <div className="sb-block__edge sb-block__edge--bottom" />
                  <div className="sb-block__edge sb-block__edge--top" />
                  <div className="sb-block__spine" />
                </div>
              )}

              {leaves.map((i) => {
                const isTurning = turning?.leaf === i;
                const z = isTurning ? 60 : i >= cur ? 40 - (i - cur) : 40 - (cur - 1 - i);
                return (
                  <Leaf
                    key={`${layout.mode}-${i}`}
                    index={i}
                    mode={layout.mode}
                    pages={n}
                    hosts={hosts}
                    flipped={i < cur}
                    turning={isTurning}
                    rot={rot}
                    z={z}
                    shown={shown}
                    steady={!turning}
                    onCoverTap={i === 0 && phase === 'closed' ? () => void open() : undefined}
                  />
                );
              })}

              {/* shadow cast by a turning page onto the pages beneath it */}
              {turning && <motion.div className="sb-cast" style={{ opacity: castOpacity }} aria-hidden="true" />}

              <DivineEffects active={phase === 'revealing' || phase === 'reading'} />
            </motion.div>
          </div>
        </div>

        {/* control row: the open button while closed, the page controls once open */}
        <div className="sb-foot">
          <AnimatePresence mode="wait" initial={false}>
            {phase === 'closed' ? (
              <motion.button
                key="open"
                type="button"
                className="sb-open"
                data-keep-auto=""
                onClick={() => void open()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 8, transition: { duration: 0.9, delay: 0.6 } }}
                exit={{ opacity: 0, y: 6, scale: 0.97, transition: { duration: 0.32 } }}
              >
                Open Your Invitation
              </motion.button>
            ) : opened ? (
              <motion.nav
                key="nav"
                className="sb-nav"
                aria-label="Turn the pages"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.4 } }}
              >
                <div className="sb-nav__row">
                  <button
                    type="button"
                    className="sb-nav__btn"
                    onClick={() => void turn(-1)}
                    disabled={cur <= 1}
                    aria-label="Previous page"
                  >
                    <svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true">
                      <path d="M8.5 1.5 2 8l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                  <span className="sb-nav__count">
                    {Math.max(1, cur)} <span aria-hidden="true">/</span>
                    <span className="sr-only">of</span> {lastView}
                  </span>
                  <button
                    type="button"
                    className="sb-nav__btn"
                    onClick={next}
                    aria-label={cur >= lastView ? 'Continue to the invitation' : 'Next page'}
                  >
                    <svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true">
                      <path d="M1.5 1.5 8 8l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
                <button type="button" className="sb-nav__continue" onClick={finish}>
                  Continue to the Invitation
                </button>
              </motion.nav>
            ) : null}
          </AnimatePresence>
        </div>

        {/* live page content, rendered once each and moved onto whichever face shows it */}
        {pages.slice(0, mounted).map((p, i) => createPortal(p.content, hosts[i], p.id))}
      </div>
    </StoryBookContext.Provider>
  );
}
