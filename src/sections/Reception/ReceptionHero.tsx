import { motion, type Variants } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { reception, receptionText } from './receptionContent';

const EASE = [0.22, 1, 0.36, 1] as const;

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};

/** Heading block: blessing line, GRAND RECEPTION, date and day/time (venue sits below the photo). */
export function ReceptionHero() {
  return (
    <motion.header
      className="rcp-hero"
      variants={list}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.div variants={item}>
        <GaneshEmblem size={74} />
      </motion.div>
      <motion.p variants={item} className="rcp-hero__eyebrow">
        With Love and Blessings
      </motion.p>
      <motion.h2 variants={item} id="reception-heading" className="rcp-hero__title">
        {reception.title}
      </motion.h2>
      <motion.span
        className="rcp-hero__rule"
        aria-hidden="true"
        variants={{ hidden: { scaleX: 0, opacity: 0 }, show: { scaleX: 1, opacity: 1, transition: { duration: 1.1, ease: EASE } } }}
      >
        <span className="rcp-hero__rule-gem" />
      </motion.span>
      <motion.p variants={item} className="rcp-hero__date">
        {receptionText.heroDate}
      </motion.p>
      <motion.p variants={item} className="rcp-hero__daytime">
        {receptionText.heroDayTime}
      </motion.p>
    </motion.header>
  );
}
