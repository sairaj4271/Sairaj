import { useEffect, useState, useSyncExternalStore } from 'react';
import { music, musicAvailable } from './musicPlayer';
import './MusicToggle.css';

/** Live music status for any component (one shared player). */
export function useMusicStatus() {
  return useSyncExternalStore(music.subscribe, music.getStatus, music.getStatus);
}

const LABEL = {
  off: 'Turn Music On',
  loading: 'Turn Music Off',
  playing: 'Turn Music Off',
  blocked: 'Play Music',
  error: 'Music unavailable. Tap to try again',
} as const;

/** Floating antique-gold music button, bottom-right on every screen. */
export function MusicToggle({ visible = true }: { visible?: boolean }) {
  const status = useMusicStatus();
  // The "Play Music" pill appears when the browser blocks sound, then folds back into the
  // round button after a few seconds so it never sits over content on phones.
  const [promptVisible, setPromptVisible] = useState(false);
  useEffect(() => {
    if (status !== 'blocked' || !visible) {
      setPromptVisible(false);
      return;
    }
    setPromptVisible(true);
    const t = setTimeout(() => setPromptVisible(false), 6000);
    return () => clearTimeout(t);
  }, [status, visible]);

  if (!musicAvailable) return null;

  const on = status === 'playing' || status === 'loading';
  const label = LABEL[status];

  return (
    <button
      type="button"
      className={`music-toggle is-${status} ${visible ? 'is-visible' : ''}`}
      onClick={() => music.toggle()}
      aria-pressed={on}
      aria-label={label}
      data-tooltip={label}
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        {/* speaker */}
        <path d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        {on ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path className="music-toggle__wave music-toggle__wave--1" d="M14.6 9.6a3.4 3.4 0 0 1 0 4.8" />
            <path className="music-toggle__wave music-toggle__wave--2" d="M17 7.4a6.6 6.6 0 0 1 0 9.2" />
          </g>
        ) : (
          <path d="M15 9.5l5 5M20 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        )}
      </svg>
      {status === 'loading' && <span className="music-toggle__spinner" aria-hidden="true" />}
      {/* the browser blocked playback: make the way to start it obvious */}
      {status === 'blocked' && promptVisible && (
        <span className="music-toggle__prompt" aria-hidden="true">
          Play Music
        </span>
      )}
    </button>
  );
}
