import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { reception, receptionText } from './receptionContent';
import { ReceptionLocation } from './ReceptionLocation';
import { ReceptionCalendar } from './ReceptionCalendar';

const icon = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

const WHEN_ICON = (
  <svg {...icon}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
const WHERE_ICON = (
  <svg {...icon}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);

function Item({ icon: itemIcon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="rcp-details__item">
      <span className="rcp-details__icon">{itemIcon}</span>
      <div>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}

/** Compact card under the photo: when, where, and the two actions. */
export function ReceptionDetails() {
  return (
    <motion.div
      className="rcp-details"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <dl className="rcp-details__grid">
        <Item icon={WHEN_ICON} label="When">
          <span className="rcp-details__strong">{receptionText.fullDate}</span>
          <span className="rcp-details__sub">{receptionText.time}</span>
        </Item>
        <Item icon={WHERE_ICON} label="Where">
          <span className="rcp-details__strong rcp-details__venue">{reception.venue.name}</span>
          <span className="rcp-details__sub">{reception.venue.address}</span>
        </Item>
      </dl>
      <div className="rcp__actions">
        <ReceptionLocation />
        <ReceptionCalendar />
      </div>
    </motion.div>
  );
}
