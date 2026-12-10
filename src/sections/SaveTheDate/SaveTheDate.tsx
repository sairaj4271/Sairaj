import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { GoldCorner } from '@/components/common/GoldCorner';
import { RoseCorner } from '@/components/common/RoseCorner';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { Countdown } from '@/components/common/Countdown';
import { AddToCalendarButton } from '@/components/common/AddToCalendarButton';
import { GoldenScroll } from '@/components/scroll/GoldenScroll';
import { weddingData } from '@/data/weddingData';
import { dateParts } from '@/utils/dates';
import type { IcsEvent } from '@/utils/ics';
import { BirdFlight, topPaddingLane } from '@/components/birds/BirdFlight';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import { FloralSpray } from '@/components/decor/FloralSpray';
import './SaveTheDate.css';

const { ceremony } = weddingData;
const date = dateParts(ceremony.date);
const venueLine = `${ceremony.venue.name}, ${ceremony.venue.address}`;

const calendarEvent: IcsEvent = {
  uid: `wedding-${ceremony.date}@kandala-katari-invite`,
  title: ceremony.calendarTitle,
  startsAt: ceremony.startsAt,
  endsAt: ceremony.endsAt,
  timeZone: ceremony.timeZone,
  location: venueLine,
  description: `Muhurtham: ${ceremony.muhurthamLabel}\nLagnam: ${ceremony.lagnam}\nVenue: ${venueLine}`,
};

/** The parchment content revealed when the scroll opens. */
function SaveTheDateCard() {
  return (
    <div className="std-card">
      <RoseCorner position="tl" size={58} />
      <RoseCorner position="tr" size={58} />
      <RoseCorner position="bl" size={58} />
      <RoseCorner position="br" size={58} />

      <div className="std-card__frame">
        <GoldCorner position="tl" size={30} />
        <GoldCorner position="tr" size={30} />
        <GoldCorner position="bl" size={30} />
        <GoldCorner position="br" size={30} />

        <div className="std-card__body">
          <GaneshEmblem size={92} />
          <p className="std-card__weekday">{date.weekday}</p>
          <p className="std-card__day">{date.day}</p>
          <p className="std-card__month">{date.month}</p>
          <p className="std-card__year">{date.year}</p>

          <OrnamentDivider className="std-card__divider" />

          <dl className="std-card__details">
            <div>
              <dt>Muhurtham</dt>
              <dd>{ceremony.muhurthamLabel}</dd>
            </div>
            <div>
              <dt>Lagnam</dt>
              <dd>{ceremony.lagnam}</dd>
            </div>
            <div>
              <dt>Wedding Venue</dt>
              <dd>
                <span className="std-card__venue">{ceremony.venue.name}</span>
                <span className="std-card__address">{ceremony.venue.address}</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

/**
 * Save the Date: the tassel draws itself down shortly after the scroll comes into view (the
 * guest may also pull it), unrolling the golden scroll; then countdown + calendar.
 */
export function SaveTheDate() {
  const [revealed, setRevealed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section ref={sectionRef} id="save-the-date" className="std" aria-labelledby="std-heading">
      <FloralSpray position="bl" variant="rose" size={150} />
      <FloralSpray position="br" variant="jasmine" size={150} />
      <BirdFlight moment={BIRD_MOMENTS.saveTheDate} triggerRef={sectionRef} getLane={() => topPaddingLane(sectionRef.current)} />
      <p className="std__watermark" aria-hidden="true">
        Save the Date
      </p>

      <motion.header
        className="std__header"
        initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="std__eyebrow">Save the Date</p>
        <h2 id="std-heading" className="std__title">
          Pull to Reveal
        </h2>
      </motion.header>

      <GoldenScroll autoReveal onReveal={() => setRevealed(true)}>
        <SaveTheDateCard />
      </GoldenScroll>

      {/* hint until the scroll is opened; the revealed card itself carries the date */}
      <AnimatePresence initial={false}>
        {!revealed && (
          <motion.p
            key="hint"
            className="std__pill"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
          >
            Drag the tassel down
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {revealed && (
          <motion.div
            className="std__after"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            <Countdown target={ceremony.startsAt} className="std__countdown" />
            <AddToCalendarButton
              event={calendarEvent}
              filename="hemanth-prasanna-wedding.ics"
              className="std__calendar"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
