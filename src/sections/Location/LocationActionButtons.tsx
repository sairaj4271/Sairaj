import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LocationActionButtonsProps {
  /** Confirmed Google Maps link. */
  href: string;
  /** Exact multi-line address to copy. */
  copyText: string;
}

type CopyState = 'idle' | 'copied' | 'failed';

/** Copy text via the Clipboard API, falling back to a hidden textarea + execCommand. */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** GET DIRECTIONS (opens the confirmed Google Maps link) and COPY ADDRESS with confirmation. */
export function LocationActionButtons({ href, copyText }: LocationActionButtonsProps) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onCopy = async () => {
    const ok = await copyToClipboard(copyText);
    setState(ok ? 'copied' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), ok ? 2600 : 5000);
  };

  return (
    <div className="loc-actions">
      <div className="loc-actions__buttons">
        <a className="loc-btn loc-btn--primary" href={href} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M21 3L3 10.5l7.2 2.3L12.5 20 21 3z" />
          </svg>
          <span>Get Directions</span>
          <span className="sr-only">(opens Google Maps in a new tab)</span>
        </a>
        <button type="button" className="loc-btn loc-btn--secondary" onClick={onCopy}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="8" y="8" width="12" height="13" rx="2" />
            <path d="M16 8V5a2 2 0 00-2-2H6a2 2 0 00-2 2v11a2 2 0 002 2h2" />
          </svg>
          <span>Copy Address</span>
        </button>
      </div>

      <div className="loc-toast-slot" aria-live="polite" role="status">
        <AnimatePresence>
          {state !== 'idle' && (
            <motion.p
              key={state}
              className={`loc-toast ${state === 'failed' ? 'is-error' : ''}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3 }}
            >
              {state === 'copied'
                ? 'Address copied successfully!'
                : 'Couldn’t copy automatically. Please copy the address from the card above.'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
