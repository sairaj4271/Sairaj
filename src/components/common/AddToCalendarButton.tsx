import { downloadIcs, type IcsEvent } from '@/utils/ics';

interface AddToCalendarButtonProps {
  event: IcsEvent;
  filename: string;
  label?: string;
  className?: string;
}

/** Downloads an .ics file that opens in Google Calendar, Apple Calendar, Outlook, etc. */
export function AddToCalendarButton({ event, filename, label = 'Add to calendar', className }: AddToCalendarButtonProps) {
  return (
    <button type="button" className={`calendar-button ${className ?? ''}`} onClick={() => downloadIcs(event, filename)}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10H20.5M8 3V7M16 3V7M12 13V17.5M9.75 15.25H14.25" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
