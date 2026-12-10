import './style.css';
import './maker.css';
import contexts from './data/contexts.json';

const $ = (id) => document.getElementById(id);

const LANGUAGES = [
  { id: 'en', label: { en: 'English', id: 'Inggris' } },
  { id: 'id', label: { en: 'Bahasa Indonesia', id: 'Bahasa Indonesia' } },
];

const SAMPLE_CARDS = {
  en: [
    { easy: 'A food everyone loves', hard: 'A food people pretend to like' },
    { easy: 'Something you always lose', hard: 'A habit that annoys everyone' },
    { easy: 'A place that is always crowded', hard: 'A place locals avoid' },
  ],
  id: [
    { easy: 'Makanan yang semua orang suka', hard: 'Makanan yang orang pura-pura suka' },
    { easy: 'Barang yang sering hilang', hard: 'Kebiasaan yang bikin orang kesal' },
    { easy: 'Tempat yang selalu ramai', hard: 'Tempat yang dihindari warga lokal' },
  ],
};

/* Existing packs, for duplicate detection and inventory stats. */
const rawPacks = import.meta.glob('./data/**/*.json', { eager: true, import: 'default' });
const EXISTING_PACK_KEYS = new Set();
const EXISTING_EASY = new Map();
const EXISTING_HARD = new Map();
const EXISTING_STATS = { packs: 0, prompts: 0 };

for (const [packPath, raw] of Object.entries(rawPacks)) {
  if (packPath.endsWith('/contexts.json')) continue;
  if (!raw || !raw.language || !raw.context || !raw.niche) continue;

  const key = `${raw.language}/${raw.context}/${raw.niche}`;
  EXISTING_PACK_KEYS.add(key);

  const easy = Array.isArray(raw.cards)
    ? raw.cards.map((card) => card && card.easy)
    : raw.easy;
  const hard = Array.isArray(raw.cards)
    ? raw.cards.map((card) => card && card.hard)
    : raw.hard;

  EXISTING_STATS.packs++;
  EXISTING_STATS.prompts += (Array.isArray(easy) ? easy.length : 0)
    + (Array.isArray(hard) ? hard.length : 0);

  (Array.isArray(easy) ? easy : []).forEach((prompt) => {
    if (typeof prompt !== 'string' || !prompt.trim()) return;
    const lower = prompt.trim().toLowerCase();
    if (!EXISTING_EASY.has(lower)) EXISTING_EASY.set(lower, key);
  });
  (Array.isArray(hard) ? hard : []).forEach((prompt) => {
    if (typeof prompt !== 'string' || !prompt.trim()) return;
    const lower = prompt.trim().toLowerCase();
    if (!EXISTING_HARD.has(lower)) EXISTING_HARD.set(lower, key);
  });
}

