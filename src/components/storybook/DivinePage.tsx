import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { GoldCorner } from '@/components/common/GoldCorner';
import videoMp4 from '@/assets/video/radha-krishna.mp4';
import poster from '@/assets/video/radha-krishna-poster.webp';
import { useStoryBook } from './context';
import { OPENING_SPEED } from './tour';

/** For reduced motion: a still from the moment of blessing (Krishna's raised hand, Radha's namaste). */
const BLESSING_STILL_S = 7.2;

/**
 * First page of the storybook: Radha and Krishna in a golden temple sanctum, blessing the
 * couple. A 3D-rendered, AI-generated video clip plays once as the book
 * opens and then rests on its final frame; it plays again whenever the page is turned back to.
 * Muted and inline; it loads quietly in the background and never blocks the page.
 */
export function DivinePage({ page }: { page: number }) {
  const { phase, isShown } = useStoryBook();
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // starts the moment the cover begins to swing (the page is on show from then), so Krishna and
  // Radha appear together as the book opens and give their blessing as it settles open
  const live = isShown(page) && phase !== 'closed';

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduce) {
      v.pause();
      v.currentTime = BLESSING_STILL_S;
      return;
    }
    if (!live) {
      v.pause();
      setPlaying(false);
      return;
    }
    v.currentTime = 0;
    // Krishna and Radha's movement at the opening's pace (1.3x). The clip is silent, so only
    // its timing changes: every frame (and so their approved appearance) is exactly the same.
    v.defaultPlaybackRate = OPENING_SPEED;
    v.playbackRate = OPENING_SPEED;
    v.play().then(
      () => setPlaying(true),
      () => setPlaying(false), // e.g. data saver: the still frame is shown instead
    );
  }, [live, reduce]);

  return (
    <div className="sb-divine" data-presenting={playing ? '' : undefined}>
      <div className="sb-divine__glow" aria-hidden="true" />
      <figure className={`sb-divine__arch ${loaded ? 'is-loaded' : ''}`}>
        <video
          ref={videoRef}
          className="sb-divine__video"
          src={videoMp4}
          poster={poster}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          onLoadedData={() => setLoaded(true)}
          onEnded={() => setPlaying(false)}
          aria-label="Krishna and Radha bless the couple: Krishna raises his hand in blessing and Radha folds her hands in namaste, as petals fall in a golden temple"
        />
        <span className="sb-divine__arch-frame" aria-hidden="true" />
        <span className="sb-divine__shine" aria-hidden="true" />
      </figure>
      <p className="sb-divine__caption">With the divine blessings of Krishna &amp; Radha</p>
      <GoldCorner position="tl" size={30} />
      <GoldCorner position="tr" size={30} />
      <GoldCorner position="bl" size={30} />
      <GoldCorner position="br" size={30} />
    </div>
  );
}
