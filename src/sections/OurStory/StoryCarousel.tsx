import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import type { ResolvedStoryPhoto } from './storyAssets';

interface StoryCarouselProps {
  photos: ResolvedStoryPhoto[];
}

const SWIPE_OFFSET = 60; // px
const SWIPE_VELOCITY = 400; // px/s
const EASE = [0.22, 1, 0.36, 1] as const;

function useIsWide(minWidth = 760) {
  const query = `(min-width: ${minWidth}px)`;
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setWide(mql.matches);
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, [query]);
  return wide;
}

/** Signed circular distance from the active slide: 0 centre, -1 previous, +1 next, ±2 behind. */
function offsetOf(i: number, active: number, n: number) {
  let o = (i - active) % n;
  if (o > n / 2) o -= n;
  if (o < -n / 2) o += n;
  return o;
}

function PhotoImage({ photo, sizes, eager }: { photo: ResolvedStoryPhoto; sizes: string; eager?: boolean }) {
  if (!photo.src) {
    // Development-only placeholder for an empty slot (never shown on the live site).
    return (
      <div className="story-placeholder" role="img" aria-label={`Photo ${photo.slot} (not added yet)`}>
        <span>Photo {photo.slot}</span>
      </div>
    );
  }
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

/**
 * Circular carousel for the couple's photographs.
 * Wide screens: the active photo sits centre stage with the previous and next photos partly
 * visible on either side in subtle 3D. Narrow screens: one photo at a time with swipe.
 * Mouse drag, touch swipe, arrows, dots and keyboard arrows all navigate. No autoplay.
 */
export function StoryCarousel({ photos }: StoryCarouselProps) {
  const count = photos.length;
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const wide = useIsWide();

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageW, setStageW] = useState(0);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setStageW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = useCallback(
    (step: 1 | -1) => {
      setDir(step);
      setActive((i) => (i + step + count) % count);
    },
    [count],
  );
  const goTo = (i: number) => {
    if (i === active) return;
    setDir(offsetOf(i, active, count) >= 0 ? 1 : -1);
    setActive(i);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_OFFSET || info.velocity.x < -SWIPE_VELOCITY) go(1);
    else if (info.offset.x > SWIPE_OFFSET || info.velocity.x > SWIPE_VELOCITY) go(-1);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };

  const current = photos[active];
  if (!current) return null;

  return (
    <div
      className="story-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Our Story photographs"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div ref={stageRef} className={`story-stage ${wide ? 'is-wide' : 'is-narrow'}`}>
        {wide ? (
          photos.map((p, i) => {
            const o = offsetOf(i, active, count);
            const isActive = o === 0;
            const behind = Math.abs(o) >= 2; // the photo opposite the active one waits hidden behind
            const side = Math.sign(o);
            return (
              <motion.figure
                key={p.id}
                className={`story-card ${isActive ? 'is-active' : 'is-side'}`}
                style={{ ['--ratio' as string]: p.width / p.height, zIndex: isActive ? 3 : behind ? 1 : 2 }}
                initial={false}
                animate={
                  isActive
                    ? { x: 0, rotateY: 0, scale: 1, opacity: 1, z: 0 }
                    : behind
                      ? { x: 0, rotateY: 0, scale: 0.7, opacity: 0, z: -220 }
                      : { x: side * stageW * 0.34, rotateY: side * -24, scale: 0.78, opacity: 0.88, z: -120 }
                }
                transition={{ duration: 0.85, ease: EASE }}
                drag={isActive ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                dragSnapToOrigin
                onDragEnd={isActive ? onDragEnd : undefined}
                onClick={isActive || behind ? undefined : () => goTo(i)}
                aria-hidden={!isActive}
              >
                <PhotoImage photo={p} sizes="(min-width: 1200px) 420px, 36vw" eager={Math.abs(o) <= 1} />
              </motion.figure>
            );
          })
        ) : (
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.figure
              key={current.id}
              className="story-card is-active"
              style={{ ['--ratio' as string]: current.width / current.height }}
              custom={dir}
              variants={{
                enter: (d: number) => ({ x: `${d * 60}%`, opacity: 0, rotateY: d * -12 }),
                center: { x: '0%', opacity: 1, rotateY: 0 },
                exit: (d: number) => ({ x: `${d * -60}%`, opacity: 0, rotateY: d * 12 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.6, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              dragSnapToOrigin
              onDragEnd={onDragEnd}
            >
              <PhotoImage photo={current} sizes="92vw" eager />
            </motion.figure>
          </AnimatePresence>
        )}
      </div>

      <div className="story-caption" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
          >
            {current.caption}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="story-nav">
        <button type="button" className="story-arrow" onClick={() => go(-1)} aria-label="Previous photograph">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="story-dots" role="tablist" aria-label="Choose photograph">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Photo ${p.slot}: ${p.caption}`}
              className="story-dot"
              onClick={() => goTo(i)}
            >
              {i === active && <motion.span layoutId="story-dot-active" className="story-dot__active" transition={{ duration: 0.4, ease: EASE }} />}
            </button>
          ))}
        </div>
        <button type="button" className="story-arrow" onClick={() => go(1)} aria-label="Next photograph">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
