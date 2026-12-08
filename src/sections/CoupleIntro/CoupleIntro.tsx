import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { GoldFrame } from '@/components/common/GoldFrame';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { TypewriterText } from '@/components/common/TypewriterText';
import { ScrollIndicator } from '@/components/common/ScrollIndicator';
import { weddingData } from '@/data/weddingData';
import type { Person } from '@/types/wedding';
import { FloralSpray } from '@/components/decor/FloralSpray';
import './CoupleIntro.css';

interface CoupleIntroProps {
  /** id of the section the scroll indicator leads to. */
  nextSectionId?: string;
}

const TYPE_SPEED = 75; // ms per character
const GROOM_START = 1100; // ms after the section enters view
const GAP_BETWEEN_NAMES = 900;

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

interface PersonBlockProps {
  person: Person;
  role: 'groom' | 'bride';
  start: boolean;
  delay: number;
  /** Fade-in delay (s) for the details under the name. */
  detailsDelay: number;
}

/** One side of the couple: typed name, optional nickname and parents line. */
function PersonBlock({ person, role, start, delay, detailsDelay }: PersonBlockProps) {
  if (!person.name) return null;
  const transition = { duration: 0.8, delay: detailsDelay, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div className={`couple-person couple-person--${role}`}>
      <TypewriterText
        as="h3"
        className="couple-person__name"
        text={person.name}
        start={start}
        startDelay={delay}
        speed={TYPE_SPEED}
      />
      {person.nickname && (
        <motion.p className="couple-person__nickname" variants={fadeUp} transition={transition}>
          ({person.nickname})
        </motion.p>
      )}
      {person.parentsLine && (
        <motion.p className="couple-person__parents" variants={fadeUp} transition={transition}>
          {person.parentsLine}
        </motion.p>
      )}
    </div>
  );
}

/** Traditional couple introduction: Ganesh emblem, invitation message, groom & bride. */
export function CoupleIntro({ nextSectionId }: CoupleIntroProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const { groom, bride, familyNames } = weddingData.couple;

  // Timeline (ms): groom types first, then bride.
  const groomTypeMs = (groom.name?.length ?? 0) * TYPE_SPEED;
  const brideStart = GROOM_START + groomTypeMs + GAP_BETWEEN_NAMES;
  const brideTypeMs = (bride.name?.length ?? 0) * TYPE_SPEED;
  const groomDetails = (GROOM_START + groomTypeMs) / 1000;
  const brideDetails = (brideStart + brideTypeMs) / 1000;

  return (
    <section id="couple" ref={ref} className="couple-intro" aria-labelledby="couple-heading">
      <div className="couple-intro__bg" aria-hidden="true" />
      <FloralSpray position="tl" variant="jasmine" size={140} />
      <FloralSpray position="br" variant="jasmine" size={140} />

      <motion.div
        className="couple-intro__card-wrap"
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
        variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <GoldFrame className="couple-intro__card">
          <div className="couple-intro__content">
            <motion.div
              className="couple-intro__emblem"
              variants={{ hidden: { opacity: 0, scale: 0.8, rotate: -8 }, show: { opacity: 1, scale: 1, rotate: 0 } }}
              transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <GaneshEmblem size={124} />
            </motion.div>

            {familyNames && (
              <motion.p
                id="couple-heading"
                className="couple-intro__families"
                variants={fadeUp}
                transition={{ duration: 0.8, delay: 0.45 }}
              >
                {familyNames}
              </motion.p>
            )}

            {weddingData.invitationMessage && (
              <motion.p
                className="couple-intro__message"
                variants={fadeUp}
                transition={{ duration: 0.8, delay: 0.7 }}
              >
                {weddingData.invitationMessage}
              </motion.p>
            )}

            <motion.div className="couple-intro__divider" variants={fadeUp} transition={{ duration: 0.8, delay: 0.9 }}>
              <OrnamentDivider />
            </motion.div>

            <PersonBlock
              person={groom}
              role="groom"
              start={inView}
              delay={GROOM_START}
              detailsDelay={groomDetails}
            />

            <motion.div
              className="couple-intro__divider"
              variants={{ hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1 } }}
              transition={{ duration: 0.7, delay: (brideStart - 500) / 1000 }}
            >
              <OrnamentDivider className="couple-intro__amp">&amp;</OrnamentDivider>
            </motion.div>

            <PersonBlock
              person={bride}
              role="bride"
              start={inView}
              delay={brideStart}
              detailsDelay={brideDetails}
            />
          </div>
        </GoldFrame>
      </motion.div>

      {nextSectionId && (
        <motion.div
          className="couple-intro__scroll"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8, delay: brideDetails + 0.4 }}
        >
          <ScrollIndicator targetId={nextSectionId} />
        </motion.div>
      )}
    </section>
  );
}
