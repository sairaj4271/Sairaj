import { weddingData } from '@/data/weddingData';

/**
 * The site's one and only background-music player: a two-song playlist
 * (weddingData.media.backgroundMusic) played once, in order, on a single shared
 * HTMLAudioElement.
 *
 * - One element for both songs: when Song 1 ends, the same element switches to Song 2 and
 *   keeps playing. Reusing the element that the guest's tap unlocked is what lets iPhone
 *   Safari and Android Chrome continue without another tap, and makes it impossible for
 *   two songs to play at once.
 * - On the Ganesha opening screen it tries to start by itself (`autoplay`). Browsers that
 *   block sound without a tap report 'blocked', and the opening screen then asks the guest
 *   to tap to begin (`begin`). Autoplay restrictions are never bypassed.
 * - Status becomes 'playing' only after the browser confirms playback (no false "on").
 * - OFF pauses at the exact position; ON resumes the same song from there.
 * - After Song 2 ends the playlist stops (no loop). Turning music on again starts over.
 * - Music is ON by default on every new visit. A refresh continues where the music was (same
 *   tab), and a guest's "off" is remembered for the rest of that visit (sessionStorage), so
 *   music is never forced back on while they are here.
 */
export type MusicStatus = 'off' | 'loading' | 'playing' | 'blocked' | 'error';

const TRACKS = weddingData.media.backgroundMusic.map((p) => encodeURI(`${import.meta.env.BASE_URL}${p}`));

/** Whether any song has been supplied (the control hides otherwise). */
export const musicAvailable = TRACKS.length > 0;

let audio: HTMLAudioElement | null = null;
let track = 0;
let finished = false;
let status: MusicStatus = 'off';
/** The guest switched the music off: never start it again on their behalf. */
let turnedOffByGuest = false;
/** Paused only because the tab was hidden; resume when it's visible again. */
let pausedForHiddenTab = false;
const listeners = new Set<() => void>();

/* ───────── remembered state (wrapped: storage can be unavailable) ───────── */
const OFF_KEY = 'wedding-music-off'; // sessionStorage: the guest turned music off during this visit
const POS_KEY = 'wedding-music-position'; // sessionStorage: {track, time, finished} for refreshes