const I18N = {
  en: {
    pageTitle: 'OJinx – Question Pack Maker',
    metaDescription: 'OJinx Question Pack Maker – build and validate plain JSON question packs for OJinx.',
    skipLink: 'Skip to maker',
    back: '← Back to OJinx',
    tagline: 'Question Pack Maker · plain JSON, no database',
    guideTitle: 'Add questions to OJinx',
    steps: [
      '<strong>Download the template</strong> or copy the AI prompt.',
      '<strong>Generate cards with AI</strong> — each card is one easy + one hard prompt.',
      '<strong>Load JSON, CSV, or Excel here</strong> to validate and preview every card.',
      '<strong>Place the file</strong> at <code>src/data/&lt;language&gt;/&lt;context&gt;/&lt;niche&gt;.json</code>.',
      '<strong>Validate and commit</strong>: run <code>npm run validate:packs</code>, then commit and deploy.',
    ],
    note: 'Language, context, and niche are plain text. Packs are bundled at build time with Vite, so there is no SQL or database to run.',
    inventory: (packs, prompts) => `${packs} existing packs · ${prompts} prompts loaded in the app.`,
    templateBtn: 'Download template',
    copyPromptBtn: 'Copy AI prompt',
    promptSummary: 'Show the AI prompt',
    loadLabel: 'Load JSON',
    spreadsheetLabel: 'Import CSV/Excel',
    dropHint: 'drop .json here, or load a CSV/Excel sheet',
    downloadBtn: 'Download pack',
    tryInAppBtn: 'Try in app',
    detailsTitle: 'Pack details',
    detailsHint: 'Plain JSON metadata',
    languageLabel: 'Language',
    contextLabel: 'Context',
    nicheLabel: 'Niche',
    cardsLabel: 'Cards',
    addCard: '+ Add card',
    removeCard: (n) => `Remove card ${n}`,
    bulkSummary: 'Bulk paste',
    bulkHint: 'Paste one card per line as <code>easy | hard</code> (or easy + Tab + hard).',
    bulkPlaceholder: 'Best pizza toppings | Pizza toppings nobody should order',
    bulkAdd: 'Add rows',
    easyLabel: 'Easy (yellow)',
    hardLabel: 'Hard (pink)',
    easyPlaceholder: 'e.g. Best pizza toppings',
    hardPlaceholder: 'e.g. Pizza toppings nobody should order',
    previewTitle: 'Preview',
    previewHint: 'Yellow = easy front · Pink = hard back',
    previewEmpty: 'Cards will appear here once you add them.',
    stats: (cards, prompts, average) => `Cards: ${cards} · Prompts: ${prompts} · Avg ${average} words`,
    formatTitle: 'JSON format',
    formatNote: 'Older packs may use separate <code>"easy"</code> and <code>"hard"</code> string arrays. New packs should use <code>"cards"</code>. Both formats are accepted by the validator and by the app.',
    footerText: 'OJinx Maker · Plain JSON packs · ',
    footerLink: 'Back to the game',
    langLabel: 'Maker language',
    copied: 'Copied!',
    pathPrefix: 'Save to:',
    statusValid: (count) => `Valid pack: ${count} cards · ${count * 2} questions. Ready to download.`,
    statusWarnings: (count, first) => `Valid with ${count} warning${count === 1 ? '' : 's'}: ${first}`,
    statusLoaded: (name) => `Loaded ${name}. `,
    statusLoadError: (message) => `Could not load JSON: ${message}`,
    draftOpened: 'Draft saved. Opening OJinx in a new tab…',
    spreadsheetLoaded: (name, count) => `Imported ${count} cards from ${name}. `,
    spreadsheetEmpty: 'No cards found in the spreadsheet.',
    spreadsheetFailed: (message) => `Could not import spreadsheet: ${message}`,
    errors: {
      packExists: (key) => `A pack for ${key} already exists; committing will duplicate or replace it.`,
      existsEasy: (n, key) => `Card ${n}: easy prompt already exists in ${key}.`,
      existsHard: (n, key) => `Card ${n}: hard prompt already exists in ${key}.`,
      language: 'Language must be "en" or "id".',
      context: 'Choose a supported context.',
      niche: 'Niche must be lowercase letters, numbers, and hyphens (e.g. general, boardgames).',
      noCards: 'Add at least one card.',
      easyMissing: (n) => `Card ${n}: add an easy prompt.`,
      hardMissing: (n) => `Card ${n}: add a hard prompt.`,
      duplicateEasy: (n) => `Card ${n}: duplicate easy prompt.`,
      duplicateHard: (n) => `Card ${n}: duplicate hard prompt.`,
      longEasy: (n) => `Card ${n}: easy prompt is quite long.`,
      longHard: (n) => `Card ${n}: hard prompt is quite long.`,
      fewCards: 'Add at least 5 cards for a useful pack.',
      rootObject: 'JSON root must be an object.',
      noArrays: 'Pack needs a "cards" array or "easy"/"hard" arrays.',
      noCardsFound: 'No cards found in this file.',
    },
    prompt: (pack, languageName, contextName) => `You are writing topic cards for OJinx, a party game where players secretly write 3 answers and score points for matching the group.

Return ONLY valid JSON (no markdown fences, no commentary) in exactly this shape:
{
  "language": "${pack.language}",
  "context": "${pack.context}",
  "niche": "${pack.niche}",
  "cards": [
    { "easy": "an easy, broad prompt", "hard": "a harder, more niche prompt" }
  ]
}

Write 15 cards in ${languageName} for the "${contextName}" context and the "${pack.niche}" niche.

Rules:
- Each card needs one easy prompt (yellow front) and one related harder prompt (pink back).
- Keep prompts short: ideally under 12 words.
- Be playful, specific, and safe for ages 10+.
- No duplicates, no numbering, no answers, no explanations.
- Output JSON only.`,
  },
  id: {
    pageTitle: 'OJinx – Pembuat Paket Soal',
    metaDescription: 'Pembuat Paket Soal OJinx – buat dan validasi paket soal JSON untuk OJinx.',
    skipLink: 'Lompat ke pembuat soal',
    back: '← Kembali ke OJinx',
    tagline: 'Pembuat Paket Soal · JSON murni, tanpa database',
    guideTitle: 'Menambahkan soal ke OJinx',
    steps: [
      '<strong>Unduh template</strong> atau salin prompt AI.',
      '<strong>Buat kartu dengan AI</strong> — setiap kartu berisi satu soal mudah + satu soal susah.',
      '<strong>Muat JSON, CSV, atau Excel di sini</strong> untuk memvalidasi dan melihat pratinjau setiap kartu.',
      '<strong>Letakkan file</strong> di <code>src/data/&lt;bahasa&gt;/&lt;konteks&gt;/&lt;niche&gt;.json</code>.',
      '<strong>Validasi dan commit</strong>: jalankan <code>npm run validate:packs</code>, lalu commit dan deploy.',
    ],
    note: 'Bahasa, konteks, dan niche adalah teks biasa. Paket digabungkan saat build dengan Vite, jadi tidak perlu SQL atau database.',
    inventory: (packs, prompts) => `${packs} paket tersedia · ${prompts} soal dimuat di aplikasi.`,
    templateBtn: 'Unduh template',
    copyPromptBtn: 'Salin prompt AI',
    promptSummary: 'Lihat prompt AI',
    loadLabel: 'Muat JSON',
    spreadsheetLabel: 'Impor CSV/Excel',
    dropHint: 'tarik .json ke sini, atau muat sheet CSV/Excel',
    downloadBtn: 'Unduh paket',
    tryInAppBtn: 'Coba di app',
    detailsTitle: 'Detail paket',
    detailsHint: 'Metadata JSON murni',
    languageLabel: 'Bahasa',
    contextLabel: 'Konteks',
    nicheLabel: 'Niche',
    cardsLabel: 'Kartu',
    addCard: '+ Tambah kartu',
    removeCard: (n) => `Hapus kartu ${n}`,
    bulkSummary: 'Tempel massal',
    bulkHint: 'Tempel satu kartu per baris sebagai <code>mudah | susah</code> (atau mudah + Tab + susah).',
    bulkPlaceholder: 'Topping pizza favorit | Topping pizza yang tidak boleh dipesan',
    bulkAdd: 'Tambah baris',
    easyLabel: 'Mudah (kuning)',
    hardLabel: 'Susah (pink)',
    easyPlaceholder: 'mis. Topping pizza favorit',
    hardPlaceholder: 'mis. Topping pizza yang tidak boleh dipesan',
    previewTitle: 'Pratinjau',
    previewHint: 'Kuning = depan mudah · Pink = balik susah',
    previewEmpty: 'Kartu akan muncul di sini setelah kamu menambahkannya.',
    stats: (cards, prompts, average) => `Kartu: ${cards} · Soal: ${prompts} · Rata-rata ${average} kata`,
    formatTitle: 'Format JSON',
    formatNote: 'Paket lama boleh memakai array string <code>"easy"</code> dan <code>"hard"</code> terpisah. Paket baru sebaiknya memakai <code>"cards"</code>. Kedua format diterima validator dan aplikasi.',
    footerText: 'OJinx Maker · Paket JSON murni · ',
    footerLink: 'Kembali ke game',
    langLabel: 'Bahasa pembuat',
    copied: 'Tersalin!',
    pathPrefix: 'Simpan ke:',
    statusValid: (count) => `Paket valid: ${count} kartu · ${count * 2} soal. Siap diunduh.`,
    statusWarnings: (count, first) => `Valid dengan ${count} peringatan: ${first}`,
    statusLoaded: (name) => `${name} dimuat. `,
    statusLoadError: (message) => `Gagal memuat JSON: ${message}`,
    draftOpened: 'Draf disimpan. Membuka OJinx di tab baru…',
    spreadsheetLoaded: (name, count) => `${count} kartu diimpor dari ${name}. `,
    spreadsheetEmpty: 'Tidak ada kartu di spreadsheet.',
    spreadsheetFailed: (message) => `Gagal mengimpor spreadsheet: ${message}`,
    errors: {
      packExists: (key) => `Paket untuk ${key} sudah ada; commit akan menduplikasi atau menggantinya.`,
      existsEasy: (n, key) => `Kartu ${n}: soal mudah sudah ada di ${key}.`,
      existsHard: (n, key) => `Kartu ${n}: soal susah sudah ada di ${key}.`,
      language: 'Bahasa harus "en" atau "id".',
      context: 'Pilih konteks yang didukung.',
      niche: 'Niche harus huruf kecil, angka, dan tanda hubung (mis. general, boardgames).',
      noCards: 'Tambahkan minimal satu kartu.',
      easyMissing: (n) => `Kartu ${n}: tambahkan soal mudah.`,
      hardMissing: (n) => `Kartu ${n}: tambahkan soal susah.`,
      duplicateEasy: (n) => `Kartu ${n}: soal mudah duplikat.`,
      duplicateHard: (n) => `Kartu ${n}: soal susah duplikat.`,
      longEasy: (n) => `Kartu ${n}: soal mudah terlalu panjang.`,
      longHard: (n) => `Kartu ${n}: soal susah terlalu panjang.`,
      fewCards: 'Tambahkan minimal 5 kartu agar paket berguna.',
      rootObject: 'Akar JSON harus berupa objek.',
      noArrays: 'Paket memerlukan array "cards" atau "easy"/"hard".',
      noCardsFound: 'Tidak ada kartu di file ini.',
    },
    prompt: (pack, languageName, contextName) => `Kamu sedang menulis kartu topik untuk OJinx, game pesta di mana pemain menulis 3 jawaban rahasia dan mendapat poin jika cocok dengan pemain lain.

Kembalikan HANYA JSON valid (tanpa markdown, tanpa komentar) dengan bentuk persis seperti ini:
{
  "language": "${pack.language}",
  "context": "${pack.context}",
  "niche": "${pack.niche}",
  "cards": [
    { "easy": "prompt mudah dan umum", "hard": "prompt lebih susah dan spesifik" }
  ]
}

Tulis 15 kartu dalam ${languageName} untuk konteks "${contextName}" dan niche "${pack.niche}".

Aturan:
- Setiap kartu punya satu prompt mudah (depan kuning) dan satu prompt lebih susah yang masih berkaitan (balik pink).
- Buat prompt singkat: idealnya di bawah 12 kata.
- Lucu, spesifik, dan aman untuk usia 10+.
- Tanpa duplikat, tanpa nomor, tanpa jawaban, tanpa penjelasan.
- Keluarkan JSON saja.`,
  },
};

