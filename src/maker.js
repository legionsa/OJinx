import './style.css';
import './maker.css';
import contexts from './data/contexts.json';

const $ = (id) => document.getElementById(id);

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'id', label: 'Bahasa Indonesia' },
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

let cards = [{ easy: '', hard: '' }];

function option(value, label) {
  const el = document.createElement('option');
  el.value = value;
  el.textContent = label;
  return el;
}

function contextLabel(id) {
  const item = contexts.contexts.find((entry) => entry.id === id);
  return item ? item.label.en : id;
}

function languageLabel(id) {
  return id === 'id' ? 'Indonesian' : 'English';
}

function initMeta() {
  $('meta-language').replaceChildren(...LANGUAGES.map((lang) => option(lang.id, lang.label)));
  $('meta-language').value = 'id';

  $('meta-context').replaceChildren(
    ...contexts.contexts.map((item) => option(item.id, item.label.en)),
  );
  $('meta-context').value = 'indonesia';

  $('meta-niche').value = 'general';
}

function renderCards() {
  const list = $('cards-list');
  const rows = cards.map((card, index) => {
    const row = document.createElement('div');
    row.className = 'maker-card-row';

    const easyField = document.createElement('label');
    easyField.className = 'maker-field';
    const easyLabel = document.createElement('span');
    easyLabel.textContent = 'Easy (yellow)';
    const easyInput = document.createElement('textarea');
    easyInput.rows = 2;
    easyInput.value = card.easy;
    easyInput.placeholder = 'e.g. Best pizza toppings';
    easyInput.dataset.index = String(index);
    easyInput.dataset.field = 'easy';
    easyField.append(easyLabel, easyInput);

    const hardField = document.createElement('label');
    hardField.className = 'maker-field';
    const hardLabel = document.createElement('span');
    hardLabel.textContent = 'Hard (pink)';
    const hardInput = document.createElement('textarea');
    hardInput.rows = 2;
    hardInput.value = card.hard;
    hardInput.placeholder = 'e.g. Pizza toppings nobody should order';
    hardInput.dataset.index = String(index);
    hardInput.dataset.field = 'hard';
    hardField.append(hardLabel, hardInput);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'maker-remove';
    remove.textContent = '✕';
    remove.dataset.remove = String(index);
    remove.setAttribute('aria-label', `Remove card ${index + 1}`);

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
  const errors = [];
  const warnings = [];

  if (!['en', 'id'].includes(pack.language)) {
    errors.push('Language must be "en" or "id".');
  }
  if (!contexts.contexts.some((item) => item.id === pack.context)) {
    errors.push('Choose a supported context.');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pack.niche)) {
    errors.push('Niche must be lowercase letters, numbers, and hyphens (e.g. general, boardgames).');
  }

  if (!pack.cards.length) {
    errors.push('Add at least one card.');
  }

  const seenEasy = new Set();
  const seenHard = new Set();

  pack.cards.forEach((card, index) => {
    const n = index + 1;

    if (!card.easy) errors.push(`Card ${n}: add an easy prompt.`);
    if (!card.hard) errors.push(`Card ${n}: add a hard prompt.`);

    if (card.easy) {
      const key = card.easy.toLowerCase();
      if (seenEasy.has(key)) warnings.push(`Card ${n}: duplicate easy prompt.`);
      seenEasy.add(key);
      if (card.easy.length > 100) warnings.push(`Card ${n}: easy prompt is quite long.`);
    }

    if (card.hard) {
      const key = card.hard.toLowerCase();
      if (seenHard.has(key)) warnings.push(`Card ${n}: duplicate hard prompt.`);
      seenHard.add(key);
      if (card.hard.length > 100) warnings.push(`Card ${n}: hard prompt is quite long.`);
    }
  });

  if (pack.cards.length > 0 && pack.cards.length < 5) {
    warnings.push('Add at least 5 cards for a useful pack.');
  }

  return { errors, warnings };
}

function renderPreview(pack) {
  const wrap = $('preview');
  const filled = pack.cards.filter((card) => card.easy || card.hard);

  if (!filled.length) {
    const empty = document.createElement('p');
    empty.className = 'maker-hint';
    empty.textContent = 'Cards will appear here once you add them.';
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
  return `You are writing topic cards for OJinx, a party game where players secretly write 3 answers and score points for matching the group.

Return ONLY valid JSON (no markdown fences, no commentary) in exactly this shape:
{
  "language": "${pack.language}",
  "context": "${pack.context}",
  "niche": "${pack.niche}",
  "cards": [
    { "easy": "an easy, broad prompt", "hard": "a harder, more niche prompt" }
  ]
}

Write 15 cards in ${languageLabel(pack.language)} for the "${contextLabel(pack.context)}" context and the "${pack.niche}" niche.

Rules:
- Each card needs one easy prompt (yellow front) and one related harder prompt (pink back).
- Keep prompts short: ideally under 12 words.
- Be playful, specific, and safe for ages 10+.
- No duplicates, no numbering, no answers, no explanations.
- Output JSON only.`;
}

function refresh() {
  const pack = collectPack();
  const { errors, warnings } = validatePack(pack);
  const status = $('status');

  let level = 'ok';
  let message = `Valid pack: ${pack.cards.length} cards · ${pack.cards.length * 2} questions. Ready to download.`;

  if (errors.length) {
    level = 'error';
    message = errors.slice(0, 3).join(' ');
    if (errors.length > 3) message += ` (+${errors.length - 3} more)`;
  } else if (warnings.length) {
    level = 'warn';
    message = `Valid with ${warnings.length} warning${warnings.length === 1 ? '' : 's'}: ${warnings.slice(0, 2).join(' ')}`;
  }

  status.className = `maker-status ${level}`;
  status.textContent = message;

  $('target-path').textContent =
    `Save to: src/data/${pack.language}/${pack.context}/${pack.niche || 'niche'}.json`;
  $('btn-download').disabled = errors.length > 0 || pack.cards.length === 0;
  $('ai-prompt').textContent = buildPrompt(pack);

  renderPreview(pack);
}

async function loadFile(file) {
  try {
    const text = await file.text();
    const raw = JSON.parse(text);

    if (!raw || typeof raw !== 'object') {
      throw new Error('JSON root must be an object.');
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
      throw new Error('Pack needs a "cards" array or "easy"/"hard" arrays.');
    }

    if (!nextCards.length) throw new Error('No cards found in this file.');

    cards = nextCards;
    $('meta-language').value = raw.language === 'id' ? 'id' : 'en';
    if (contexts.contexts.some((item) => item.id === raw.context)) {
      $('meta-context').value = raw.context;
    }
    $('meta-niche').value = typeof raw.niche === 'string' ? raw.niche : 'general';

    renderCards();
    refresh();
    $('status').textContent = `Loaded ${file.name}. ${$('status').textContent}`;
  } catch (err) {
    $('status').className = 'maker-status error';
    $('status').textContent = `Could not load JSON: ${err.message}`;
  }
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
  btn.textContent = 'Copied!';
  setTimeout(() => { btn.textContent = previous; }, 1200);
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
  if (file) loadFile(file);
});

$('btn-download').addEventListener('click', downloadPack);
$('btn-template').addEventListener('click', downloadTemplate);
$('btn-copy-prompt').addEventListener('click', copyPrompt);

/* ── INIT ────────────────────────────────────────── */
initMeta();
renderCards();
refresh();
