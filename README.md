# OJinx — Topic Card Generator

A free, mobile-first companion web app for **JinxO**, the competitive word-association party game by **Tabletoys Games**. OJinx draws random topic cards on screen so you can play JinxO without the physical card deck — in English or Indonesian. Every card has an easy yellow front and a harder pink back: swipe up to reveal it.

**Live demo:** https://ojinx.vercel.app/

---

## What it does

- Draws a random card pair from a pool of 900+ prompts per language: one easy and one hard.
- Every card is two-sided: **yellow front = easy**, **pink back = harder**.
- Full English and Indonesian translations, switchable on the fly.
- No repeated questions until the current deck is exhausted.
- Mobile-first layout with the card centred on screen and a swipeable 3D flip.
- Settings live in a bottom sheet: language, tutorial, gestures, and shake-to-random.
- Interactive tutorial with an animated yellow/pink demo card that shows every gesture.
- Swipe left to review the previous card, swipe right for a new one, swipe up/down to flip between the two questions.
- Shake your phone for a random card (with an iOS motion-permission prompt).
- Keyboard support (`←` / `→` navigate, `↑` / `↓` flip, `Space` / `Enter` draw) and screen-reader announcements.

---

## Stack

| Layer | Technology |
| --- | --- |
| Build tool | [Vite 5](https://vitejs.dev/) |
| Language | Vanilla JavaScript (ES modules) |
| Markup | HTML5 |
| Styling | Plain CSS (custom properties, 3D transforms, responsive, reduced-motion support) |
| Interaction | Pointer events (swipe), DeviceMotion (shake), Web Animations via CSS |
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
2. Tap the gear to open the **settings bottom sheet** and pick **EN** or **ID**.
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

---

## Project structure

```text
OJinx/
├── index.html          # App shell and marketing copy
├── src/
│   ├── main.js         # UI logic, card drawing, i18n strings
│   ├── style.css       # Full styling
│   ├── topics-en.js    # English topics, split into easy/hard
│   └── topics-id.js    # Indonesian topics, split into easy/hard
├── vite.config.js
├── vercel.json
└── package.json
```

Topics live in plain arrays, so adding new prompts is just adding strings to the `easy` or `hard` array in both topic files.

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
