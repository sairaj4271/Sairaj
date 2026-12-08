import type { Venue, WeddingData } from '@/types/wedding';

/**
 * Confirmed Google Maps destination for R.R. Gardens, exactly as supplied by the couple.
 * Every map link on the site (location card, pin, Get Directions, reception button) uses this.
 */
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/FBjqsmUq3o4Fvts86';

/** R.R. Gardens hosts both the reception and the wedding; defined once, shared below. */
const rrGardens: Venue = {
  name: 'R.R. Gardens',
  address: 'Kanipakam Road, Santhapet, Chittoor, Andhra Pradesh, India',
  mapUrl: GOOGLE_MAPS_URL,
};

/**
 * ─────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for all wedding content.
 *  Edit ONLY this file to change names, dates, venues and media.
 *
 *  Values left as `null` / empty have NOT been supplied yet.
 *  Do NOT fill them with guessed values; use the real details only.
 *  Sections simply hide any value that is still missing.
 * ─────────────────────────────────────────────────────────────
 */
export const weddingData: WeddingData = {
  couple: {
    groom: {
      name: 'K. Hemanth',
      nickname: null,
      // TODO: groom's parents, exactly as they should be printed,
      // e.g. "Son of Shri ... & Smt. ..."  (hidden while null)
      parentsLine: null,
      photo: null,
    },
    bride: {
      name: 'K. Reddy Prasanna',
      nickname: 'Chathura',
      // TODO: bride's parents, exactly as they should be printed,
      // e.g. "Daughter of Shri ... & Smt. ..."  (hidden while null)
      parentsLine: null,
      photo: null,
    },
    familyNames: 'Kandala & Katari',
    monogram: null,
    hashtag: null,
  },

  weddingDate: null,

  ceremony: {
    date: '2027-02-12', // Friday
    timeZone: 'Asia/Kolkata',
    startsAt: '2027-02-12T03:00:00+05:30',
    endsAt: '2027-02-12T04:30:00+05:30',
    muhurthamLabel: '3:00 AM – 4:30 AM',
    lagnam: 'Subha Dhanassu Lagnam',
    venue: rrGardens,
    calendarTitle: 'Wedding of Hemanth & Prasanna',
  },

  reception: {
    title: 'Grand Reception',
    date: '2027-02-11', // Thursday
    timeZone: 'Asia/Kolkata',
    startsAt: '2027-02-11T18:00:00+05:30',
    timeLabel: '6:00 PM onwards', // no end time supplied
    venue: rrGardens,
    calendarTitle: 'Grand Reception – Hemanth & Prasanna',
  },

  ourStory: {
    eyebrow: 'Our Story',
    title: 'Two Hearts, One Beautiful Journey',
    intro: 'Every beautiful story has a beginning. Here are a few moments from ours.',
    // Four photo slots. To replace a photo: run
    //   python -I scripts/prepare-story-photos.py <new-photo> src/assets/images/story our-story-N
    // (see src/assets/images/story/README.md). Captions can be edited freely here.
    photos: [
      { id: 'photo-1', file: 'our-story-1', caption: 'The Beginning of Forever', alt: 'Hemanth and Prasanna together in wedding attire' },
      { id: 'photo-2', file: 'our-story-2', caption: 'Beautiful Moments', alt: 'Hemanth and Prasanna sitting together on the steps' },
      { id: 'photo-3', file: 'our-story-3', caption: 'Together Is Our Favourite Place', alt: 'Hemanth and Prasanna smiling at each other' },
      { id: 'photo-4', file: 'our-story-4', caption: 'Our Journey of Love', alt: 'Hemanth and Prasanna standing side by side on a floral stage' },
    ],
  },

  /**
   * Family blessings, transcribed from the printed invitations ("Kandala & Katari Vari
   * Wedding.pdf": Katari Vari card = groom's family, Kandala Vari card = bride's family).
   * Spellings follow the English pages. Edit names here only.
   * Displayed: side, family name, member, parents ("Beloved Son/Daughter of"),
   * togetherWith ("With Love and Blessings"), native place, message, compliments.
   * `grandparents` is kept for reference but is NOT shown by design.
   */
  families: {
    eyebrow: 'Family Blessings',
    title: 'With the Blessings of Our Families',
    message:
      'With the love of our parents, the blessings of our elders, and the warmth of our families, we joyfully invite you to be part of our beautiful beginning. Your presence will make our special day even more meaningful.',
    groom: {
      side: "Groom's Family",
      familyName: 'Katari',
      member: 'K. Hemanth',
      parents: { label: 'Beloved Son of', names: ['Smt. K. Aruna & Sri K. Mohan Naidu'] },
      grandparents: {
        label: 'Grandson of',
        names: ['Late Smt. K. Adilakshmamma & Late Sri K. Desu Naidu'],
      },
      // Printed as co-hosts on the Katari Vari card; relationship not stated.
      togetherWith: { label: 'With Love and Blessings', names: ['Smt. K. Jayamma & Sri K. Kumaraswamy Naidu'] },
      native: 'Garampalli, Vedurukuppam Mandal, Chittoor Dist.',
    },
    bride: {
      side: "Bride's Family",
      familyName: 'Kandala',
      member: 'K. Reddy Prasanna (Chathura)',
      parents: { label: 'Beloved Daughter of', names: ['Smt. K. Lakshmi & Sri K. Bhaskar Naidu'] },
      grandparents: {
        label: 'Granddaughter of',
        names: [
          'Smt. K. Anasuyamma & Late Sri K. Chinnaiah Naidu',
          'Smt. N. Santhamma & Late Sri N. Neelakantam Naidu',
        ],
      },
      // Printed as co-hosts on the Kandala Vari card; relationship not stated.
      // (Kept separate from Smt. K. Jayamma above until confirmed.)
      togetherWith: { label: 'With Love and Blessings', names: ['Smt. K. Jayasree & Sri K. Umapathi Naidu'] },
      native: 'Errandlapalli, Bangarupalyam Mandal, Chittoor Dist.',
    },
    compliments: {
      label: 'With Best Compliments From',
      names: ['Smt. Kakarla Chinnamma & Sri Kakarla Sathyamoorthy Naidu, Advocate', 'Friends & Relatives'],
    },
  },

  // Closing section (approved wording). Names come from `couple`; dates are shown only in
  // Save the Date, the Grand Reception and Location.
  closing: {
    title: 'With Love & Blessings',
    tagline: 'Two hearts, one beautiful beginning.',
    message: 'Your presence makes our celebration complete.',
  },

  // DRAFT wording; please review / replace with your preferred text.
  invitationMessage:
    'With the divine blessings of Lord Ganesha and the love of our elders, we joyfully invite you and your family to grace the wedding of',

  /** Add one entry per ceremony once details are provided. */
  events: [],

  contacts: [],

  media: {
    heroImage: null, // set once a photo is supplied (src/assets/images)
    gallery: [],
    // Playlist, played once in this order (files served unmodified from public/audio/).
    // Starts when the guest opens the invitation book.
    backgroundMusic: ['audio/Meghaallo_from_2m50_to_end.mp3', 'audio/Jaya_Mangalam_from_49_seconds_to_end.mp3'],
  },

  // "A Note for the Couple" (guest wishes form). Backend setup: supabase/README.md
  rsvp: {
    eyebrow: 'Guest Wishes',
    heading: 'A Note for the Couple',
    description:
      'Your presence and blessings mean the world to us. Please share your details and a little message for us.',
    messageLabel: 'Leave a Little Love for Us',
    messagePlaceholder: 'Write your wishes and blessings for the couple...',
    submitLabel: 'Send Your Wishes',
    // Please review: describe exactly how the families will use these details.
    privacyNote:
      'Your name, mobile number and message are stored securely and seen only by the couple and their families. They are used only to thank you and to keep in touch about the wedding celebrations, and are never shared or shown publicly.',
    coupleShortNames: 'Hemanth & Prasanna',
  },
};

export default weddingData;