let makerLang = localStorage.getItem('ojinx-maker-lang')
  || localStorage.getItem('ojinx-lang')
  || 'id';

let cards = [{ easy: '', hard: '' }];

function t() {
  return I18N[makerLang];
}

function option(value, label) {
  const el = document.createElement('option');
  el.value = value;
  el.textContent = label;
  return el;
}

function contextLabel(id) {
  const item = contexts.contexts.find((entry) => entry.id === id);
  return item ? (item.label[makerLang] || item.label.en) : id;
}

function languageLabel(id) {
  return makerLang === 'id'
    ? (id === 'id' ? 'Bahasa Indonesia' : 'Bahasa Inggris')
    : (id === 'id' ? 'Indonesian' : 'English');
}

function populateMetaSelects() {
  const languageValue = $('meta-language').value;
  const contextValue = $('meta-context').value;

  $('meta-language').replaceChildren(
    ...LANGUAGES.map((lang) => option(lang.id, lang.label[makerLang] || lang.label.en)),
  );
  $('meta-language').value = languageValue || 'id';

  $('meta-context').replaceChildren(
    ...contexts.contexts.map((item) => option(item.id, contextLabel(item.id))),
  );
  $('meta-context').value = contextValue || 'indonesia';
}

function renderCards() {
  const copy = t();
  const list = $('cards-list');
  const rows = cards.map((card, index) => {
    const row = document.createElement('div');
    row.className = 'maker-card-row';

    const easyField = document.createElement('label');
    easyField.className = 'maker-field';
    const easyLabel = document.createElement('span');
    easyLabel.textContent = copy.easyLabel;
    const easyInput = document.createElement('textarea');
    easyInput.rows = 2;
    easyInput.value = card.easy;
    easyInput.placeholder = copy.easyPlaceholder;
    easyInput.dataset.index = String(index);
    easyInput.dataset.field = 'easy';
    easyField.append(easyLabel, easyInput);

    const hardField = document.createElement('label');
    hardField.className = 'maker-field';
    const hardLabel = document.createElement('span');
    hardLabel.textContent = copy.hardLabel;
    const hardInput = document.createElement('textarea');
    hardInput.rows = 2;
    hardInput.value = card.hard;
    hardInput.placeholder = copy.hardPlaceholder;
    hardInput.dataset.index = String(index);
    hardInput.dataset.field = 'hard';
    hardField.append(hardLabel, hardInput);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'maker-remove';
    remove.textContent = '✕';
    remove.dataset.remove = String(index);
    remove.setAttribute('aria-label', copy.removeCard(index + 1));

    row.append(easyField, hardField, remove);
    return row;
  });

  list.replaceChildren(...rows);
  $('card-count').textContent = String(cards.length);
}

