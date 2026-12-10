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

/**
 * The whole screen moving is more noticeable than a page scrolling inside the book, so window
 * glides take this much longer than page glides (calm and readable, never a jump).
 */
const WINDOW_GLIDE_FACTOR = 1.5;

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
  const perStep = readMs(total / steps) / speed;

  if (!(await waitWhileBusy(scroller, alive))) return false;
  if (!(await wait(perStep, alive))) return false;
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
  if (!(await glide(windowScroll, top(), alive, WINDOW_GLIDE_FACTOR))) return false;

  const vh = window.innerHeight;
  const total = words(section.innerText || '');
  const steps = Math.max(1, 1 + Math.ceil(Math.max(0, section.offsetHeight - vh) / (vh * TOUR.stepOfPage)));
  const perStep = readMs(total / steps);

  const settle = async () =>
    (await waitWhileBusy(section, alive)) && (await wait(perStep, alive)) && (await waitWhileBusy(section, alive));

  if (!(await settle())) return false;
  // re-measured every step: a section can grow while it is shown (the scroll unrolling)
  for (;;) {
    const end = top() + section.offsetHeight - window.innerHeight;
    const next = Math.min(window.scrollY + window.innerHeight * TOUR.stepOfPage, end);
    if (next <= window.scrollY + 4) break;
    if (!(await glide(windowScroll, next, alive, WINDOW_GLIDE_FACTOR))) return false;
    if (!(await settle())) return false;
  }
  return alive();
}
