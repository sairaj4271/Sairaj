import { useRef } from 'react';
import { MotionConfig, motion, type Variants } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { FloralSpray } from '@/components/decor/FloralSpray';
import { BirdFlight, topPaddingLane } from '@/components/birds/BirdFlight';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import { weddingData } from '@/data/weddingData';
import { FamilyCard, hasNickname } from './FamilyCard';
import { FamilyMessage } from './FamilyMessage';
import './FamilyBlessings.css';

const { families } = weddingData;
/** If either side shows a pet name, both cards reserve that line so their rows align. */
const alignNicknames = hasNickname(families.groom.member) || hasNickname(families.bride.member);
const EASE = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};

/** Both families' parents, grandparents and relatives, exactly as printed on the invitations. */
export function FamilyBlessings() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <MotionConfig reducedMotion="user">
      <section ref={sectionRef} id="family-blessings" className="fam" aria-labelledby="fam-heading">
        <FloralSpray position="tl" variant="rose" size={140} />
        <FloralSpray position="tr" variant="jasmine" size={140} />
        <BirdFlight moment={BIRD_MOMENTS.families} triggerRef={sectionRef} getLane={() => topPaddingLane(sectionRef.current)} />

        <motion.header
          className="fam__header"
          variants={list}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
        >
          <motion.div variants={item}>
            <GaneshEmblem size={64} />
          </motion.div>
          <motion.p variants={item} className="fam__eyebrow">
            {families.eyebrow}
          </motion.p>
          <motion.h2 variants={item} id="fam-heading" className="fam__title">
            {families.title}
          </motion.h2>
          <motion.div variants={item} className="fam__divider-wrap">
            <OrnamentDivider className="fam__divider" />
          </motion.div>
        </motion.header>

        <div className="fam__grid">
          <FamilyCard family={families.groom} reserveNickname={alignNicknames} />
          <FamilyCard family={families.bride} delay={0.12} reserveNickname={alignNicknames} />
        </div>

        <FamilyMessage message={families.message} />

        {families.compliments && (
          <motion.div
            className="fam-compliments"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <p className="fam-compliments__label">{families.compliments.label}</p>
            {families.compliments.names.map((n) => (
              <p key={n} className="fam-compliments__name">
                {n}
              </p>
            ))}
          </motion.div>
        )}
      </section>
    </MotionConfig>
  );
}
