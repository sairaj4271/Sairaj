import { MotionConfig } from 'framer-motion';
import { ReceptionHero } from './ReceptionHero';
import { ReceptionStage } from './ReceptionStage';
import { ReceptionDetails } from './ReceptionDetails';
import { FloralSpray } from '@/components/decor/FloralSpray';
import { GoldSweep } from './GoldSweep';
import './Reception.css';

/** The single Grand Reception event: heading, the unveiled stage photograph, then when/where. */
export function ReceptionSection() {
  return (
    // reducedMotion="user": transforms are skipped for visitors who prefer reduced motion.
    <MotionConfig reducedMotion="user">
      <section id="reception" className="rcp" aria-labelledby="reception-heading">
        <GoldSweep />
        <FloralSpray position="tl" variant="jasmine" size={130} />
        <FloralSpray position="tr" variant="rose" size={130} />
        <ReceptionHero />
        <ReceptionStage />
        <ReceptionDetails />
      </section>
    </MotionConfig>
  );
}
