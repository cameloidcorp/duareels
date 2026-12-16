# Quranic Duas Library

A mobile-first “Dua Reels” devotional library in the original night-manuscript format: near-black canvas, muted-gold ornament, vertical infinite scrolling, equal-weight shuffled clips, saved items, search, previous/next clip navigation buttons, and context/source overlays. The app is text-only — it contains no audio playback or recitation features.

## Content split

The library is organized into six sections:

1. **Quranic Duas** — 157 Recommended Supplication entries from the treasury data, with full Arabic verse ranges, translation, speaker/concerns/context, and seal.
2. **Other Quranic Verses** — full-Quran coverage: 430 treasury passages (Command & Teaching, Historical Report, Condemned/Deficient seals) plus 5,339 per-ayah clips for every verse not already analyzed by the treasury, using verified Tanzil Arabic text and Pickthall’s public-domain translation. Together with the Duas tab, every ayah of the Quran appears exactly once.
3. **Prophetic Duas** — non-Quranic supplications of the Prophet ﷺ with full Arabic, original English translations, sources, grading notes, contexts, and rights notes.
4. **Seerah & History** — excerpts from the Seerah and from biographical and historical texts, with full Arabic originals, original English translations, grading notes, and context.
5. **Canonical Works** — excerpts, with accompanying explanation, from canonical works of hadith, creed, spirituality, governance, and scholarship, with full Arabic and original English translations.
6. **Religion & Myth** — excerpts, with accompanying explanation, from encyclopedias of religion, spirituality, and myth. Starter entries are original app copy; the comprehensive set will be generated from uploaded encyclopedias with per-clip source attribution.

Uploaded source files (PDFs and similar) are used only to generate clips for each section; they are not exposed inside the app as a downloadable source library.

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

- `src/pages/Home.tsx` — vertical reels feed with a 21-clip rendering window for indefinite scrolling over thousands of clips, tab deck shuffling, saved items, search, previous/next navigation, and context/source overlays.
- `src/data/library.ts` — tab metadata for the six sections plus the Prophetic Duas, Seerah & History, Canonical Works, and Religion & Myth clip content.
- `public/data/duas.json` — treasury data for the two Quranic sections (Arabic text only; no audio URLs).
- `public/data/quran-full.json` — 5,339 per-ayah clips completing full-Quran coverage (Tanzil verified Arabic, CC BY 3.0; Pickthall translation, public domain).
- `public/icons/*` — original geometric icon set, rendered as bolder white artwork on a black background without an outer ring, with fully cache-busted `white-bold-noring` filenames and a generated favicon.
- `src/index.css` — night-manuscript theme, typography, accessibility states, reduced-motion handling.

## Content and rights policy

- Arabic Quran text is public domain; full-Quran clips use the Tanzil project’s verified digital text (CC BY 3.0) with attribution on each clip.
- Full-Quran clips use Pickthall’s 1930 translation (public domain); treasury translation/context comes from the treasury PDF and should be reviewed before public distribution.
- Classical Arabic hadith and scholarly passages are treated as public-domain source texts; English translations and teaching notes are original app copy.
- Uploaded source files are used only to generate clips and are not redistributed inside the app.
- Long Seerah narrations may appear as clearly labeled focused excerpts so cards remain readable and traceable.
- Modern translations, commentaries, and site data must be licensed, API-compliant, or used only as short attributed excerpts.
- Hadith outside the Sahihayn must carry grading notes and must not be presented as fiqh rulings.

## Verification

- Production build succeeded.
- Browser check showed zero console errors and zero failed requests.
- Quranic Duas verified with 157 clips; Other Quranic Verses with 5,769 clips (430 treasury + 5,339 full-Quran), rendering through a fixed window so scroll performance stays constant.
- Prophetic Duas, Seerah & History, and Canonical Works verified with full original-text panels and translation panels.
- Search, search clearing, saved clips, and reshuffle verified.
- Mobile tabs use a wrapped grid instead of horizontal scrolling.
- The feed loops indefinitely in the vertical direction; decorative ornaments are clipped so they cannot create horizontal overflow.
- Mobile scroll width equals the viewport at 360px, with `scrollLeft` staying at 0.
- The website can be installed as a desktop or mobile app; add it to your home screen for quick access.
