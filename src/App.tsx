import { memo, useCallback, useEffect, useLayoutEffect, useState, type ComponentType } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { IntroScene } from '@/sections/IntroScene/IntroScene';
import { CoupleIntro } from '@/sections/CoupleIntro/CoupleIntro';
import { FamilyBlessings } from '@/sections/Families/FamilyBlessings';
import { SaveTheDate } from '@/sections/SaveTheDate/SaveTheDate';
import { ReceptionSection } from '@/sections/Reception/ReceptionSection';
import { OurStory } from '@/sections/OurStory/OurStory';
import { LocationSection } from '@/sections/Location/LocationSection';
import { RsvpSection } from '@/sections/Rsvp/RsvpSection';
import { ClosingSection } from '@/sections/Closing/ClosingSection';
import { MusicToggle, useMusicStatus } from '@/components/music/MusicToggle';
import { music } from '@/components/music/musicPlayer';
import { usePageReady } from '@/hooks/usePageReady';
import { useSiteTour } from '@/hooks/useSiteTour';
import { opening } from '@/components/storybook/tour';
import '@/components/common/common.css';

/** Sections below the couple introduction, in page order (mounted progressively). */
const LATER_SECTIONS: ComponentType[] = [
  FamilyBlessings,
  SaveTheDate,
  ReceptionSection,
  OurStory,
  LocationSection,
  RsvpSection, // "A Note for the Couple": always shown; saves to Supabase once connected
  ClosingSection,
];

/** Section ids in page order: the automatic website tour visits them in this order. */
const TOUR_SECTIONS = ['couple', 'family-blessings', 'save-the-date', 'reception', 'our-story', 'location', 'rsvp', 'closing'] as const;

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Adds the later sections one at a time in idle moments (while the book is on screen), so the
 * first render stays small and no single long task freezes taps on phones.
 */
function useProgressiveCount(total: number) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count >= total) return;
    const w = window as IdleWindow;
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setCount((c) => c + 1), { timeout: 150 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setCount((c) => c + 1), 30); // Safari: no idle callback
    return () => window.clearTimeout(id);
  }, [count, total]);
  return count;
}

/**
 * The invitation itself, in two stages that are never on screen together:
 * 1. the opening: the 3D book opens to Radha and Krishna's blessing and the couple's names;
 * 2. the book fades away completely and the website follows: full-screen sections in normal
 *    page flow, presented by the automatic tour until the guest scrolls by hand.
 * Memoised: it re-renders only when its props change, never because the music status changes
 * (which happens repeatedly while a song buffers on mobile data).
 */
const SiteContent = memo(function SiteContent({ ready }: { ready: boolean }) {
  const mounted = useProgressiveCount(LATER_SECTIONS.length);
  const [bookDone, setBookDone] = useState(false);
  const [siteShown, setSiteShown] = useState(false);
  const finishBook = useCallback(() => setBookDone(true), []);

  // While the book is on screen the document stays still (the book fills the screen).
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (siteShown) {
      root.classList.remove('is-storybook');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); // start at the couple
    } else {
      root.classList.add('is-storybook');
    }
    return () => root.classList.remove('is-storybook');
  }, [siteShown]);

  useSiteTour(siteShown, TOUR_SECTIONS);

  return (
    <main>
      <h1 className="sr-only">Wedding Invitation of K. Hemanth &amp; K. Reddy Prasanna</h1>
      {/* the book leaves completely (fade + gentle lift) before the website appears */}
      <AnimatePresence onExitComplete={() => setSiteShown(true)}>
        {!bookDone && (
          <motion.div
            key="opening"
            className="opening"
            exit={{ opacity: 0, scale: 1.04, transition: { duration: opening(0.9), ease: [0.4, 0, 0.2, 1] } }}
          >
            <IntroScene ready={ready} onFinish={finishBook} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* the website: mounted in idle moments behind the book, shown only once the book has gone */}
      <div className={`site-sections ${siteShown ? 'is-shown' : ''}`} aria-hidden={!siteShown} inert={!siteShown}>
        <CoupleIntro nextSectionId="family-blessings" />
        {LATER_SECTIONS.slice(0, mounted).map((Section, i) => (
          <Section key={i} />
        ))}
      </div>
    </main>
  );
});

/**
 * Loading screen, the opening book (Radha and Krishna's blessing), then the website: couple
 * introduction, families, Save the Date, the Grand Reception, Our Story, Location, the guest
 * wishes form and the closing farewell.
 */
export default function App() {
  // Development only: ?holdLoader=<ms> keeps the loading screen up longer for design review.
  const devHold = import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get('holdLoader')) || 0 : 0;
  const pageReady = usePageReady(devHold || undefined);

  // Music is on by default: it tries to begin on the Ganesha opening screen. If the browser
  // needs a tap for sound ('blocked'), the opening screen stays and offers "Tap to Begin".
  useEffect(() => music.autoplay(), []);
  const musicStatus = useMusicStatus();
  const [entered, setEntered] = useState(false);
  const ready = entered || (pageReady && musicStatus !== 'blocked');
  useEffect(() => {
    if (ready && !entered) setEntered(true); // once in, stay in
  }, [ready, entered]);
  const awaitingTap = pageReady && !ready;

  return (
    // Site-wide: framer animations honour the visitor's "reduce motion" setting.
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {!ready && (
          <LoadingScreen
            key="loader"
            awaitingTap={awaitingTap}
            onBegin={() => {
              music.begin(); // inside the guest's tap, so sound is allowed
              setEntered(true);
            }}
          />
        )}
      </AnimatePresence>

      <SiteContent ready={ready} />
      {/* one shared background-music player; the control appears once the loader is gone */}
      <MusicToggle visible={ready} />
    </MotionConfig>
  );
}
