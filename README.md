# OJinx — Topic Card Generator

A free, mobile-first companion web app for **JinxO**, the competitive word-association party game by **Tabletoys Games**. OJinx draws random topic cards on screen so you can play JinxO without the physical card deck — in English or Indonesian, with question contexts for Indonesia, English General, Singapore, Malaysia, and Germany. Every card has an easy yellow front and a harder pink back: swipe up to reveal it.

**Live demo:** https://ojinx.vercel.app/

---

## What it does

- 2,200+ prompts split into language, context, and niche packs.
- **Question contexts:** Indonesia (default), English General, Singapore, Malaysia, Germany.
- **Niches:** General and Board Games, with support for any new niche added as JSON.
- Every card is two-sided: **yellow front = easy**, **pink back = harder**.
- Full English and Indonesian translations across the app and the `/maker/` page, switchable on the fly.
- No repeated questions until the current deck is exhausted.
- Mobile-first layout with the card centred on screen and a swipeable 3D flip.
- Settings live in a bottom sheet: language, question context, niche, tutorial, gestures, and shake-to-random.
- Interactive tutorial with an animated yellow/pink demo card that shows every gesture.
- Swipe left to review the previous card, swipe right for a new one, swipe up/down to flip between the two questions.
- Shake your phone for a random card (with an iOS motion-permission prompt).
- Keyboard support (`←` / `→` navigate, `↑` / `↓` flip, `Space` / `Enter` draw) and screen-reader announcements.
- **No database:** question packs are plain JSON imported at build time.
- **Question maker at `/maker/`** to validate and build new packs, then commit them.

---

## Stack

