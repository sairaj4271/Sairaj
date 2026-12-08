import { MotionConfig, motion, type Variants } from 'framer-motion';
import { RoseCorner } from '@/components/common/RoseCorner';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { weddingData } from '@/data/weddingData';
import { resolveStoryPhoto, type ResolvedStoryPhoto } from './storyAssets';
import { StoryCarousel } from './StoryCarousel';
import { useRef } from 'react';
import { BirdFlight, topPaddingLane } from '@/components/birds/BirdFlight';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import './OurStory.css';

const { ourStory } = weddingData;
/**
 * The four photo slots. During development an empty slot shows an ivory "Photo N" placeholder;
 * on the live site empty slots are skipped, so guests only ever see real photographs.
 */
const photos: ResolvedStoryPhoto[] = ourStory.photos
  .map(resolveStoryPhoto)
  .filter((p) => p.src !== null || import.meta.env.DEV);

const EASE = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};

/** Phase 6: Our Story, a four-photo 3D gallery of the couple's real photographs. */
export function OurStory() {
  const sectionRef = useRef<HTMLElement>(null);
  // Nothing to show (live site, no photos prepared yet).
  if (photos.length === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <section ref={sectionRef} id="our-story" className="story" aria-labelledby="story-heading">
        <BirdFlight moment={BIRD_MOMENTS.ourStory} triggerRef={sectionRef} getLane={() => topPaddingLane(sectionRef.current)} />
        <RoseCorner position="tl" size={86} className="story__rose" />
        <RoseCorner position="tr" size={86} className="story__rose" />
        <RoseCorner position="bl" size={86} className="story__rose" />
        <RoseCorner position="br" size={86} className="story__rose" />

        <motion.header
          className="story__header"
          variants={list}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
        >
          <motion.p variants={item} className="story__eyebrow">
            {ourStory.eyebrow}
          </motion.p>
          <motion.h2 variants={item} id="story-heading" className="story__title">
            {ourStory.title}
          </motion.h2>
          <motion.div variants={item}>
            <OrnamentDivider className="story__divider" />
          </motion.div>
          <motion.p variants={item} className="story__intro">
            {ourStory.intro}
          </motion.p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <StoryCarousel photos={photos} />
        </motion.div>
      </section>
    </MotionConfig>
  );
}
