import type { Venue } from '@/types/wedding';

/**
 * Link that opens the venue in Google Maps: the verified `mapUrl` when one has been
 * supplied, otherwise a Maps search for the venue name and address (no guessed coordinates).
 */
export function venueMapUrl(venue: Venue): string {
  if (venue.mapUrl) return venue.mapUrl;
  const query = [venue.name, venue.address].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Address as two printed lines plus the full copy-ready text, e.g.
 *   R.R. Gardens,
 *   Kanipakam Road, Santhapet,
 *   Chittoor, Andhra Pradesh, India.
 */
export function venueAddress(venue: Venue) {
  const parts = (venue.address ?? '').split(',').map((p) => p.trim()).filter(Boolean);
  const line1 = parts.slice(0, 2).join(', ');
  const line2 = parts.slice(2).join(', ');
  const lines = [line1 && `${line1},`, line2 && `${line2}.`].filter(Boolean) as string[];
  const copyText = [venue.name && `${venue.name},`, ...lines].filter(Boolean).join('\n');
  return { lines, copyText };
}
