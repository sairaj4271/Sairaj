import { useEffect, useState } from 'react';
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
import { guestWishesAvailable } from '@/lib/guestWishes';
import { MusicToggle, useMusicStatus } from '@/components/music/MusicToggle';
import { music } from '@/components/music/musicPlayer';
import { usePageReady } from '@/hooks/usePageReady';
import { SeamBird } from '@/components/birds/SeamBird';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import '@/components/common/common.css';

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
        <FamilyBlessings />
        <SaveTheDate />
        <ReceptionSection />
        <OurStory />
        <LocationSection />
        {/* "A Note for the Couple": hidden in production until Supabase is connected */}
        {guestWishesAvailable && <RsvpSection />}
        <ClosingSection />
      </main>
      {/* one shared background-music player; the control appears once the loader is gone */}
      <MusicToggle visible={ready} />
    </MotionConfig>
  );
}
