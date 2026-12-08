import { memo, useEffect, useState, type ComponentType } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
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
import { SeamBird } from '@/components/birds/SeamBird';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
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

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Adds the later sections one at a time in idle moments (during the opening screen), so the
 * first render stays small and no single long task freezes taps or scrolling on phones.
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
 * The invitation itself. Memoised: it re-renders only when `ready` changes, never because the
 * music status changes (which happens repeatedly while a song buffers on mobile data).
 */
const SiteContent = memo(function SiteContent({ ready }: { ready: boolean }) {
  const mounted = useProgressiveCount(LATER_SECTIONS.length);
  return (
    <main>
      <h1 className="sr-only">Wedding Invitation of K. Hemanth &amp; K. Reddy Prasanna</h1>
      <IntroScene ready={ready} />
      {/* storyteller bird guides the guest from the book into the couple introduction */}
      <SeamBird
        moment={BIRD_MOMENTS.couple}
        aboveSelector="#intro .book-stage"
        belowSectionSelector="#couple"
        belowContentSelector="#couple .couple-intro__card-wrap"
      />
      <CoupleIntro nextSectionId="family-blessings" />
      {LATER_SECTIONS.slice(0, mounted).map((Section, i) => (
        <Section key={i} />
      ))}
    </main>
  );
});

/**
 * Loading screen, 3D invitation book, couple introduction, Save the Date, the
 * Grand Reception, Our Story, Location & Directions, the guest wishes form (once connected)
 * and the closing farewell.
 */
export default function App() {
  // Development only: ?holdLoader=<ms> keeps the loading screen up longer for design review.
  const devHold = import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get('holdLoader')) || 0 : 0;
  const pageReady = usePageReady(devHold || undefined);

  // Music begins on the Ganesha opening screen: try now; if the browser needs a tap for
  // sound ('blocked'), the opening screen stays and offers "Tap to Begin the Experience".
  useEffect(() => music.autoplay(), []);
  const musicStatus = useMusicStatus();
  const [entered, setEntered] = useState(false);
  const ready = entered || (pageReady && musicStatus !== 'blocked');
  useEffect(() => {
    if (ready && !entered) setEntered(true); // once in, stay in
  }, [ready, entered]);
  const awaitingTap = pageReady && !ready;

  // Lock scrolling while the loader is visible.
  useEffect(() => {
    document.body.style.overflow = ready ? '' : 'hidden';
  }, [ready]);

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