function store(kind: 'local' | 'session', key: string, value: string | null) {
  try {
    const s = kind === 'local' ? localStorage : sessionStorage;
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {
    /* private mode / blocked storage: just don't remember */
  }
}
function read(kind: 'local' | 'session', key: string): string | null {
  try {
    return (kind === 'local' ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

// Earlier versions remembered "off" for good in localStorage: clear it, so music is on by default.
store('local', OFF_KEY, null);

/** The guest switched music off earlier in this visit (before a refresh). */
export const musicPreferenceOff = read('session', OFF_KEY) === '1';
if (musicPreferenceOff) turnedOffByGuest = true;

let lastSaved = 0;
function savePosition(force = false) {
  if (!audio) return;
  const now = Date.now();
  if (!force && now - lastSaved < 2000) return;
  lastSaved = now;
  store('session', POS_KEY, JSON.stringify({ track, time: audio.currentTime, finished }));
}
function savedPosition(): { track: number; time: number; finished: boolean } | null {
  try {
    const v = JSON.parse(read('session', POS_KEY) ?? 'null');
    if (v && Number.isInteger(v.track) && v.track >= 0 && v.track < TRACKS.length && Number.isFinite(v.time)) return v;
  } catch {
    /* ignore */
  }
  return null;
}

function setStatus(next: MusicStatus) {
  if (next === status) return;
  status = next;
  listeners.forEach((l) => l());
}

function load(a: HTMLAudioElement, index: number) {
  track = index;
  a.src = TRACKS[index];
}

type GlobalWithAudio = typeof globalThis & { __weddingMusic?: HTMLAudioElement };

function getAudio(): HTMLAudioElement | null {
  if (!musicAvailable) return null;
  if (audio) return audio;

  const g = globalThis as GlobalWithAudio;
  g.__weddingMusic?.pause(); // a previous dev-reload instance: silence it
  const a = new Audio();
  a.preload = 'auto';
  // After a refresh in the same tab, continue where the music was (or remember it finished).
  const saved = savedPosition();
  if (saved?.finished) {
    load(a, TRACKS.length - 1);
    finished = true;
  } else if (saved) {
    load(a, saved.track);
    const seek = () => {
      a.currentTime = Math.max(0, saved.time);
    };
    a.addEventListener('loadedmetadata', seek, { once: true });
  } else {
    load(a, 0);
  }

  a.addEventListener('playing', () => setStatus('playing'));
  a.addEventListener('waiting', () => {
    if (status === 'playing') setStatus('loading');
  });
  a.addEventListener('pause', () => {
    // a song reaching its end also fires 'pause'; 'ended' decides what happens next
    if (!a.ended && status !== 'error') setStatus('off');
  });
  a.addEventListener('ended', () => {
    if (track + 1 < TRACKS.length) {
      load(a, track + 1); // next song, from the beginning
      void play();
    } else {
      finished = true; // end of the playlist: stop, don't loop
      savePosition(true);
      setStatus('off');
    }
  });
  a.addEventListener('timeupdate', () => savePosition());
  window.addEventListener('pagehide', () => savePosition(true));
  a.addEventListener('error', () => setStatus('error'));

  g.__weddingMusic = a;
  audio = a;
  return a;
}

/** Start or resume. The first call must come from a tap/click. Resolves true if playing. */
async function play(): Promise<boolean> {
  const a = getAudio();
  if (!a) return false;
  if (finished) {
    finished = false;
    load(a, 0); // playlist finished earlier: start again from Song 1
  } else if (status === 'error') {
    a.load(); // retry the current song after a failed load
  }
  setStatus('loading');
  try {
    await a.play(); // called synchronously within the guest's gesture
    if (!a.paused) setStatus('playing');
    return !a.paused;
  } catch (err) {
    // NotAllowedError = blocked by the browser's autoplay policy → offer "Play Music"
    const blocked = err instanceof DOMException && err.name === 'NotAllowedError';
    setStatus(a.error ? 'error' : blocked ? 'blocked' : 'off');
    a.pause(); // keep the element's own state in step after a failed play
    return false;
  }
}

function pause() {
  pausedForHiddenTab = false;
  audio?.pause(); // position is kept
  setStatus('off');
}

export const music = {
  getStatus: () => status,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  /** The floating control: OFF pauses at the current position; ON resumes from it. */
  toggle() {
    if (status === 'playing' || status === 'loading') {
      turnedOffByGuest = true;
      store('session', OFF_KEY, '1');
      pause();
      savePosition(true);
    } else {
      turnedOffByGuest = false;
      store('session', OFF_KEY, null);
      void play();
    }
  },

  /**
   * Opening screen: try to start without a tap. Allowed → plays; blocked → status 'blocked'
   * (the opening screen then offers "Tap to Begin"). Skipped if the guest turned music off
   * or the playlist already finished in this tab. Continues from the saved position after a refresh.
   */
  autoplay() {
    if (musicPreferenceOff || status !== 'off') return;
    if (savedPosition()?.finished) return; // the playlist already played through in this tab
    void play();
  },

  /** "Tap to Begin the Experience": the guest's tap starts the music. */
  begin() {
    if (status === 'playing' || status === 'loading') return;
    turnedOffByGuest = false;
    store('session', OFF_KEY, null);
    void play();
  },

  /** Called when the guest opens the invitation book: music on by default. Respects an earlier "off". */
  startFromInvitation() {
    if (turnedOffByGuest || status === 'playing' || status === 'loading') return;
    void play();
  },
};

// Be courteous: pause while the tab is hidden, and resume where it left off on return.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (status === 'playing' || status === 'loading') {
        audio?.pause();
        pausedForHiddenTab = true;
      }
    } else if (pausedForHiddenTab && !turnedOffByGuest) {
      pausedForHiddenTab = false;
      void play();
    }
  });
}