function slugifyNiche(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'general';
}

function collectPack() {
  return {
    language: $('meta-language').value,
    context: $('meta-context').value,
    niche: slugifyNiche($('meta-niche').value),
    cards: cards
      .map((card) => ({ easy: card.easy.trim(), hard: card.hard.trim() }))
      .filter((card) => card.easy || card.hard),
  };
}

function validatePack(pack) {
  const copy = t();
  const errors = [];
  const warnings = [];

  if (!['en', 'id'].includes(pack.language)) {
    errors.push(copy.errors.language);
  }
  if (!contexts.contexts.some((item) => item.id === pack.context)) {
    errors.push(copy.errors.context);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pack.niche)) {
    errors.push(copy.errors.niche);
  }

  if (!pack.cards.length) {
    errors.push(copy.errors.noCards);
  }

  const packKey = `${pack.language}/${pack.context}/${pack.niche}`;
  if (EXISTING_PACK_KEYS.has(packKey)) {
    warnings.push(copy.errors.packExists(packKey));
  }

  const seenEasy = new Set();
  const seenHard = new Set();
  let crossWarnings = 0;

  pack.cards.forEach((card, index) => {
    const n = index + 1;

    if (!card.easy) errors.push(copy.errors.easyMissing(n));
    if (!card.hard) errors.push(copy.errors.hardMissing(n));

    if (card.easy) {
      const promptKey = card.easy.toLowerCase();
      if (seenEasy.has(promptKey)) warnings.push(copy.errors.duplicateEasy(n));
      seenEasy.add(promptKey);
      if (card.easy.length > 100) warnings.push(copy.errors.longEasy(n));

      const existing = EXISTING_EASY.get(promptKey);
      if (existing && existing !== packKey && crossWarnings < 3) {
        warnings.push(copy.errors.existsEasy(n, existing));
        crossWarnings++;
      }
    }

    if (card.hard) {
      const promptKey = card.hard.toLowerCase();
      if (seenHard.has(promptKey)) warnings.push(copy.errors.duplicateHard(n));
      seenHard.add(promptKey);
      if (card.hard.length > 100) warnings.push(copy.errors.longHard(n));

      const existing = EXISTING_HARD.get(promptKey);
      if (existing && existing !== packKey && crossWarnings < 3) {
        warnings.push(copy.errors.existsHard(n, existing));
        crossWarnings++;
      }
    }
  });

  if (pack.cards.length > 0 && pack.cards.length < 5) {
    warnings.push(copy.errors.fewCards);
  }

  return { errors, warnings };
}

