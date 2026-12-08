/**
 * Planned sections. Each becomes its own component in a later phase
 * (e.g. src/sections/Hero/Hero.tsx). Order here = order on the page.
 */
export const plannedSections = [
  { id: 'venue', title: 'Venue', note: 'Address and map link (only if supplied).' },
  { id: 'gallery', title: 'Gallery', note: 'Photos (only if supplied).' },
  { id: 'rsvp', title: 'RSVP', note: 'RSVP link or form (only if supplied).' },
  { id: 'contact', title: 'Contact', note: 'Family contacts.' },
] as const;
