import { useEffect, useRef, useState } from 'react';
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

/**
 * Opening scene: ivory/blush backdrop, drifting petals and the 3D invitation book.
 * The storyteller parakeet delivers the invitation to the book, and flies past again when
 * the book is opened. The book component itself is unchanged.
 */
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

export function IntroScene({ ready = true }: IntroSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [bookOpened, setBookOpened] = useState(false);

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
        onToggle={(open) => {
          if (!open) return;
          setBookOpened(true);
          // runs inside the guest's tap, so browsers allow the music to start
          music.startFromInvitation();
        }}
      />
      <DeliveryBird play={ready} getTarget={bookRect} />
      <IntroScrollCue visible={ready} />
      <BirdFlight moment={BIRD_MOMENTS.bookReveal} triggerRef={sectionRef} getLane={laneAboveBook} enabled={bookOpened} />
    </section>
  );
}