function renderPreview(pack) {
  const copy = t();
  const wrap = $('preview');
  const filled = pack.cards.filter((card) => card.easy || card.hard);

  if (!filled.length) {
    const empty = document.createElement('p');
    empty.className = 'maker-hint';
    empty.textContent = copy.previewEmpty;
    wrap.replaceChildren(empty);
    return;
  }

  wrap.replaceChildren(...filled.map((card) => {
    const row = document.createElement('div');
    row.className = 'preview-row';

    const easy = document.createElement('div');
    easy.className = 'preview-easy';
    easy.textContent = card.easy || '—';

    const hard = document.createElement('div');
    hard.className = 'preview-hard';
    hard.textContent = card.hard || '—';

    row.append(easy, hard);
    return row;
  }));
}

function buildPrompt(pack) {
  return t().prompt(pack, languageLabel(pack.language), contextLabel(pack.context));
}

function refresh() {
  const copy = t();
  const pack = collectPack();
  const { errors, warnings } = validatePack(pack);
  const status = $('status');

  let level = 'ok';
  let message = copy.statusValid(pack.cards.length);

  if (errors.length) {
    level = 'error';
    message = errors.slice(0, 3).join(' ');
    if (errors.length > 3) message += ` (+${errors.length - 3})`;
  } else if (warnings.length) {
    level = 'warn';
    message = copy.statusWarnings(warnings.length, warnings.slice(0, 2).join(' '));
  }

  status.className = `maker-status ${level}`;
  status.textContent = message;

  $('target-path').textContent =
    `${copy.pathPrefix} src/data/${pack.language}/${pack.context}/${pack.niche || 'niche'}.json`;
  $('btn-download').disabled = errors.length > 0 || pack.cards.length === 0;
  $('btn-try-app').disabled = errors.length > 0 || pack.cards.length === 0;
  $('ai-prompt').textContent = buildPrompt(pack);

  const prompts = pack.cards.reduce(
    (total, card) => total + (card.easy ? 1 : 0) + (card.hard ? 1 : 0),
    0,
  );
  const words = pack.cards
    .flatMap((card) => [card.easy, card.hard])
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const average = prompts ? (words / prompts).toFixed(1) : '0.0';
  $('maker-stats').textContent = copy.stats(pack.cards.length, prompts, average);

  renderPreview(pack);
}

