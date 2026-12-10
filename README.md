# OJinx — Topic Card Generator

A free, mobile-first companion web app for **JinxO**, the competitive word-association party game by **Tabletoys Games**. OJinx draws random topic cards on screen so you can play JinxO without the physical card deck — in English or Indonesian, with question contexts for Indonesia, English General, Singapore, Malaysia, and Germany. Every card has an easy yellow front and a harder pink back: swipe up to reveal it.

![OJinx banner — The Word-Association Party Game](public/d3de31b5-203b-4493-ae93-b6b316974afb.webp)

*Sorry for the quite slop banner lol.*

**Live demo:** https://ojinx.vercel.app/

[![Live demo](https://img.shields.io/badge/demo-ojinx.vercel.app-B5004A?style=for-the-badge)](https://ojinx.vercel.app/)
[![PWA](https://img.shields.io/badge/PWA-installable%20%2B%20offline-00A3B5?style=for-the-badge)](#pwa-install-and-offline)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Packs](https://img.shields.io/badge/packs-12%20JSON-F5B800?style=for-the-badge)](#question-packs-json)
[![Languages](https://img.shields.io/badge/languages-EN%20%7C%20ID-4A1228?style=for-the-badge)](#localization)
[![Validate packs](https://img.shields.io/badge/CI-validate%20packs-2F855A?style=for-the-badge)](#pack-validation-and-ci)

---

## At a glance

| | |
| --- | --- |
| **Play** | Installable mobile-first PWA with swipe, flip, shake, haptics, and optional sound |
| **Content** | 2,244 prompts · 12 JSON packs · 5 contexts · 2 niches · EN/ID |
| **Maker** | `/maker/` validator, JSON/CSV/Excel import, bulk paste, duplicate checks, stats, test-in-app |
| **Quality** | JSON Schema, `npm run validate:packs`, GitHub Actions, sitemap + SEO pages |
| **Data** | Plain JSON, lazy-loaded at runtime, no SQL or database |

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
- **Installable PWA** with offline app shell, home-screen icons, and an in-app install prompt/instructions.
- **Haptics + optional sound effects** for new cards, flips, and shake.
- **No database:** question packs are plain JSON, lazy-loaded at runtime.
- **Question maker at `/maker/`** to validate and build new packs, then commit them.
- **Maker extras:** CSV/Excel import, bulk paste, duplicate detection against all existing packs, pack stats, and “Try in app.”
- **Local draft packs** let contributors test a pack in the app before committing.
- **JSON Schema + `npm run validate:packs` + GitHub Actions** so broken packs cannot merge.
- **SEO landing pages** per language/context/niche, plus `sitemap.xml` and `robots.txt`.

---

## Stack

| Layer | Technology |
| --- | --- |
| Build tool | [Vite 5](https://vitejs.dev/) |
| Language | Vanilla JavaScript (ES modules) |
| Markup | HTML5 |
| Styling | Plain CSS (custom properties, 3D transforms, responsive, reduced-motion support) |
| Interaction | Pointer events (swipe), DeviceMotion (shake), Web Animations via CSS |
| Feedback | `navigator.vibrate()` + Web Audio API (no audio files) |
| Question data | Plain JSON in `src/data`, lazy-loaded via a generated pack index |
| Validation | JSON Schema (Draft 2020-12) + Ajv + GitHub Actions |
| PWA | Web App Manifest + service worker (offline shell) |
| Maker | Vanilla JS + SheetJS (`xlsx`) loaded only when importing Excel |
| Persistence | `localStorage` for selections, feedback prefs, and local draft packs |
| Hosting | [Vercel](https://vercel.com/) |
| Runtime dependencies | `xlsx` (maker-only dynamic chunk); no app framework |

No app framework. The main bundle is small; question packs and the Excel parser are split into lazy chunks.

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

The repo includes `vercel.json`, so importing the project into Vercel is enough. Vercel runs `npm run build` and serves `dist/`. `cleanUrls` and a `/maker` → `/maker/` redirect are configured.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start Vite (regenerates the pack index first) |
| `npm run build` | Production build, including SEO pages, sitemap, and robots |
| `npm run preview` | Preview the production build (PWA/service worker active) |
| `npm run packs:index` | Regenerate `src/generated/pack-index.json` |
| `npm run validate:packs` | Validate every pack against the JSON Schema + quality checks |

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

### PWA install and offline

OJinx is installable on Android and iOS:

- **Android/Chromium:** open Settings and tap **Install OJinx** when the in-app install prompt is available.
- **iOS/iPadOS:** tap the Share button in Safari, then **Add to Home Screen** (instructions are shown in Settings).
- The app ships a Web App Manifest, maskable app icons, and a service worker. The app shell is pre-cached; visited pack chunks are cached at runtime, so the last-used content works offline.
- The service worker is registered only in production builds; use `npm run preview` or the deployed site to test it.

### Haptics & sound

Settings includes **Haptics** and **Sound effects** toggles:

- Haptics use `navigator.vibrate()` on new cards, flips, previous cards, and shake. Unsupported devices show a note and the toggle is disabled.
- Sound effects are generated with the Web Audio API (no audio files). They are **off by default** and unlock on the first user gesture.
- Both preferences persist in `localStorage`.

### Pack validation and CI

- Schema: `schema/topic-pack.schema.json` (JSON Schema Draft 2020-12), also published at `/schema/topic-pack.schema.json` in production.
- Validate everything locally:

```bash
npm run packs:index      # regenerate src/generated/pack-index.json
npm run validate:packs   # schema + duplicates + index freshness + quality warnings
```

`npm run dev`, `npm run build`, and `npm run preview` regenerate the pack index automatically through npm `pre*` scripts. A GitHub Action (`.github/workflows/validate-packs.yml`) runs the index, validation, and build on every relevant push/PR, so a broken pack cannot merge.

### SEO pages

The production build generates:

- `/contexts/` — an index of every pack.
- `/contexts/<language>/<context>/<niche>/` — a static landing page per pack with sample cards and a deep link.
- `/sitemap.xml` and `/robots.txt`.

Deep links use `/?lang=en&context=singapore&niche=general`; the app applies the selection, cleans the query string, and remembers it in `localStorage`.

### Local draft packs

The maker can test a pack without committing:

1. In `/maker/`, click **Try in app**.
2. The pack is saved to `localStorage` and the app opens at `/?draft=1`.
3. A **Draft pack** chip appears under the card; use it to remove the draft.

Draft packs only load when `?draft=1` is present, so normal visits are unaffected.

---

## Project structure

```text
OJinx/
├── index.html                  # App shell
├── maker/
│   └── index.html              # /maker/ validator + builder
├── public/
│   ├── favicon.ico
│   ├── icon.svg
│   ├── manifest.webmanifest
│   ├── sw.js                   # offline app shell
│   └── icons/                  # PWA + Apple icons
├── schema/
│   └── topic-pack.schema.json  # JSON Schema Draft 2020-12
├── scripts/
│   ├── build-pack-index.mjs    # generates the lazy-load index
│   └── validate-packs.mjs      # schema + duplicate + quality checks
├── .github/workflows/
│   └── validate-packs.yml      # CI: index → validate → build
├── src/
│   ├── main.js                 # App logic, lazy packs, i18n, PWA
│   ├── style.css               # App styling
│   ├── maker.js                # Maker: JSON/CSV/Excel, stats, drafts
│   ├── maker.css               # Maker-only styling
│   ├── generated/
│   │   └── pack-index.json     # generated pack metadata (lazy loading)
│   └── data/
│       ├── contexts.json       # Context + niche labels
│       ├── en/                 # English packs
│       │   ├── english-general/general.json
│       │   ├── english-general/boardgames.json
│       │   ├── indonesia/general.json
│       │   ├── singapore/general.json
│       │   ├── malaysia/general.json
│       │   └── germany/general.json
│       └── id/                 # Indonesian packs (same structure)
├── vite.config.js              # Multi-page build + SEO/sitemap plugin
├── vercel.json
├── package.json
└── package-lock.json
```

Question packs are plain JSON, so adding content is just adding a file and committing it. No database is required.

---

## Question packs (JSON)

Every question comes from a plain JSON pack. There is no SQL, no database, and no backend: packs live in the repo, and a generated metadata index lets the app lazy-load only the pack you select.

### Lazy loading

`npm run packs:index` scans `src/data` and writes `src/generated/pack-index.json` (language, context, niche, file). At startup the app imports only that small index; the selected pack’s questions are imported on demand and cached in memory and by the service worker. `npm run dev`, `npm run build`, and `npm run preview` regenerate the index automatically via npm `pre*` scripts.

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
- To add a brand-new context, also add it to the `context` enum in `schema/topic-pack.schema.json` and the maker’s context list (which reads `contexts.json`).

### Question maker at `/maker/`

The maker is a static page — it never writes to the repo. It validates a pack, previews every card, and lets you download the final JSON so you can commit it.

1. Open **`/maker/`** (also linked from **Settings → Question maker & import guide**).
2. Download the template or copy the AI prompt.
3. Ask your AI to generate the pack JSON. The prompt already describes the format, context, niche, and quality rules.
4. Load the JSON, import **CSV/Excel**, or use **bulk paste**. The maker checks structure, empty sides, duplicates, long prompts, and duplicates against every existing pack. It shows a yellow/pink preview plus card/prompt/average-word stats.
5. Optional: click **Try in app** to test the pack live without committing. It stores a local draft and opens `/?draft=1`; a Draft chip appears in the app.
6. Download the pack, place it at `src/data/<language>/<context>/<niche>.json`, then run `npm run validate:packs` (the GitHub Action does this too).
7. Commit and deploy. The new pack appears in the Context/Niche selectors after the build.

CSV/Excel format: first row `easy,hard` (or `mudah,susah`), then one card per row. Bulk paste accepts `easy | hard` or easy + Tab + hard, one card per line.

---

## Panduan kontribusi untuk pemula

Panduan ini untuk kamu yang baru pertama kali memakai GitHub. Kamu **tidak harus bisa Git** untuk mengirim soal — ada dua cara: lewat GitHub web (paling mudah) atau lewat terminal.

> **Penting:** kamu tidak bisa push langsung ke `main` repo utama. Alur yang benar adalah **fork → buat pertanyaan → commit → push ke fork kamu → buka Pull Request (PR)**. Maintainer yang akan merge PR ke `main`.

### 1. Fork repo

1. Buat akun GitHub (gratis) di https://github.com/signup.
2. Buka repo utama: **https://github.com/legionsa/OJinx**.
3. Klik tombol **Fork** di kanan atas, lalu **Create fork**.
4. Sekarang kamu punya salinan sendiri di `https://github.com/<username>/OJinx`.

### 2. Cara termudah: GitHub web (tanpa terminal)

1. Buka fork kamu: `https://github.com/<username>/OJinx`.
2. Buat soal lewat maker: buka **https://ojinx.vercel.app/maker/**, lalu ikuti langkah di bagian [Question maker](#question-maker-at-maker). Download file JSON-nya.
3. Di fork kamu, buka folder `src/data/`. Pilih bahasa dan konteks yang sesuai, misalnya `src/data/en/singapore/`.
4. Klik **Add file → Create new file**.
5. Beri nama file sesuai niche, misalnya `general.json`. Path lengkapnya menjadi `src/data/en/singapore/general.json`.
6. Paste isi JSON, lalu klik **Commit changes**.
7. GitHub akan menawarkan **Compare & pull request**. Klik, pastikan arahnya:
   - **base repository:** `legionsa/OJinx`
   - **base branch:** `main`
   - **head repository:** `<username>/OJinx`
8. Isi judul dan deskripsi PR, lalu klik **Create pull request**. Tunggu CI hijau dan review maintainer.

Mau menambah soal ke pack yang sudah ada? Buka file JSON-nya di GitHub, klik ikon pensil, tambahkan objek kartu baru sebelum `]` terakhir, lalu commit.

### 3. Cara terminal (lokal)

```bash
# 1. Fork dulu lewat GitHub, lalu clone fork kamu
git clone https://github.com/<username>/OJinx.git
cd OJinx
npm install
npm run dev

# 2. Buat branch baru (jangan commit langsung ke main)
git checkout -b add-singapore-questions

# 3. Buat atau edit file pack
#    contoh: src/data/en/singapore/general.json

# 4. Validasi sebelum commit
npm run packs:index
npm run validate:packs

# 5. Commit dan push ke fork kamu
git add src/data/en/singapore/general.json
git commit -m "Add Singapore general question pack"
git push origin add-singapore-questions
```

Setelah push, buka halaman fork kamu di GitHub dan klik **Compare & pull request** untuk mengirim PR ke `legionsa/OJinx:main`.

### 4. Bikin pertanyaannya

1. Buka **https://ojinx.vercel.app/maker/**.
2. Pilih **Language**, **Context**, dan **Niche**.
3. Klik **Download template** atau **Copy AI prompt**.
4. Minta AI membuat JSON dengan format `cards` (setiap kartu punya `easy` dan `hard`).
5. Load JSON, import CSV/Excel, atau pakai bulk paste di maker.
6. Perbaiki error yang muncul. Warnings boleh, tetapi sebaiknya dirapikan.
7. Klik **Try in app** untuk mengetes sebelum commit.
8. Klik **Download pack**, lalu letakkan file di `src/data/<language>/<context>/<niche>.json`.

Target yang baik: **10–20 kartu per pack**, prompt pendek, mudah = depan kuning, susah = balik pink, aman untuk usia 10+, dan tidak ada duplikat.

### 5. Checklist sebelum commit / PR

- [ ] File ada di `src/data/<language>/<context>/<niche>.json`.
- [ ] Isi `language`, `context`, dan `niche` cocok dengan nama folder/file.
- [ ] Ada minimal 5 kartu (idealnya 10–20), masing-masing punya `easy` dan `hard`.
- [ ] Tidak ada prompt kosong atau duplikat.
- [ ] `npm run validate:packs` lolos (error harus 0; warning boleh).
- [ ] Sudah dicoba lewat **Try in app**.
- [ ] Tidak mengedit `src/generated/pack-index.json` secara manual.
- [ ] Tidak meng-commit `node_modules`, `dist`, atau `.DS_Store`.

### 6. PR dan CI

Judul PR yang jelas, misalnya:

```text
Add Singapore general question pack
```

Contoh deskripsi PR:

```text
Pack: en/singapore/general
Cards: 12
Questions: 24
Tested with: /maker/ + Try in app
```

CI akan menjalankan `.github/workflows/validate-packs.yml` (generate index → validate → build). Kalau semua hijau, PR siap direview. Kalau merah:

1. Buka tab **Actions** → workflow yang gagal.
2. Baca pesan error-nya.
3. Perbaiki JSON (atau jalankan `npm run packs:index` kalau index stale).
4. Commit dan push lagi; CI akan jalan otomatis.

### 7. Troubleshooting cepat

| Masalah | Solusi |
| --- | --- |
| `index is stale` | Jalankan `npm run packs:index`, lalu commit index-nya. |
| `duplicate pack` | Gunakan niche baru atau gabungkan soal ke file yang sudah ada. |
| `empty easy/hard prompt` | Lengkapi kedua sisi kartu di maker. |
| `language must be "en" or "id"` | Benahi metadata `language`. |
| `Permission denied` | Kamu push ke repo utama, bukan fork. Push ke `origin` fork kamu. |
| Warning `581 cards is very large` | Itu pack lama yang memang besar; bukan error. |

Terima kasih sudah ikut menambah soal untuk OJinx!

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
