import { motion } from 'framer-motion';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { GoldCorner } from '@/components/common/GoldCorner';
import type { Ceremony, Reception } from '@/types/wedding';
import { dateParts } from '@/utils/dates';
import { venueAddress } from '@/utils/maps';

/** Ivory venue card: both events at the venue (reception, then wedding), then the venue itself. */
export function VenueDetailsCard({ reception, ceremony }: { reception: Reception; ceremony: Ceremony }) {
  const { lines } = venueAddress(reception.venue);
  const rec = dateParts(reception.date);
  const wed = dateParts(ceremony.date);

  const events = [
    { label: 'Reception', date: `${rec.weekday}, ${rec.day} ${rec.month} ${rec.year}`, time: reception.timeLabel },
    { label: 'Wedding', date: `${wed.weekday}, ${wed.day} ${wed.month} ${wed.year}`, time: ceremony.muhurthamLabel },
  ];

  return (
    <motion.div
      className="loc-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      // a fifth of the card: on short phones the dates at its top show as soon as they are on screen
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <GoldCorner position="tl" size={34} />
      <GoldCorner position="tr" size={34} />
      <GoldCorner position="bl" size={34} />
      <GoldCorner position="br" size={34} />

      <dl className="loc-card__events">
        {events.map((e) => (
          <div key={e.label} className="loc-card__ev">
            <dt className="loc-card__event">{e.label.toUpperCase()}</dt>
            <dd>
              <span className="loc-card__date">{e.date}</span>
              <span className="loc-card__time">{e.time}</span>
            </dd>
          </div>
        ))}
      </dl>

      <OrnamentDivider className="loc-card__divider" />

      <p className="loc-card__event">VENUE</p>
      <h3 className="loc-card__venue">{reception.venue.name?.toUpperCase()}</h3>
      <address className="loc-card__address">
        {lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </address>
    </motion.div>
  );
}
