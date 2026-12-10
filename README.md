# OJinx — Topic Card Generator

A free companion web app for **JinxO**, the competitive word-association party game by **Tabletoys Games**. OJinx draws random topic cards on screen so you can play JinxO without the physical card deck — in English or Indonesian, with easy and hard difficulty levels.

**Live demo:** https://ojinx.vercel.app/

---

## What it does

- Draws a random topic card from a pool of 900+ prompts per language.
- Two difficulty levels: **Easy** (yellow) and **Hard** (pink), plus a mixed mode.
- Full English and Indonesian translations, switchable on the fly.
- No repeated cards until the current deck is exhausted.
- Keyboard support (`Space` / `Enter` to draw) and screen-reader announcements.

---

## Stack

| Layer | Technology |
| --- | --- |
| Build tool | [Vite 5](https://vitejs.dev/) |
| Language | Vanilla JavaScript (ES modules) |
| Markup | HTML5 |
| Styling | Plain CSS (custom properties, responsive, reduced-motion support) |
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

1. Open the app and pick a language (EN / ID).
2. Choose **Easy**, **Hard**, or **Mix**.
3. Press **New Topic Card** (or `Space` / `Enter`).
4. Read the category aloud and play the round using your JinxO boards.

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
