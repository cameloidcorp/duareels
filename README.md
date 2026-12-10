# Quranic Duas Library

A mobile-first “Dua Reels” devotional library in the original night-manuscript format: near-black canvas, muted-gold ornament, vertical infinite scrolling, equal-weight shuffled clips, saved items, search, and context/source overlays. The Quranic tabs now use the original treasury data with native Arabic verses.

## Content split

- **Quranic duas** — 157 Recommended Supplication entries from the treasury PDF, with full Arabic verse ranges, translation, speaker/concerns/context, seal, and recitation links where present.
- **Other verses** — 430 Quranic passages from the same treasury with Command & Teaching, Historical Report, or Condemned/Deficient seals, shown with native Arabic.
- **Hadith** — twelve starter clips with full Arabic text, original English translations, references, and grading notes; still pending the larger agreed canonical source pack.
- **Seerah & duas** — twelve starter clips pairing six Seerah moments with six non-Quranic prophetic supplications, with full Arabic originals, original English translations, grading notes, contexts, and rights notes.
- **Scholars & history** — twelve starter clips with quoted Arabic passages, original English translations, teaching notes, and rights notes; still pending the larger agreed scholar/history source pack.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production output is in `dist/`.

## Structure

- `src/pages/Home.tsx` — vertical reels feed, tab deck shuffling, saved items, search, recitation trigger, and context/source overlays.
- `src/data/library.ts` — starter content for hadith, Seerah & prophetic-dua, and scholar tabs, plus tab metadata.
- `public/data/duas.json`, `public/data/surahs.json` — original treasury data restored into the app.
- `public/icons/*` — original geometric icon set, rendered as bolder white artwork on a black background without an outer ring, with fully cache-busted `white-bold-noring` filenames and a generated favicon.
- `src/index.css` — night-manuscript theme, typography, accessibility states, reduced-motion handling.

## Content and rights policy

- Arabic Quran text is public domain; translation/context from the treasury PDF should be reviewed before public distribution.
- Classical Arabic hadith and scholarly passages are treated as public-domain source texts; English translations in the starter packs are original app copy.
- Long Seerah narrations may appear as clearly labeled focused excerpts so cards remain readable and traceable.
- Modern translations, commentaries, and site data must be licensed, API-compliant, or used only as short attributed excerpts.
- Hadith outside the Sahihayn must carry grading notes and must not be presented as fiqh rulings.

## Verification

- Production build succeeded.
- Browser check showed zero console errors and zero failed requests.
- Quranic tabs verified with 157 dua clips and 430 other Quranic clips.
- Hadith and Scholars & history tabs verified with 12 clips each, full original-text panels, and translation panels.
- Seerah & duas verified with 12 clips: six “Seerah moment” badges and six “Prophetic dua” badges, all with Arabic originals, original translations, grading notes, contexts, and rights notes.
- Search, search clearing, saved clips, and reshuffle verified on the new tab.
- Mobile tabs use a wrapped grid instead of horizontal scrolling.
- The feed loops indefinitely in the vertical direction; decorative ornaments are clipped so they cannot create horizontal overflow.
- Mobile scroll width equals the viewport at 360px, with `scrollLeft` staying at 0.
- The website can be installed as a desktop or mobile app; add it to your home screen for quick access.
