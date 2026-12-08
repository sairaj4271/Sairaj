import { motion } from 'framer-motion';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { GoldCorner } from '@/components/common/GoldCorner';
import type { Reception } from '@/types/wedding';
import { dateParts } from '@/utils/dates';
import { venueAddress } from '@/utils/maps';

/** Ivory venue card: venue name, address, then the reception date and time. */
export function VenueDetailsCard({ reception }: { reception: Reception }) {
  const { lines } = venueAddress(reception.venue);
  const d = dateParts(reception.date);

  return (
    <motion.div
      className="loc-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <GoldCorner position="tl" size={34} />
      <GoldCorner position="tr" size={34} />
      <GoldCorner position="bl" size={34} />
      <GoldCorner position="br" size={34} />

      <h3 className="loc-card__venue">{reception.venue.name?.toUpperCase()}</h3>
      <address className="loc-card__address">
        {lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </address>

      <OrnamentDivider className="loc-card__divider" />

      <p className="loc-card__event">{reception.title.toUpperCase()}</p>
      <p className="loc-card__date">
        {d.day} {d.month} {d.year}
      </p>
      <p className="loc-card__day">{d.weekday}</p>
      <p className="loc-card__time">{reception.timeLabel}</p>
    </motion.div>
  );
}
