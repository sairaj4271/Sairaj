import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { StageScene } from './StageScene';
import { GoldenCurtain } from './GoldenCurtain';
import { ParakeetFlight } from './ParakeetFlight';
import './CurtainAndBirds.css';

/** Pause after the stage comes into view before the curtains start to move. */
const CURTAIN_DELAY_MS = 450;
/** Curtain opening time (seconds). */
const CURTAIN_DURATION = 3.6;

/**
 * The reception photograph, unveiled once by golden silk curtains, with rose-ringed parakeets
 * flying past (outside the photo) during the opening. Scene animation pauses off-screen.
 */
export function ReceptionStage() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const onScreen = useInView(ref, { amount: 0.15 });
  const reached = useInView(ref, { once: true, amount: 0.5 });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!reached) return;
    const t = setTimeout(() => setOpen(true), reduce ? 0 : CURTAIN_DELAY_MS);
    return () => clearTimeout(t);
  }, [reached, reduce]);

  return (
    // The wrapper anchors the bird layer to the stage, outside the photo's clipped frame.
    <div className="rcp-stage-wrap">
      <motion.figure
        ref={ref}
        className={`rcp-stage ${open ? 'is-started' : ''} ${onScreen ? '' : 'is-paused'}`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
      >
        <StageScene />
        <GoldenCurtain open={open} reduce={reduce} duration={CURTAIN_DURATION} />
        <span className="rcp-stage__frame" aria-hidden="true" />
      </motion.figure>
      <ParakeetFlight play={open && !reduce} />
    </div>
  );
}
