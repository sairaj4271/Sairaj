import { weddingData } from '@/data/weddingData';
import { dateParts } from '@/utils/dates';
import type { IcsEvent } from '@/utils/ics';

/** Display strings for the reception, all derived from weddingData.reception. */
export const reception = weddingData.reception;
const d = dateParts(reception.date);

export const receptionText = {
  heroDate: `${d.day} ${d.month} ${d.year}`.toUpperCase(), // "11 FEBRUARY 2027"
  heroDayTime: `${d.weekday} | ${reception.timeLabel}`.toUpperCase(), // "THURSDAY | 6:00 PM ONWARDS"
  fullDate: `${d.weekday}, ${d.day} ${d.month} ${d.year}`, // "Thursday, 11 February 2027"
  time: reception.timeLabel, // "6:00 PM onwards"
  venueLine: `${reception.venue.name}, ${reception.venue.address}`,
};

/** Calendar event: start time only, because no end time has been supplied. */
export const receptionCalendarEvent: IcsEvent = {
  uid: `reception-${reception.date}@kandala-katari-invite`,
  title: reception.calendarTitle,
  startsAt: reception.startsAt,
  timeZone: reception.timeZone,
  location: receptionText.venueLine,
  description:
    `${reception.title} of ${weddingData.couple.groom.name} & ${weddingData.couple.bride.name}\n` +
    `${receptionText.fullDate}, ${reception.timeLabel}\n` +
    `Venue: ${receptionText.venueLine}`,
};
