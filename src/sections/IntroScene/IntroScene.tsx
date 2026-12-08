import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FloatingPetals } from '@/components/effects/FloatingPetals';
import { InvitationBook } from '@/components/invitation/InvitationBook';
import { DeliveryBird } from '@/components/birds/DeliveryBird';
import { BirdFlight } from '@/components/birds/BirdFlight';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import { ScrollIndicator } from '@/components/common/ScrollIndicator';
import { music } from '@/components/music/musicPlayer';
import './IntroScene.css';

interface IntroSceneProps {
  /** True once the loading screen has finished (starts the delivery flight). */
  ready?: boolean;
}

/** "Scroll" cue at the foot of the book section; fades away once the guest starts scrolling. */
function IntroScrollCue({ visible }: { visible: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const shown = visible && !scrolled;
  return (
    <div className={`intro-scene__scroll ${shown ? 'is-shown' : ''}`} aria-hidden={!shown} inert={!shown}>
      <ScrollIndicator targetId="couple" compact />
    </div>
  );
}

/** Time to admire the closed cover (and the parakeet delivering the card) before it opens. */
const AUTO_OPEN_DELAY_MS = 3500;
const AUTO_OPEN_DELAY_REDUCED_MS = 1200;

/**
 * Automatic presentation of the book once the opening screen has gone:
 * 1. if the book isn't fully on screen, glide it into view (centred);
 * 2. after a pause, open it (`autoOpen` becomes true).
 * Any guest input (tap / click / key / swipe / wheel / touch, except on the music button)
 * switches to manual mode for good: pending steps are cancelled and never restart.
 */
function useAutoPresentation(ready: boolean, sectionRef: RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  const [autoOpen, setAutoOpen] = useState(false);
  const manual = useRef(false);
  const timers = useRef<number[]>([]);

  const goManual = useCallback(() => {
    if (manual.current) return;
    manual.current = true;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setAutoOpen(false);
  }, []);

  useEffect(() => {
    if (!ready || manual.current) return;

    const onInput = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('.music-toggle')) return; // music button isn't the book
      goManual();
    };
    const opts = { capture: true, passive: true } as const;
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'] as const;
    events.forEach((ev) => window.addEventListener(ev, onInput, opts));

    // 1. Bring the whole book into view, centred, if it isn't already (only near the top of the
    //    page: a guest whose browser restored a position further down is left where they are).
    const book = sectionRef.current?.querySelector('.book-stage');
    const section = sectionRef.current;
    if (book && section) {
      const r = book.getBoundingClientRect();
      const fullyVisible = r.top >= 0 && r.bottom <= window.innerHeight;
      const nearTop = window.scrollY < section.offsetTop + section.offsetHeight;
      if (!fullyVisible && nearTop) {
        const target = Math.max(0, window.scrollY + r.top + r.height / 2 - window.innerHeight / 2);
        window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
      }
    }

    // 2. Open the book after a comfortable pause.
    timers.current.push(
      window.setTimeout(() => {
        if (!manual.current) setAutoOpen(true);
      }, reduce ? AUTO_OPEN_DELAY_REDUCED_MS : AUTO_OPEN_DELAY_MS),
    );

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onInput, opts));
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, [ready, reduce, sectionRef, goManual]);

  return { autoOpen, goManual };
}

/**
 * Opening scene: ivory/blush backdrop, drifting petals and the 3D invitation book, which
 * presents itself automatically (see useAutoPresentation) until the guest takes over.
 * The storyteller parakeet delivers the invitation to the book, and flies past again when
 * the book is opened.
 */
export function IntroScene({ ready = true }: IntroSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [bookOpened, setBookOpened] = useState(false);
  const { autoOpen, goManual } = useAutoPresentation(ready, sectionRef);

  const bookRect = () => sectionRef.current?.querySelector('.book')?.getBoundingClientRect() ?? null;
  /** Free band above the book inside this section. */
  const laneAboveBook = () => {
    const sec = sectionRef.current?.getBoundingClientRect();
    const book = bookRect();
    if (!sec || !book) return null;
    const height = book.top - sec.top - 12;
    return height > 0 ? { top: 6, height } : null;
  };

  return (
    <section ref={sectionRef} id="intro" className="intro-scene" aria-label="Wedding invitation">
      <div className="intro-scene__glow" aria-hidden="true" />
      <FloatingPetals />
      <InvitationBook
        autoOpen={autoOpen}
        onUserInteract={goManual}
        onToggle={(open) => {
          if (!open) return;
          setBookOpened(true);
          // after a manual tap this runs inside the guest's gesture, so browsers allow the music
          // to start; it respects a guest who switched music off
          music.startFromInvitation();
        }}
      />
      <DeliveryBird play={ready} getTarget={bookRect} />
      <IntroScrollCue visible={ready} />
      <BirdFlight moment={BIRD_MOMENTS.bookReveal} triggerRef={sectionRef} getLane={laneAboveBook} enabled={bookOpened} />
    </section>
  );
}
