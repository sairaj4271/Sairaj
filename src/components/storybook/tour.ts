/**
 * Automatic presentation timing, shared by the storybook's opening pages and the website tour:
 * each view is given time to be read (by its word count), long content glides down a screen
 * at a time, and then the presentation moves on. Everything here is cancellable: `alive()`
 * turns false the moment the guest takes over.
 */

/**
 * Pace of the opening only (Krishna & Radha's blessing, the book's cover, page turn and the
 * hand-off to the website): 1.3x the original. Never applied to the website tour.
 */
export const OPENING_SPEED = 1.3;
/** A duration in ms or s at the opening's pace. */
export const opening = (d: number) => d / OPENING_SPEED;

/** Overall pace. 1 = the original timing; 1.25 = 25% faster (all waits and glides shortened by 20%). */
export const TOUR_SPEED = 1.25;
const pace = (ms: number) => Math.round(ms / TOUR_SPEED);

export const TOUR = {
  /** after the book opens and the divine reveal has played */
  firstPageExtraMs: pace(600),
  readBaseMs: pace(2700),
  readPerWordMs: pace(95),
  readMinMs: pace(3400),
  readMaxMs: pace(7600),
  /** long content moves by this share of the visible height per step */
  stepOfPage: 0.72,
  glideBaseMs: pace(510),
  glidePerPxMs: 0.76 / TOUR_SPEED,
  glideMinMs: pace(760),
  glideMaxMs: pace(1860),
  /** longest wait for something that is playing by itself (scroll reveal, video): not sped up */
  busyMaxMs: 12000,
} as const;

/**
 * Website tour pacing (after the book). Each pause is set by the words actually on screen at
 * that moment, not the section's average, so a screen of names gets reading time and a screen
 * of photos or decoration moves on quickly. About 35% faster than the old pacing overall
 * (old pauses: 2.7-6.1 s per screen; old window glides: 1.5x the book's).
 */
export const SITE = {
  readBaseMs: 1300,
  readPerWordMs: 48,
  readMinMs: 1700,
  readMaxMs: 4200,
  /** each step moves this share of the screen (old: 0.72); the rest overlaps for context */
  stepOfScreen: 0.84,
  /** a leftover smaller than this share of the screen is not worth its own stop */
  minStepOfScreen: 0.2,
  /** window glides take this much longer than book-page glides (old: 1.5) */
  glideFactor: 1.1,
  /** safety: never more than this many stops in one section */
  maxSteps: 10,
} as const;

/**
 * Every stop of the automatic presentation (book pages and website screens) is this much
 * shorter, never below STOP_FLOOR_MS so a screen is still seen and its text can be read.
 */
export const STOP_TRIM_MS = 2000;
export const STOP_FLOOR_MS = 1000;
const trimmed = (ms: number) => Math.max(STOP_FLOOR_MS, ms - STOP_TRIM_MS);

export type Alive = () => boolean;

/** Resolves after `ms`, or early (false) as soon as the tour is cancelled. */
export function wait(ms: number, alive: Alive): Promise<boolean> {
  return new Promise((resolve) => {
    const end = performance.now() + ms;
    const tick = () => {
      if (!alive()) return resolve(false);
      const left = end - performance.now();
      if (left <= 0) return resolve(true);
      window.setTimeout(tick, Math.min(120, left));
    };
    tick();
  });
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Something that scrolls vertically: a book page's scroller, or the whole window. */
interface Scrollable {
  get(): number;
  set(top: number): void;
  max(): number;
}

const elementScroll = (el: HTMLElement): Scrollable => ({
  get: () => el.scrollTop,
  set: (top) => {
    el.scrollTop = top;
  },
  max: () => el.scrollHeight - el.clientHeight,
});

const windowScroll: Scrollable = {
  get: () => window.scrollY,
  // 'instant': the page's CSS `scroll-behavior: smooth` must not fight the frame-by-frame glide
  set: (top) => window.scrollTo({ top, behavior: 'instant' as ScrollBehavior }),
  max: () => document.documentElement.scrollHeight - window.innerHeight,
};

/** Smoothly scrolls to `top` (requestAnimationFrame, eased in and out). */
function glide(s: Scrollable, top: number, alive: Alive, slower = 1): Promise<boolean> {
  const from = s.get();
  const to = Math.max(0, Math.min(top, s.max()));
  const dist = Math.abs(to - from);
  if (dist < 2) return Promise.resolve(true);
  const dur = slower * Math.min(TOUR.glideMaxMs, Math.max(TOUR.glideMinMs, TOUR.glideBaseMs + dist * TOUR.glidePerPxMs));
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now: number) => {
      if (!alive()) return resolve(false);
      const t = Math.min(1, (now - t0) / dur);
      s.set(from + (to - from) * easeInOut(t));
      if (t < 1) requestAnimationFrame(step);
      else resolve(true);
    };
    requestAnimationFrame(step);
  });
}

