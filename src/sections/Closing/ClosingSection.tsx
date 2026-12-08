import { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { FloralSpray } from '@/components/decor/FloralSpray';
import { BirdFlight, topPaddingLane } from '@/components/birds/BirdFlight';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import { weddingData } from '@/data/weddingData';
import './Closing.css';

const { couple, closing } = weddingData;

const EASE = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.18, delayChildren: 0.2 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};

const HUES = ['#f2c4c0', '#e9a5a5', '#f6dcd6', '#d98c8c', '#f0d2b6'];

/** A handful of rose petals that drift down once and come to rest along the bottom edge. */
function SettlingPetals({ play }: { play: boolean }) {
  const reduce = useReducedMotion();
  const petals = useMemo(() => {
    const r = (i: number, n: number) => {
      const v = Math.sin((i + 1) * n) * 10000;
      return v - Math.floor(v);
    };
    return Array.from({ length: 9 }, (_, i) => ({
      left: 6 + (i / 8) * 86 + (r(i, 3.1) - 0.5) * 6,
      rest: 90 + r(i, 7.7) * 7, // % from the top where it settles
      size: 11 + r(i, 1.9) * 7,
      delay: 0.4 + i * 0.22 + r(i, 5.3) * 0.3,
      duration: 3.4 + r(i, 9.1) * 1.4,
      drift: (r(i, 2.3) - 0.5) * 60,
      angle: (r(i, 4.7) - 0.5) * 140,
      hue: HUES[i % HUES.length],
    }));
  }, []);

  return (
    <div className="fin__petals" aria-hidden="true">
      {petals.map((p, i) => {
        const rest = { top: `${p.rest}%`, x: p.drift, rotate: p.angle, opacity: 0.85 };
        return (
          <motion.svg
            key={i}
            className="fin__petal"
            width={p.size}
            height={p.size * 1.3}
            viewBox="0 0 20 26"
            style={{ left: `${p.left}%` }}
            initial={reduce ? rest : { top: '-6%', x: 0, rotate: 0, opacity: 0 }}
            animate={play ? rest : undefined}
            transition={{ duration: p.duration, delay: p.delay, ease: [0.25, 0.6, 0.35, 1], opacity: { duration: 0.8, delay: p.delay } }}
          >
            <path d="M10 1 C17 6 19 15 10 25 C1 15 3 6 10 1 Z" fill={p.hue} />
            <path d="M10 4 Q11 14 10 22" stroke="rgba(255,255,255,0.45)" strokeWidth={0.8} fill="none" />
          </motion.svg>
        );
      })}
    </div>
  );
}

/** The final, calm farewell: wishes and the couple's names, in a warm golden glow. */
export function ClosingSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.35 });

  return (
    <section ref={sectionRef} id="closing" className="fin" aria-labelledby="closing-heading">
      <motion.div
        className="fin__glow"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={inView ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 2.4, ease: EASE }}
      />
      <SettlingPetals play={inView} />
      <FloralSpray position="tl" variant="rose" size={120} className="fin__spray" />
      <FloralSpray position="tr" variant="jasmine" size={120} className="fin__spray" />
      <BirdFlight moment={BIRD_MOMENTS.closing} triggerRef={sectionRef} getLane={() => topPaddingLane(sectionRef.current)} />

      <motion.div className="fin__content" variants={list} initial="hidden" animate={inView ? 'show' : 'hidden'}>
        <motion.h2 variants={item} id="closing-heading" className="fin__title">
          {closing.title}
        </motion.h2>
        <motion.p variants={item} className="fin__tagline">
          {closing.tagline}
        </motion.p>

        <motion.div variants={item}>
          <OrnamentDivider className="fin__divider" />
        </motion.div>

        <motion.p variants={item} className="fin__names">
          <span className="fin__name">{couple.groom.name}</span>
          <span className="fin__amp">&amp;</span>
          <span className="fin__name">{couple.bride.name}</span>
          {couple.bride.nickname && <span className="fin__nickname">({couple.bride.nickname})</span>}
        </motion.p>


        <motion.div variants={item}>
          <OrnamentDivider className="fin__divider" />
        </motion.div>

        <motion.p variants={item} className="fin__message">
          {closing.message}
        </motion.p>
      </motion.div>
    </section>
  );
}
