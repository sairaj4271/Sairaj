import { AddToCalendarButton } from '@/components/common/AddToCalendarButton';
import { receptionCalendarEvent } from './receptionContent';

/** Downloads the reception .ics (start time only, Asia/Kolkata). */
export function ReceptionCalendar() {
  return (
    <AddToCalendarButton
      event={receptionCalendarEvent}
      filename="hemanth-prasanna-reception.ics"
      label="Add reception to calendar"
      className="rcp-button rcp-button--solid"
    />
  );
}