const words = (text: string) => (text.match(/\S+/g) ?? []).length;

function readMs(wordCount: number) {
  return Math.min(TOUR.readMaxMs, Math.max(TOUR.readMinMs, TOUR.readBaseMs + wordCount * TOUR.readPerWordMs));
}

/** Smoothly scrolls a book page's scroller to `top`. */
export const glideTo = (el: HTMLElement, top: number, alive: Alive) => glide(elementScroll(el), top, alive);

/** Waits while something on the page is playing by itself (a video, the Save the Date scroll). */
async function waitWhileBusy(el: HTMLElement, alive: Alive) {
  const end = performance.now() + TOUR.busyMaxMs;
  while (el.querySelector('[data-auto-busy], [data-presenting]') && performance.now() < end) {
    if (!(await wait(200, alive))) return false;
  }
  return alive();
}

/**
 * Reads one page of the opening book: pause to read, glide down a screen at a time if it is
 * long, repeat. `speed` shortens the reading pauses (the opening uses OPENING_SPEED).
 */
export async function presentPage(scroller: HTMLElement, alive: Alive, speed = 1): Promise<boolean> {
  const total = words(scroller.innerText || '');
  const steps = Math.max(
    1,
    1 + Math.ceil(Math.max(0, scroller.scrollHeight - scroller.clientHeight) / (scroller.clientHeight * TOUR.stepOfPage)),
  );
  const perStep = trimmed(readMs(total / steps) / speed);

  // the reading time runs while anything on the page plays (Krishna & Radha's clip), not after it
  const [busyOk, readOk] = await Promise.all([waitWhileBusy(scroller, alive), wait(perStep, alive)]);
  if (!busyOk || !readOk) return false;
  while (scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 4) {
    const next = scroller.scrollTop + scroller.clientHeight * TOUR.stepOfPage;
    if (!(await glideTo(scroller, next, alive))) return false;
    if (!(await waitWhileBusy(scroller, alive))) return false;
    if (!(await wait(perStep, alive))) return false;
  }
  return alive();
}

/**
 * Website tour, one full-screen section: glide the window to the section's top, give it time
 * to be read, and glide down a screen at a time while it is taller than the screen. Waits for
 * anything the section is playing by itself (e.g. the Save the Date scroll unrolling).
 */
export async function presentSection(section: HTMLElement, alive: Alive): Promise<boolean> {
  const top = () => section.getBoundingClientRect().top + window.scrollY;
  if (!(await glide(windowScroll, top(), alive, SITE.glideFactor))) return false;

  // the pause starts with the stop (not after a busy wait), and covers what is on screen now
  const settle = async () => {
    const [busyOk, readOk] = await Promise.all([
      waitWhileBusy(section, alive),
      wait(siteReadMs(wordsOnScreen(section)), alive),
    ]);
    return busyOk && readOk && (await waitWhileBusy(section, alive));
  };

  if (!(await settle())) return false;
  // re-measured every step: the screen height changes with Android's address bar, and a
  // section can grow while it is shown (the Save the Date scroll unrolling)
  for (let step = 1; step < SITE.maxSteps; step++) {
    const vh = window.innerHeight;
    const end = top() + section.offsetHeight - vh;
    const next = Math.min(window.scrollY + vh * SITE.stepOfScreen, end);
    // a small leftover is only padding before the next section (whose glide passes through
    // it); the last section always runs to the very end of the page
    const minStep = section.nextElementSibling ? vh * SITE.minStepOfScreen : 4;
    if (next - window.scrollY < minStep) break;
    if (!(await glide(windowScroll, next, alive, SITE.glideFactor))) return false;
    if (!(await settle())) return false;
  }
  return alive();
}

function siteReadMs(wordCount: number) {
  return trimmed(Math.min(SITE.readMaxMs, Math.max(SITE.readMinMs, SITE.readBaseMs + wordCount * SITE.readPerWordMs)));
}

/** Words of `section` that are on screen right now (hidden and off-screen text excluded). */
function wordsOnScreen(section: HTMLElement): number {
  const vh = window.innerHeight;
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  let count = 0;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.textContent?.trim()) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= vh || r.width === 0) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    count += words(n.textContent);
  }
  return count;
}