async function loadFile(file) {
  const copy = t();

  try {
    const text = await file.text();
    const raw = JSON.parse(text);

    if (!raw || typeof raw !== 'object') {
      throw new Error(copy.errors.rootObject);
    }

    let nextCards = [];

    if (Array.isArray(raw.cards)) {
      nextCards = raw.cards.map((card) => ({
        easy: String(card?.easy ?? ''),
        hard: String(card?.hard ?? ''),
      }));
    } else if (Array.isArray(raw.easy) || Array.isArray(raw.hard)) {
      const easy = Array.isArray(raw.easy) ? raw.easy : [];
      const hard = Array.isArray(raw.hard) ? raw.hard : [];
      const length = Math.max(easy.length, hard.length);
      nextCards = Array.from({ length }, (_, index) => ({
        easy: String(easy[index] ?? ''),
        hard: String(hard[index] ?? ''),
      }));
    } else {
      throw new Error(copy.errors.noArrays);
    }

    if (!nextCards.length) throw new Error(copy.errors.noCardsFound);

    cards = nextCards;
    $('meta-language').value = raw.language === 'id' ? 'id' : 'en';
    if (contexts.contexts.some((item) => item.id === raw.context)) {
      $('meta-context').value = raw.context;
    }
    $('meta-niche').value = typeof raw.niche === 'string' ? raw.niche : 'general';

    renderCards();
    refresh();
    $('status').textContent = `${copy.statusLoaded(file.name)}${$('status').textContent}`;
  } catch (err) {
    $('status').className = 'maker-status error';
    $('status').textContent = copy.statusLoadError(err.message);
  }
}

function applyImportedCards(nextCards) {
  if (!nextCards.length) return;
  const onlyBlank = cards.length === 1 && !cards[0].easy && !cards[0].hard;
  cards = onlyBlank ? nextCards : [...cards, ...nextCards];
  renderCards();
  refresh();
}

function parseDelimitedRows(text) {
  const delimiter = text.includes('\t') && !text.includes(',')
    ? '\t'
    : text.includes(';') && !text.includes(',')
      ? ';'
      : ',';

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index++) {
    const char = text[index];

    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index++;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (char !== '\r') {
      cell += char;
    }
  }

  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows.map((cells) => cells.map((value) => String(value).trim()));
}

