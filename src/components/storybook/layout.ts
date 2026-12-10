/**
 * Page geometry for the storybook.
 *
 * - spread: a real open book, two pages side by side (desktops, tablets in landscape).
 * - single: phones and portrait tablets. The book is open with its spine at the left edge of
 *   the screen and one page shown at a time; pages still turn over the spine in 3D.
 */
export type BookMode = 'spread' | 'single';

export interface BookLayout {
  mode: BookMode;
  /** Width of one page, px. */
  W: number;
  /** Height of a page, px. */
  H: number;
  /** Thickness of the closed book, px. */
  T: number;
}

/** Page proportions (width / height) of a two-page spread. */
const SPREAD_RATIO = 0.7;
/** Smallest page that still reads comfortably side by side. */
const MIN_SPREAD_PAGE = 300;

export function computeLayout(areaW: number, areaH: number): BookLayout {
  const w = Math.max(240, areaW);
  const h = Math.max(260, areaH);

  // Two pages side by side when there is room for both at a readable size.
  let H = Math.min(h - 20, 860);
  let W = Math.round(H * SPREAD_RATIO);
  if (2 * W + 48 > w) {
    W = Math.floor((w - 48) / 2);
    H = Math.min(h - 20, Math.round(W / SPREAD_RATIO));
  }
  if (W >= MIN_SPREAD_PAGE && w > h * 1.05) {
    return { mode: 'spread', W, H, T: Math.round(Math.min(26, W * 0.05)) };
  }

  // One page at a time, filling the screen (no sideways overflow, nothing cropped).
  const W1 = Math.min(w - 28, 600);
  const H1 = Math.min(h - 14, Math.round(W1 * 1.85));
  const W2 = Math.min(W1, Math.round(H1 * 0.82));
  return { mode: 'single', W: W2, H: H1, T: Math.round(Math.min(22, Math.max(12, W2 * 0.05))) };
}

/** What each face of each leaf shows. The cover is leaf 0. */
export type FaceContent = number | 'cover' | 'inside' | 'blank' | 'end';

export function leafCount(mode: BookMode, pages: number) {
  return mode === 'spread' ? 1 + Math.ceil((pages - 1) / 2) : pages + 1;
}

export function faceOf(mode: BookMode, leaf: number, side: 'front' | 'back', pages: number): FaceContent {
  if (leaf === 0) {
    if (side === 'front') return 'cover';
    // inside of the cover: the first page in a spread, the endpaper when single
    return mode === 'spread' ? 0 : 'inside';
  }
  if (mode === 'single') return side === 'front' ? leaf - 1 : 'blank';
  const p = side === 'front' ? 2 * leaf - 1 : 2 * leaf;
  return p < pages ? p : 'end';
}

/** Pages shown when leaf `cur` lies on top of the right-hand stack (cur ≥ 1). */
export function pagesAt(mode: BookMode, cur: number, pages: number): number[] {
  if (cur < 1) return [];
  if (mode === 'single') return [cur - 1];
  return [2 * cur - 2, 2 * cur - 1].filter((p) => p < pages);
}

/** The view (value of cur) that shows a page. */
export function curFor(mode: BookMode, page: number) {
  return mode === 'single' ? page + 1 : Math.floor(page / 2) + 1;
}
