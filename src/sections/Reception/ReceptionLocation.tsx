import { venueMapUrl } from '@/utils/maps';
import { reception } from './receptionContent';

/** Opens the venue in Google Maps in a new tab. */
export function ReceptionLocation() {
  return (
    <a
      className="rcp-button rcp-button--outline"
      href={venueMapUrl(reception.venue)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
        <circle cx="12" cy="10" r="2.3" />
      </svg>
      <span>View venue location</span>
      <span className="sr-only">(opens Google Maps in a new tab)</span>
    </a>
  );
}