function rowsToCards(rows) {
  const filtered = rows.filter((cells) => cells.some((cell) => cell !== ''));
  if (!filtered.length) return [];

  const first = filtered[0].map((cell) => cell.toLowerCase());
  const hasHeader =
    (first.includes('easy') && first.includes('hard'))
    || (first.includes('mudah') && first.includes('susah'));
  const start = hasHeader ? 1 : 0;

  return filtered
    .slice(start)
    .map((cells) => ({ easy: cells[0] || '', hard: cells[1] || '' }))
    .filter((card) => card.easy || card.hard);
}

async function importSpreadsheet(file) {
  const copy = t();

  try {
    let rows;

    if (/\.(xlsx|xls)$/i.test(file.name)) {
      const XLSX = await import('xlsx');
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, defval: '' });
    } else {
      rows = parseDelimitedRows(await file.text());
    }

    const nextCards = rowsToCards(rows.map((cells) => cells.map((cell) => String(cell ?? '').trim())));
    if (!nextCards.length) throw new Error(copy.spreadsheetEmpty);

    applyImportedCards(nextCards);
    $('status').textContent =
      `${copy.spreadsheetLoaded(file.name, nextCards.length)}${$('status').textContent}`;
  } catch (error) {
    $('status').className = 'maker-status error';
    $('status').textContent = copy.spreadsheetFailed(error.message);
  }
}

function addBulkRows() {
  const rows = $('bulk-input').value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.includes('\t') ? line.split('\t') : line.split('|');
      return { easy: (parts[0] || '').trim(), hard: (parts[1] || '').trim() };
    })
    .filter((card) => card.easy || card.hard);

  if (!rows.length) return;
  applyImportedCards(rows);
  $('bulk-input').value = '';
}

function tryInApp() {
  const pack = collectPack();
  const { errors } = validatePack(pack);
  if (errors.length) {
    refresh();
    return;
  }

  localStorage.setItem('ojinx-draft-pack', JSON.stringify(pack));
  window.open('/?draft=1', '_blank', 'noopener');
  $('status').className = 'maker-status ok';
  $('status').textContent = t().draftOpened;
}