| Layer | Technology |
| --- | --- |
| Build tool | [Vite 5](https://vitejs.dev/) |
| Language | Vanilla JavaScript (ES modules) |
| Markup | HTML5 |
| Styling | Plain CSS (custom properties, 3D transforms, responsive, reduced-motion support) |
| Interaction | Pointer events (swipe), DeviceMotion (shake), Web Animations via CSS |
| Question data | Plain JSON in `src/data`, bundled with Vite glob imports |
| Persistence | `localStorage` for language, context, niche, and shake preference |
| Hosting | [Vercel](https://vercel.com/) |
| Runtime dependencies | None |

No framework, no runtime libraries. The whole app is a few static files bundled by Vite.

---

## How to use

### Requirements

- [Node.js](https://nodejs.org/) 18 or newer
- npm

### Install and run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

### Production build

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

### Deploy

The repo includes `vercel.json`, so importing the project into Vercel is enough. Vercel runs `npm run build` and serves `dist/`.

### Playing

1. Open the app — the card sits in the middle of the screen showing an **easy yellow** question.
2. Tap the gear to open the **settings bottom sheet** and pick a language, a **question context**, and a **niche**.
3. Swipe **up** to flip the card and reveal the **harder pink** question.
4. Swipe **down** to go back to the yellow question.
5. Swipe **right** for a new card, **left** for the previous one.
6. Shake your phone for a random card (enable it once in settings).
7. Read the category aloud and play the round using your JinxO boards.

New to the app? Open **Settings → Play interactive tutorial**. It walks through each gesture with a yellow easy front and pink hard back: you can swipe the card yourself or use **Back / Next**.

### Gestures & settings

| Action | Result |
| --- | --- |
| Swipe **right** | New question |
| Swipe **left** | Previous question |
| Swipe **up** | Flip to the harder pink question |
| Swipe **down** | Back to the easy yellow question |
| **Shake** the phone | Random question |
| `←` / `→` keys | Previous / new question |
| `↑` / `↓` keys | Flip / unflip |
| `Space` / `Enter` | New question |

Swiping up or down flips the same card between its two questions — the pair stays the same until you swipe left/right or shake. The settings sheet also shows this gesture list in the selected language.

### Interactive tutorial

The tutorial is launched from the settings bottom sheet and uses the same visual language as the game: a yellow easy front and a pink hard back, with teal/blue stripes, a skewed topic strip, and the matching badge. Each step auto-plays the relevant animation (slide left/right, flip up/down, or shake), and the card is live: swiping the demo in the shown direction advances to the next step. Tapping the demo replays its animation. Progress dots and **Back / Next** buttons provide a non-gesture fallback, and the last step closes the tutorial.

On iOS, shake requires permission: open settings and tap **Enable shake for random topics**. On Android the setting can be turned on directly (the page must be served over HTTPS, or `localhost` during development).

### Localization

The app and the `/maker/` page are fully localized in **English** and **Indonesian**. The app language persists in `localStorage`; the maker follows it by default and has its own EN / ID toggle. Page titles, meta descriptions, skip links, ARIA labels, settings, tutorial copy, validation messages, and the AI prompt all switch with the language. Context and niche labels come from `src/data/contexts.json`.

---

## Project structure

```text
OJinx/
├── index.html            # App shell and marketing copy
├── maker/
│   └── index.html        # /maker/ question pack validator + builder
├── src/
│   ├── main.js           # UI logic, card drawing, pack selection, i18n
│   ├── style.css         # App styling
│   ├── maker.js          # Maker logic (validation, preview, export)
│   ├── maker.css         # Maker-only styling
│   └── data/
│       ├── contexts.json # Context + niche labels
│       ├── en/           # English packs
│       │   ├── english-general/general.json
│       │   ├── english-general/boardgames.json
│       │   ├── indonesia/general.json
│       │   ├── singapore/general.json
│       │   ├── malaysia/general.json
│       │   └── germany/general.json
│       └── id/           # Indonesian packs (same structure)
├── vite.config.js
├── vercel.json
└── package.json
```

Question packs are plain JSON, so adding content is just adding a file and committing it. No database is required.

---

## Question packs (JSON)

Every question comes from a plain JSON pack. There is no SQL, no database, and no backend: packs live in the repo and are bundled by Vite at build time with `import.meta.glob`.

### Dimensions

| Dimension | Values |
| --- | --- |
| **Language** | `en` (English), `id` (Bahasa Indonesia) |
| **Context** | `indonesia`, `english-general`, `singapore`, `malaysia`, `germany` |
| **Niche** | `general`, `boardgames`, and any new slug you add |

The app defaults to **`id` / `indonesia` / `general`**. Selections are remembered in `localStorage`.

### Folder layout

```text
src/data/
├── contexts.json
├── en/
│   ├── english-general/general.json
│   ├── english-general/boardgames.json
│   ├── indonesia/general.json
│   ├── singapore/general.json
│   ├── malaysia/general.json
│   └── germany/general.json
└── id/
    ├── indonesia/general.json
    ├── indonesia/boardgames.json
    ├── english-general/general.json
    ├── singapore/general.json
    ├── malaysia/general.json
    └── germany/general.json
```

The path is always `src/data/<language>/<context>/<niche>.json`. The file name should match the niche slug.

### Pack format

```json
{
  "language": "en",
  "context": "singapore",
  "niche": "general",
  "cards": [
    {
      "easy": "Singapore hawker dishes everyone orders",
      "hard": "Singapore dishes visitors always mispronounce"
    }
  ]
}
```

- `cards` is an array of easy/hard pairs. The easy prompt is the yellow front; the hard prompt is the pink back.
- Aim for 10–20 cards per pack.
- The loader also accepts the older format with separate `"easy"` and `"hard"` string arrays.
- To add a niche, create a file with a new slug (for example `src/data/id/indonesia/pop-culture.json`) and set `"niche": "pop-culture"`. It appears in the Niche selector automatically.
- Context and niche display labels live in `src/data/contexts.json`.

### Question maker at `/maker/`

The maker is a static page — it never writes to the repo. It validates a pack, previews every card, and lets you download the final JSON so you can commit it.

1. Open **`/maker/`** (also linked from **Settings → Question maker & import guide**).
2. Download the template or copy the AI prompt.
3. Ask your AI to generate the pack JSON. The prompt already describes the format, context, niche, and quality rules.
4. Load the JSON into the maker. It checks the structure, empty sides, duplicates, long prompts, and shows a yellow/pink preview.
5. Download the pack, then place it at `src/data/<language>/<context>/<niche>.json`.
6. Commit and deploy. The new context/niche content is available immediately after the build.

---

## About JinxO

**JinxO: Time to Sync or Sink** is a competitive word-association party game. Players secretly write answers to a topic and score when their answers match the group — but matching *exactly one* other player triggers a **JinxO** and a bigger bonus. Answers that match nobody score nothing.

- **Players:** 4–7
- **Ages:** 10+
- **Play time:** 30–45 minutes
- **Components:** 7 JinxO boards, 7 board markers, 200 topic cards, 1 rulebook
- **Designer:** Martin Ang
- **Publisher:** Tabletoys Games (Surabaya, Indonesia)
- **Illustration:** UNTAI Studio

OJinx is a digital companion for drawing extra topic cards; the physical game is the full experience.

### Buy JinxO

- **Official store (Tabletoys):** https://tabletoys.id/store/detail/1004
- **Find a local retailer:** https://games.tabletoys.id/retailers
- **Official game page:** https://games.tabletoys.id/products/jinxo

---

## Credits

- **Game design:** Martin Ang
- **Publisher:** Tabletoys Games
- **Illustration:** UNTAI Studio Surabaya
- **Web app:** OJinx companion generator

JinxO and OJinx-related artwork and branding belong to their respective owners. See the official Tabletoys pages above for the physical game.
