# Wedding Invitation Website

A premium, interactive Indian wedding invitation built with **React + TypeScript + Vite**.

> **Status: Phase 1 (scaffold only).** The architecture, dependencies, data model, global
> styles and section placeholders are in place. No real sections are built yet.

## Getting started

```bash
npm install
npm run dev        # start dev server (http://localhost:5173)
npm run build      # type-check + production build
npm run preview    # preview the production build
npm run typecheck  # type-check only
```

## Project structure

```
src/
├── data/weddingData.ts      # ★ single source of truth for ALL wedding content
├── types/wedding.ts         # TypeScript types for the data model
├── styles/
│   ├── variables.css        # design tokens (colours, fonts, spacing)
│   └── globals.css          # reset, typography, layout helpers
├── components/
│   ├── common/              # reusable UI (emblem, dividers, corners, countdown)
│   └── layout/              # header/nav/footer (later phases)
├── sections/                # page sections (index.ts lists the planned ones)
├── hooks/                   # custom hooks (later phases)
├── assets/
│   ├── images/              # supplied photos go here
│   └── audio/               # supplied music goes here
├── App.tsx
└── main.tsx
```

Import alias: `@/` maps to `src/`.

## Editing wedding details

All content lives in `src/data/weddingData.ts`. Any field left as `null` is simply hidden
on the page. Never put guessed names, dates, map links, photos or music there.
Use only real, supplied details.

## Dependencies

| Package | Purpose |
|---|---|
| react, react-dom | UI |
| framer-motion | animations (used from Phase 2 on) |
| vite, @vitejs/plugin-react | dev server and build |
| typescript, @types/* | type safety |

Fonts (Google Fonts): Great Vibes (script), Marcellus (headings), Cormorant Garamond (body).

## Roadmap

- **Phase 1**: scaffold ✅
- **Phase 2**: intro experience ✅
  - `components/layout/LoadingScreen`: Ganesh emblem loader (waits for fonts, min 1.8s)
  - `components/invitation/InvitationBook`: wine-velvet 3D book, tap / click / Enter to open or close,
    open spread re-centred and scaled to fit any screen (`BookCover`, `BookPage`, `TapHint`)
  - `components/common/GaneshEmblem`, `GoldCorner`: reusable gold SVG ornaments
  - `components/effects/FloatingPetals`: drifting petals (halved on mobile, off for reduced motion)
  - `sections/IntroScene`: ivory and blush backdrop that combines the above
  - `hooks/usePageReady`, `hooks/useViewport`
- **Phase 3**: couple introduction ✅
  - `sections/CoupleIntro`: Ganesh emblem, family names, invitation message, groom and bride names
    typed in sequence, parents' lines (shown only once supplied), scroll indicator
  - New reusable components: `GoldFrame`, `OrnamentDivider`, `TypewriterText`, `ScrollIndicator`
- **Phase 4**: Save the Date ✅
  - `sections/SaveTheDate`: "Pull to Reveal" golden scroll, revealed date card, live countdown, Add to calendar (.ics)
  - `components/scroll/`: `GoldenScroll` (drag / touch / tap / keyboard), `ScrollRod`, `Tassel`, `HandHint`
  - `components/common/`: `RoseCorner`, `Countdown`, `AddToCalendarButton`; `components/effects/CelebrationBurst`
  - `hooks/useCountdown`, `utils/ics` (RFC 5545, Asia/Kolkata), `utils/dates`
  - Wedding schedule lives in `weddingData.ceremony`
- **Phase 5**: Grand Reception ✅ (single event only)
  - `sections/Reception/`: `ReceptionSection`, `ReceptionHero`, `ReceptionStage` (+ `StageArt` SVG),
    `ReceptionDetails`, `ReceptionLocation`, `ReceptionCalendar`, `receptionContent`
  - `utils/maps.ts`: verified map link, or a Google Maps search fallback (no guessed coordinates)
  - `utils/ics.ts`: `endsAt` is optional; start-only events omit DTEND (RFC 5545)
  - Reception details live in `weddingData.reception` (venue shared with the ceremony)
- Phase 6 and later: Events, Venue, Gallery, Music toggle, RSVP, Contact
  (each built only with supplied content)
