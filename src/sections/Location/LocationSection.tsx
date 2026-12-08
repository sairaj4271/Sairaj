import { MotionConfig, motion, type Variants } from 'framer-motion';
import { RoseCorner } from '@/components/common/RoseCorner';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { weddingData } from '@/data/weddingData';
import { venueAddress, venueMapUrl } from '@/utils/maps';
import { IllustratedWeddingMap } from './IllustratedWeddingMap';
import { VenueDetailsCard } from './VenueDetailsCard';
import { LocationActionButtons } from './LocationActionButtons';
import { useRef } from 'react';
import { BirdFlight, topPaddingLane } from '@/components/birds/BirdFlight';
import { BIRD_MOMENTS } from '@/components/birds/birdConfig';
import './Location.css';

const { reception, ceremony } = weddingData;
const venue = reception.venue;
/** The confirmed link (weddingData GOOGLE_MAPS_URL via venue.mapUrl). */
const mapsUrl = venueMapUrl(venue);
const { copyText } = venueAddress(venue);

const EASE = [0.22, 1, 0.36, 1] as const;
const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};

/** Phase 7: Location & Directions. */
export function LocationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  return (
    <MotionConfig reducedMotion="user">
      <section ref={sectionRef} id="location" className="loc" aria-labelledby="location-heading">
        <BirdFlight moment={BIRD_MOMENTS.location} triggerRef={sectionRef} getLane={() => topPaddingLane(sectionRef.current)} />
        <RoseCorner position="tl" size={78} className="loc__rose" />
        <RoseCorner position="br" size={78} className="loc__rose" />

        <motion.header
          className="loc__header"
          variants={list}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
        >
          <motion.p variants={item} className="loc__eyebrow">
            Our Wedding Venue
          </motion.p>
          <motion.h2 variants={item} id="location-heading" className="loc__title">
            Find Your Way To Us
          </motion.h2>
          <motion.div variants={item}>
            <OrnamentDivider className="loc__divider" />
          </motion.div>
          <motion.p variants={item} className="loc__intro">
            We would love to have you with us as we celebrate our special day.
          </motion.p>
        </motion.header>

        <div className="loc__grid">
          <IllustratedWeddingMap href={mapsUrl} venueName={venue.name ?? 'Venue'} />
          <div className="loc__side">
            <VenueDetailsCard reception={reception} ceremony={ceremony} />
            <LocationActionButtons href={mapsUrl} copyText={copyText} />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
