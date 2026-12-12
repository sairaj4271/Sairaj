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
 * Website tour (after the book). One controller for every section, built on two rules:
 * - movement at one perceived speed: a glide's duration follows its distance (a share of the
 *   screen per second), so short and long moves look the same pace;
 * - stops that fit the content: a step ends where the next heading, paragraph, photo or field
 *   begins, so nothing is cut off at the top or left half-read at the bottom, and every piece
 *   of content is stopped on once. Each pause follows the words on screen at that stop.
 */
export const SITE = {
  /** glide speed, in screen heights per second (every glide, any distance) */
  speedScreensPerS: 0.85,
  glideMinMs: 450,
  glideMaxMs: 2600,
  /**
   * Pause at each stop: base + per visible word, within min..max. A photo screen moves on in
   * about 1.5 s; a screen of family names and blessings (~90 words) gets 5 s.
   */
  readBaseMs: 600,
  readPerWordMs: 50,
  /** extra for each heading or name (h1-h3) fully on screen: the couple's names, family names */
  readPerHeadingMs: 300,
  readMinMs: 1200,
  readMaxMs: 5000,
  /**
   * The pause starts only once the text on screen has finished appearing (names typing out,
   * headings and paragraphs fading in). At most this long, so a stuck animation never holds
   * the tour.
   */
  revealMaxMs: 6000,
  /** faded text that has not changed for this long is waiting to be scrolled to, not appearing */
  revealStallMs: 500,
  /** text counts as shown at this opacity (its own times its parents') */
  shownOpacity: 0.95,
  /** the longest step (share of the screen); the rest stays on screen for context */
  stepOfScreen: 0.84,
  /** a cut-off item is brought up to this far below the top edge */
  topMargin: 0.06,
  /** at most this long for on-screen photos to load before measuring a step */
  imageWaitMs: 1500,
  /** safety: never more than this many stops in one section */
  maxSteps: 14,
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

/** Smoothly scrolls a book page to `top` (requestAnimationFrame, eased in and out). */
function glide(s: Scrollable, top: number, alive: Alive, slower = 1): Promise<boolean> {
  const from = s.get();
  const dist = Math.abs(Math.max(0, Math.min(top, s.max())) - from);
  const dur = slower * Math.min(TOUR.glideMaxMs, Math.max(TOUR.glideMinMs, TOUR.glideBaseMs + dist * TOUR.glidePerPxMs));
  return animateScroll(s, top, dur, easeInOut, alive);
}

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/** Glides the window at the website's one perceived speed: duration follows distance. */
function glideWindow(top: number, alive: Alive): Promise<boolean> {
  const dist = Math.abs(Math.max(0, Math.min(top, windowScroll.max())) - window.scrollY);
  const pxPerMs = (window.innerHeight * SITE.speedScreensPerS) / 1000;
  const dur = Math.min(SITE.glideMaxMs, Math.max(SITE.glideMinMs, dist / pxPerMs));
  return animateScroll(windowScroll, top, dur, easeInOutSine, alive);
}

function animateScroll(s: Scrollable, top: number, dur: number, ease: (t: number) => number, alive: Alive): Promise<boolean> {
  const from = s.get();
  const to = Math.max(0, Math.min(top, s.max()));
  if (Math.abs(to - from) < 2) return Promise.resolve(alive());
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now: number) => {
      if (!alive()) return resolve(false);
      const t = Math.min(1, (now - t0) / dur);
      s.set(from + (to - from) * ease(t));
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
 * Website tour, one section: glide to its top, then stop on each part of it in turn. A step
 * goes at most `stepOfScreen` of the screen, and less when that would cut an item: it then
 * stops with that item's top just below the screen's top, so the item is seen whole. The
 * section is done when every item has been fully on screen. Re-measured at every stop: the
 * screen height changes with Android's address bar, photos load, and the Save the Date
 * scroll grows while it unrolls. Waits for anything the section plays by itself.
 */
export async function presentSection(section: HTMLElement, alive: Alive): Promise<boolean> {
  const top = () => section.getBoundingClientRect().top + window.scrollY;
  await imagesNearScreen(section);
  if (!(await glideWindow(top(), alive))) return false;

  // the reading pause is counted from when the text on screen has fully appeared, never
  // from the arrival (the names type out and the family cards fade in after it)
  const read = async () => (await textShown(section, alive)) && wait(siteReadMs(section), alive);
  const settle = async () => {
    const [busyOk, readOk] = await Promise.all([waitWhileBusy(section, alive), read()]);
    return busyOk && readOk && (await waitWhileBusy(section, alive)) && (await imagesNearScreen(section), alive());
  };

  if (!(await settle())) return false;
  for (let step = 1; step < SITE.maxSteps; step++) {
    const next = nextStop(section, top);
    if (next === null) break;
    if (!(await glideWindow(next, alive))) return false;
    if (!(await settle())) return false;
  }
  return alive();
}

/** Where the window should stop next in `section`, or null when all of it has been shown. */
function nextStop(section: HTMLElement, top: () => number): number | null {
  const vh = window.innerHeight;
  const y = window.scrollY;
  const end = Math.min(top() + section.offsetHeight - vh, windowScroll.max());
  if (end - y < 4) return null;

  const unseen = contentItems(section).filter((b) => b.bottom > y + vh + 2);
  if (!unseen.length) {
    // only padding left: the next section's glide passes through it; the last section
    // still runs to the very end of the page
    return section.nextElementSibling ? null : end;
  }
  const full = y + vh * SITE.stepOfScreen;
  const cut = Math.min(...unseen.map((b) => b.top));
  const first = unseen.find((b) => b.top === cut)!;
  let next = full;
  // an item that fits on screen is brought in whole, its top just under the screen's top
  if (first.bottom - first.top <= vh * (1 - SITE.topMargin) && cut - vh * SITE.topMargin < full) {
    next = Math.max(cut - vh * SITE.topMargin, y + vh * 0.12);
  }
  next = Math.min(next, end);
  // never stop with an item sliced by the screen's top edge: if it has been seen whole, clear
  // it (even a little past the section's end); if not, stop just above it
  const items = contentItems(section);
  for (let i = 0; i < 3; i++) {
    const sliced = items.find((b) => b.top < next - 2 && b.bottom > next + 8 && b.bottom - b.top < vh * 0.9);
    if (!sliced) break;
    if (sliced.bottom <= y + vh + 2) next = sliced.bottom + 2;
    else if (sliced.top - vh * SITE.topMargin > y + vh * 0.12) next = sliced.top - vh * SITE.topMargin;
    else break;
  }
  return Math.min(next, y + vh, windowScroll.max());
}

const CONTENT =
  'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,label,input,textarea,select,button,a,img,picture,figure,time,iframe';

/** Page positions of the section's visible content items (headings, text, photos, fields). */
function contentItems(section: HTMLElement): { top: number; bottom: number }[] {
  const y = window.scrollY;
  const out: { top: number; bottom: number }[] = [];
  for (const el of section.querySelectorAll<HTMLElement>(CONTENT)) {
    if (el.closest('[aria-hidden="true"], .sr-only')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.position === 'fixed') continue; // (opacity 0 = about to fade in)
    out.push({ top: r.top + y, bottom: r.bottom + y });
  }
  return out;
}

/** Waits (briefly) for photos on or just below the screen, so heights don't change mid-glide. */
async function imagesNearScreen(section: HTMLElement): Promise<void> {
  const vh = window.innerHeight;
  const pending = Array.from(section.querySelectorAll('img')).filter((img) => {
    if (img.complete) return false;
    const r = img.getBoundingClientRect();
    return r.bottom > -vh && r.top < vh * 2;
  });
  if (!pending.length) return;
  const loaded = Promise.all(pending.map((img) => img.decode().catch(() => undefined)));
  await Promise.race([loaded, new Promise((r) => setTimeout(r, SITE.imageWaitMs))]);
}

/** Text that has to be readable before the reading pause starts (decoration and buttons excluded). */
const TEXT = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,label,time';

/**
 * Resolves once the text fully on screen has appeared: no name still typing, and every faded
 * text either shown or no longer changing (one waiting for more of its block to scroll into
 * view does not hold the tour; it fades in at a later stop).
 */
async function textShown(section: HTMLElement, alive: Alive): Promise<boolean> {
  const end = performance.now() + SITE.revealMaxMs;
  let before = '';
  let stillSince = performance.now();
  while (performance.now() < end) {
    if (!alive()) return false;
    const { typing, faded } = textAppearing(section);
    if (!typing && !faded) return true;
    if (faded !== before) {
      before = faded;
      stillSince = performance.now();
    } else if (!typing && performance.now() - stillSince >= SITE.revealStallMs) {
      return true;
    }
    if (!(await wait(100, alive))) return false;
  }
  return alive();
}

/** Typed names still typing on screen, and the opacities of on-screen text not yet shown. */
function textAppearing(section: HTMLElement): { typing: boolean; faded: string } {
  const vh = window.innerHeight;
  const onScreen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && r.top >= -1 && r.bottom <= vh + 1;
  };
  const typing = Array.from(section.querySelectorAll('[data-revealing]')).some(onScreen);
  const faded: string[] = [];
  for (const el of section.querySelectorAll<HTMLElement>(TEXT)) {
    if (el.closest('[aria-hidden="true"], .sr-only') || !onScreen(el)) continue;
    let opacity = 1;
    for (let a: HTMLElement | null = el; a && a !== document.body; a = a.parentElement) {
      opacity *= parseFloat(getComputedStyle(a).opacity) || 0;
    }
    if (opacity < SITE.shownOpacity) faded.push(opacity.toFixed(2));
  }
  return { typing, faded: faded.join(',') };
}

/** The pause at a stop: by the words on screen, plus a little for each heading or name. */
function siteReadMs(section: HTMLElement) {
  const ms = SITE.readBaseMs + wordsOnScreen(section) * SITE.readPerWordMs + headingsOnScreen(section) * SITE.readPerHeadingMs;
  return Math.min(SITE.readMaxMs, Math.max(SITE.readMinMs, ms));
}

function headingsOnScreen(section: HTMLElement): number {
  const vh = window.innerHeight;
  let n = 0;
  for (const el of section.querySelectorAll('h1,h2,h3')) {
    const r = el.getBoundingClientRect();
    if (r.height > 1 && r.top >= 0 && r.bottom <= vh && !el.closest('[aria-hidden="true"], .sr-only')) n++;
  }
  return n;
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
