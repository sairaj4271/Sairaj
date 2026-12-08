/**
 * Tiny coordinator so only one bird moment plays at a time (no swarms, no overlap when a
 * guest scrolls quickly). Each moment also plays at most once per page load.
 */
const played = new Set<string>();
let busyUntil = 0;

/**
 * Ask to play a moment lasting `seconds`. Returns the delay (ms) to wait before starting,
 * or null if it already played or another flight would make it too late to be meaningful.
 */
export function requestBirdMoment(id: string, seconds: number): number | null {
  if (played.has(id)) return null;
  const now = performance.now();
  const wait = Math.max(0, busyUntil - now);
  if (wait > 1500) return null; // the guest has moved on; skip rather than queue up
  played.add(id);
  busyUntil = now + wait + seconds * 1000;
  return wait;
}

/** Reserve the stage for an externally choreographed flight (e.g. reception curtain). */
export function reserveBirdStage(id: string, seconds: number) {
  played.add(id);
  busyUntil = Math.max(busyUntil, performance.now() + seconds * 1000);
}