function saveJson(pack, filename) {
  const blob = new Blob([`${JSON.stringify(pack, null, 2)}\n`], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadPack() {
  const pack = collectPack();
  const { errors } = validatePack(pack);
  if (errors.length) {
    refresh();
    return;
  }
  saveJson(pack, `${pack.niche}.json`);
}

function downloadTemplate() {
  const pack = collectPack();
  const template = {
    language: pack.language,
    context: pack.context,
    niche: pack.niche || 'general',
    cards: SAMPLE_CARDS[pack.language] || SAMPLE_CARDS.en,
  };
  saveJson(template, 'topic-pack.template.json');
}

async function copyPrompt() {
  const text = $('ai-prompt').textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }

  const btn = $('btn-copy-prompt');
  const previous = btn.textContent;
  btn.textContent = t().copied;
  setTimeout(() => { btn.textContent = previous; }, 1200);
}

function applyMakerLang() {
  const copy = t();
  document.documentElement.lang = makerLang;
  document.title = copy.pageTitle;
  document.querySelector('meta[name="description"]')
    ?.setAttribute('content', copy.metaDescription);

  $('maker-skip-link').textContent = copy.skipLink;
  $('maker-back').textContent = copy.back;
  $('maker-tagline').textContent = copy.tagline;
  $('maker-guide-title').textContent = copy.guideTitle;
  $('maker-steps').innerHTML = copy.steps.map((step) => `<li>${step}</li>`).join('');
  $('maker-note').textContent = copy.note;
  $('maker-inventory').textContent = copy.inventory(EXISTING_STATS.packs, EXISTING_STATS.prompts);

  $('btn-template').textContent = copy.templateBtn;
  $('btn-copy-prompt').textContent = copy.copyPromptBtn;
  $('maker-prompt-summary').textContent = copy.promptSummary;
  $('maker-load-label').textContent = copy.loadLabel;
  $('maker-spreadsheet-label').textContent = copy.spreadsheetLabel;
  $('maker-drop-hint').textContent = copy.dropHint;
  $('btn-try-app').textContent = copy.tryInAppBtn;
  $('btn-download').textContent = copy.downloadBtn;

  $('maker-details-title').textContent = copy.detailsTitle;
  $('maker-details-hint').textContent = copy.detailsHint;
  $('maker-language-label').textContent = copy.languageLabel;
  $('maker-context-label').textContent = copy.contextLabel;
  $('maker-niche-label').textContent = copy.nicheLabel;
  $('maker-cards-label').textContent = copy.cardsLabel;
  $('btn-add-card').textContent = copy.addCard;
  $('maker-bulk-summary').textContent = copy.bulkSummary;
  $('maker-bulk-hint').innerHTML = copy.bulkHint;
  $('bulk-input').placeholder = copy.bulkPlaceholder;
  $('btn-bulk-add').textContent = copy.bulkAdd;

  $('maker-preview-title').textContent = copy.previewTitle;
  $('maker-preview-hint').textContent = copy.previewHint;
  $('maker-format-title').textContent = copy.formatTitle;
  $('maker-format-note').innerHTML = copy.formatNote;

  $('maker-footer-text').textContent = copy.footerText;
  $('maker-footer-link').textContent = copy.footerLink;

  $('maker-lang-en').classList.toggle('active', makerLang === 'en');
  $('maker-lang-id').classList.toggle('active', makerLang === 'id');
  $('maker-lang-en').setAttribute('aria-pressed', String(makerLang === 'en'));
  $('maker-lang-id').setAttribute('aria-pressed', String(makerLang === 'id'));
  document.querySelector('.maker-lang').setAttribute('aria-label', copy.langLabel);

  populateMetaSelects();
  renderCards();
  refresh();
}

function setMakerLang(next) {
  if (next === makerLang) return;
  makerLang = next;
  localStorage.setItem('ojinx-maker-lang', makerLang);
  applyMakerLang();
}

/* ── EVENTS ──────────────────────────────────────── */
$('cards-list').addEventListener('input', (event) => {
  const index = Number(event.target.dataset.index);
  const field = event.target.dataset.field;
  if (!Number.isInteger(index) || !cards[index] || !['easy', 'hard'].includes(field)) return;
  cards[index][field] = event.target.value;
  refresh();
});

$('cards-list').addEventListener('click', (event) => {
  const remove = event.target.closest('[data-remove]');
  if (!remove) return;
  const index = Number(remove.dataset.remove);
  cards.splice(index, 1);
  if (!cards.length) cards.push({ easy: '', hard: '' });
  renderCards();
  refresh();
});

$('btn-add-card').addEventListener('click', () => {
  cards.push({ easy: '', hard: '' });
  renderCards();
  refresh();
  const inputs = $('cards-list').querySelectorAll('textarea');
  const last = inputs[inputs.length - 2];
  if (last) last.focus();
});

['meta-language', 'meta-context'].forEach((id) => {
  $(id).addEventListener('change', refresh);
});
$('meta-niche').addEventListener('input', refresh);

$('file-input').addEventListener('change', (event) => {
  const file = event.target.files && event.target.files[0];
  if (file) loadFile(file);
  event.target.value = '';
});

$('spreadsheet-input').addEventListener('change', (event) => {
  const file = event.target.files && event.target.files[0];
  if (file) importSpreadsheet(file);
  event.target.value = '';
});

const dropZone = $('drop-zone');
['dragenter', 'dragover'].forEach((type) => {
  dropZone.addEventListener(type, (event) => {
    event.preventDefault();
    dropZone.classList.add('dragover');
  });
});
['dragleave', 'drop'].forEach((type) => {
  dropZone.addEventListener(type, (event) => {
    event.preventDefault();
    dropZone.classList.remove('dragover');
  });
});
dropZone.addEventListener('drop', (event) => {
  const file = event.dataTransfer.files && event.dataTransfer.files[0];
  if (!file) return;
  if (/\.(csv|tsv|xlsx|xls)$/i.test(file.name)) importSpreadsheet(file);
  else loadFile(file);
});

$('btn-bulk-add').addEventListener('click', addBulkRows);
$('btn-try-app').addEventListener('click', tryInApp);
$('btn-download').addEventListener('click', downloadPack);
$('btn-template').addEventListener('click', downloadTemplate);
$('btn-copy-prompt').addEventListener('click', copyPrompt);
$('maker-lang-en').addEventListener('click', () => setMakerLang('en'));
$('maker-lang-id').addEventListener('click', () => setMakerLang('id'));

/* ── INIT ────────────────────────────────────────── */
applyMakerLang();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
