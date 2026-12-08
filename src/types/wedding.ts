/**
 * Type definitions for all wedding content.
 * `null` always means "not provided yet". Components must render a
 * placeholder instead of inventing a value.
 */

export interface Person {
  name: string | null;
  /** Optional pet name / alternate name shown in brackets (null = none) */
  nickname: string | null;
  /** e.g. "Son of ..." / "Daughter of ..." line, exactly as supplied */
  parentsLine: string | null;
  photo: string | null;
}

export interface Couple {
  bride: Person;
  groom: Person;
  /** The two families, e.g. "Kandala & Katari" */
  familyNames: string | null;
  /** Optional joint monogram, e.g. initials */
  monogram: string | null;
  hashtag: string | null;
}

export interface Venue {
  name: string | null;
  address: string | null;
  /** Google Maps share link. Only fill with a real, supplied link. */
  mapUrl: string | null;
}

export interface WeddingEvent {
  id: string;
  /** e.g. Haldi, Mehendi, Sangeet, Wedding, Reception */
  name: string | null;
  /** ISO date string, e.g. "2027-02-14" */
  date: string | null;
  /** Display time, e.g. "7:00 PM onwards" */
  time: string | null;
  venue: Venue;
  dressCode: string | null;
  description: string | null;
}

export interface Contact {
  name: string | null;
  relation: string | null;
  phone: string | null;
}

export interface Media {
  heroImage: string | null;
  gallery: string[];
  /** Background-music playlist, in play order; paths inside public/, e.g. "audio/song.mp3" */
  backgroundMusic: string[];
}

/** "A Note for the Couple": guest name, mobile number and an optional message. */
export interface Rsvp {
  eyebrow: string;
  heading: string;
  description: string;
  /** Label above the optional message box */
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  /** How guest details are used; shown under the form. */
  privacyNote: string;
  /** Used in the thank-you message, e.g. "Hemanth & Prasanna" */
  coupleShortNames: string;
}

/** The main wedding ceremony (muhurtham), used by Save the Date, countdown and calendar. */
export interface Ceremony {
  /** Calendar date in the ceremony's time zone, ISO "YYYY-MM-DD". */
  date: string;
  /** IANA time zone the times below are written in. */
  timeZone: string;
  /** Start / end as ISO with offset, written in `timeZone` local time. */
  startsAt: string;
  endsAt: string;
  /** Muhurtham time exactly as it should be printed. */
  muhurthamLabel: string;
  lagnam: string;
  venue: Venue;
  /** Title used for the "Add to calendar" event. */
  calendarTitle: string;
}

/** The reception: a single evening event with a start time only (no fixed end). */
export interface Reception {
  title: string;
  /** Calendar date in `timeZone`, ISO "YYYY-MM-DD". */
  date: string;
  timeZone: string;
  /** Start as ISO with offset, in `timeZone` local time. */
  startsAt: string;
  /** Time exactly as it should be printed, e.g. "6:00 PM onwards". */
  timeLabel: string;
  venue: Venue;
  calendarTitle: string;
}

/** One real couple photograph for Our Story. */
export interface StoryPhoto {
  id: string;
  /**
   * Base file name in src/assets/images/story/ (without size suffix), e.g. "our-story-1".
   * The site loads "<file>-<width>.webp" variants plus "<file>.json" ({ width, height }).
   */
  file: string;
  caption: string;
  alt: string;
}

export interface OurStory {
  eyebrow: string;
  title: string;
  intro: string;
  photos: StoryPhoto[];
}

/** A relationship line exactly as printed, e.g. "Son of" + "Smt. K. Aruna & Sri K. Mohan Naidu". */
export interface FamilyLine {
  label: string;
  names: string[];
}

/** One side's family as printed on that family's invitation card. */
export interface FamilySide {
  /** e.g. "Groom's Family" */
  side: string;
  /** Family name from the invitation, e.g. "Katari" */
  familyName: string;
  /** The bride or groom, as printed */
  member: string;
  parents: FamilyLine;
  /** Kept from the printed card for reference; not displayed on the site by design. */
  grandparents: FamilyLine | null;
  /** Shown under "With Love and Blessings" (co-hosts printed on the card). */
  togetherWith: FamilyLine | null;
  /** Native place printed under the family */
  native: string | null;
}

export interface FamilyBlessings {
  eyebrow: string;
  title: string;
  groom: FamilySide;
  bride: FamilySide;
  /** One shared, heartfelt invitation message shown beneath both families. */
  message: string;
  /** "With best compliments from" lines, as printed */
  compliments: FamilyLine | null;
}

/** Final closing section wording (names come from `couple`). */
export interface Closing {
  title: string;
  tagline: string;
  message: string;
}

export interface WeddingData {
  couple: Couple;
  /**
   * Optional short date printed on the book's first page (ISO). Kept empty so the
   * book page stays as approved; the full schedule lives in `ceremony`.
   */
  weddingDate: string | null;
  ceremony: Ceremony;
  reception: Reception;
  ourStory: OurStory;
  families: FamilyBlessings;
  closing: Closing;
  invitationMessage: string | null;
  events: WeddingEvent[];
  contacts: Contact[];
  media: Media;
  rsvp: Rsvp;
}
