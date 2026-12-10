import './style.css';
import contextMeta from './data/contexts.json';
import packIndex from './generated/pack-index.json';

/* ── QUESTION PACKS (plain JSON, no database) ─────── */
/* Metadata comes from the generated index; question text loads on demand. */
const packLoaders = import.meta.glob('./data/**/*.json', { import: 'default' });

function cleanList(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(
    list
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter(Boolean),
  )];
}

function normalizePack(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const { language, context, niche } = raw;
  if (!language || !context || !niche) return null;

  let easy = [];
  let hard = [];

  if (Array.isArray(raw.cards)) {
    easy = cleanList(raw.cards.map((card) => card && card.easy));
    hard = cleanList(raw.cards.map((card) => card && card.hard));
  } else {
    easy = cleanList(raw.easy);
    hard = cleanList(raw.hard);
  }

  if (!easy.length || !hard.length) return null;
  return { language, context, niche, easy, hard };
}

const PACKS = packIndex.packs.map((pack) => ({ ...pack, draft: false }));
const packCache = new Map();

const CONTEXT_META = new Map(contextMeta.contexts.map((item) => [item.id, item]));
const NICHE_META = new Map(contextMeta.niches.map((item) => [item.id, item]));

/* ── STATE ───────────────────────────────────────── */
let lang       = localStorage.getItem('ojinx-lang') || 'id';
let context    = localStorage.getItem('ojinx-context') || 'indonesia';
let niche      = localStorage.getItem('ojinx-niche') || 'general';
let usedEasy   = [];
let usedHard   = [];
let history    = [];
let historyIndex = -1;
let cardSeq    = 0;
let isFlipped  = false;
let isSheetOpen = false;
let isTutorialOpen = false;
let tutorialIndex = 0;
let flipTimer = null;
let tutorialFlipTimer = null;
let shakeEnabled = false;
let shakeNoteKey = null;
let lastShakeAt = 0;
let lastAcc     = null;
let drawToken   = 0;
let draftActive = false;
let draftMeta   = null;
let deferredInstallPrompt = null;
let audioCtx    = null;
let hapticsEnabled = localStorage.getItem('ojinx-haptics') !== '0';
let soundEnabled = localStorage.getItem('ojinx-sound') === '1';

const shakeSupported = typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
const hapticsSupported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
const isIOS = typeof navigator !== 'undefined' && (
  /iphone|ipad|ipod/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
);
const isStandalone = typeof window !== 'undefined'
  && (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
const $ = (id) => document.getElementById(id);

/* ── ROUTE: draft pack (maker) + SEO query params ── */
const query = new URLSearchParams(window.location.search);

if (query.get('draft') === '1') {
  try {
    const raw = JSON.parse(localStorage.getItem('ojinx-draft-pack') || 'null');
    const draft = normalizePack(raw);
    if (draft) {
      PACKS.unshift({
        language: draft.language,
        context: draft.context,
        niche: draft.niche,
        file: null,
        draft: true,
        data: draft,
      });
      draftActive = true;
      draftMeta = { language: draft.language, context: draft.context, niche: draft.niche };
      lang = draft.language;
      context = draft.context;
      niche = draft.niche;
    }
  } catch (error) {
    console.warn('OJinx: could not load local draft pack.', error);
  }
}

const qLang = query.get('lang');
const qContext = query.get('context');
const qNiche = query.get('niche');
if (qLang === 'en' || qLang === 'id') lang = qLang;
if (qContext) context = qContext;
if (qNiche) niche = qNiche;

/* Keep the URL clean after applying SEO/deep-link params, but keep draft/source. */
if (qLang || qContext || qNiche) {
  const clean = new URLSearchParams(window.location.search);
  clean.delete('lang');
  clean.delete('context');
  clean.delete('niche');
  const qs = clean.toString();
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
}

/* Size the first screen so the card stays centred without the info section peeking */
function syncHeaderHeight() {
  const header = document.querySelector('header');
  if (!header) return;
  document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
}
window.addEventListener('resize', syncHeaderHeight);
window.addEventListener('orientationchange', syncHeaderHeight);

/* ── UI STRINGS ──────────────────────────────────── */
const UI = {
  en: {
    pageTitle:      'OJinx – Topic Card Generator',
    metaDescription:'OJinx Topic Card Generator – Generate topic cards for JinxO, the social prediction board game where players guess how others think. For ages 10+, 3+ players.',
    skipLink:       'Skip to card generator',
    genHeading:     'Topic Card Generator',
    tagline:        'Guess how others think · Match to score · Jinx to win big',
    genBtn:         'New Topic Card',
    settingsTitle:  'Settings',
    settingsClose:  'Close settings',
    cardColorsNote: 'Yellow front = easy question · Swipe up for the pink hard question',
    langLabel:      'Language',
    contextLabel:   'Question context',
    nicheLabel:     'Niche',
    makerLink:      'Question maker & import guide',
    feedbackTitle:  'Feedback',
    hapticsLabel:   'Haptics',
    soundLabel:     'Sound effects',
    hapticsUnsupported: 'Haptics is not supported on this device.',
    installBtn:     'Install OJinx',
    installNoteIOS: 'On iPhone/iPad: tap Share, then “Add to Home Screen”.',
    installNoteGeneric: 'Use your browser menu to install OJinx.',
    installedNote:  'OJinx is installed.',
    draftActive:    'Draft pack',
    draftRemove:    'Remove draft',
    gesturesTitle:  'Gestures',
    hardBadge:      '🌶 Hard',
    easyBadge:      '⭐ Easy',
    stageHint:      'Swipe right for a new card · left for the previous one · up for the harder question',
    stageHintBack:  'Swipe down for the easy yellow question · right for a new card',
    gestureNext:    'Swipe right — new topic',
    gesturePrev:    'Swipe left — previous topic',
    gestureFlip:    'Swipe up — harder pink question',
    gestureUnflip:  'Swipe down — back to the easy yellow question',
    gestureShake:   'Shake your phone — random topic',
    shakeEnable:    'Enable shake for random topics',
    shakeOn:        'Shake for random: On',
    shakeUnsupported: 'Motion sensor is not available on this device.',
    shakeDenied:    'Motion permission denied. Allow it in your browser settings.',
    footer:         'OJinx · The Social Prediction Game · Ages 10+ · 3+ Players',
    ariaCard:       'Topic card',
    ariaNew:        'Generate a new topic card',
    ariaSettings:   'Open settings',
    announceNew:    'New topic card:',
    tutorialLaunch: 'Play interactive tutorial',
    tutorialKicker: 'Interactive tutorial',
    tutorialTitle:  'How to play OJinx',
    tutorialClose:  'Close tutorial',
    tutorialBack:   'Back',
    tutorialNext:   'Next',
    tutorialDone:   'Got it',
    tutorialDemoTopic: 'Best pizza toppings',
    tutorialDemoHardTopic: 'Weird pizza toppings people actually order',
    tutorialSteps: [
      { dir: 'right', arrow: '→', title: 'Swipe right', text: 'Swipe right to draw a new card: yellow easy on the front.' },
      { dir: 'left',  arrow: '←', title: 'Swipe left',  text: 'Swipe left to go back to the previous card.' },
      { dir: 'up',    arrow: '↑', title: 'Swipe up',    text: 'Swipe up to reveal the pink, harder question on the back.' },
      { dir: 'down',  arrow: '↓', title: 'Swipe down',  text: 'Swipe down to return to the yellow easy question.' },
      { dir: 'shake', arrow: '⇄', title: 'Shake',       text: 'Shake your phone for a random card. Turn it on in Settings.' },
    ],
    jinxoKicker:    'The game behind OJinx',
    jinxoSub:       'Time to Sync or Sink',
    jinxoDesc:      'JinxO is a competitive word-association party game. Write answers that match the group to score — match exactly one other player for a JinxO bonus. This generator is a free companion for drawing extra topic cards.',
    jinxoPlayers:   'Players',
    jinxoAge:       'Ages',
    jinxoTime:      'Play time',
    jinxoSpecs:     'JinxO game details',
    jinxoBuy:       'Buy JinxO',
    jinxoRetailers: 'Find a retailer',
    jinxoCredits:   'Designed by Martin Ang · Published by Tabletoys Games · Art by UNTAI Studio',
  },
  id: {
    pageTitle:      'OJinx – Generator Kartu Topik',
    metaDescription:'Generator Kartu Topik OJinx – Buat kartu topik untuk JinxO, game prediksi sosial tempat pemain menebak pikiran orang lain. Usia 10+, 3+ pemain.',
    skipLink:       'Lompat ke generator kartu',
    genHeading:     'Generator Kartu Topik',
    tagline:        'Tebak pikiran orang lain · Cocok untuk poin · Jinx untuk menang besar',
    genBtn:         'Kartu Topik Baru',
    settingsTitle:  'Pengaturan',
    settingsClose:  'Tutup pengaturan',
    cardColorsNote: 'Depan kuning = pertanyaan mudah · Geser ke atas untuk pertanyaan pink yang lebih susah',
    langLabel:      'Bahasa',
    contextLabel:   'Konteks pertanyaan',
    nicheLabel:     'Niche',
    makerLink:      'Pembuat soal & panduan impor',
    feedbackTitle:  'Umpan balik',
    hapticsLabel:   'Getaran',
    soundLabel:     'Efek suara',
    hapticsUnsupported: 'Getaran tidak didukung di perangkat ini.',
    installBtn:     'Pasang OJinx',
    installNoteIOS: 'Di iPhone/iPad: ketuk Bagikan, lalu “Tambahkan ke Layar Utama”.',
    installNoteGeneric: 'Gunakan menu browser untuk memasang OJinx.',
    installedNote:  'OJinx sudah terpasang.',
    draftActive:    'Paket draf',
    draftRemove:    'Hapus draf',
    gesturesTitle:  'Cara main',
    hardBadge:      '🌶 Susah',
    easyBadge:      '⭐ Mudah',
    stageHint:      'Geser kanan untuk kartu baru · kiri untuk sebelumnya · atas untuk pertanyaan lebih susah',
    stageHintBack:  'Geser ke bawah untuk pertanyaan kuning yang mudah · kanan untuk kartu baru',
    gestureNext:    'Geser ke kanan — topik baru',
    gesturePrev:    'Geser ke kiri — topik sebelumnya',
    gestureFlip:    'Geser ke atas — pertanyaan pink lebih susah',
    gestureUnflip:  'Geser ke bawah — kembali ke pertanyaan kuning yang mudah',
    gestureShake:   'Goyangkan HP — topik acak',
    shakeEnable:    'Aktifkan goyang untuk topik acak',
    shakeOn:        'Goyang untuk acak: Aktif',
    shakeUnsupported: 'Sensor gerak tidak tersedia di perangkat ini.',
    shakeDenied:    'Izin sensor gerak ditolak. Aktifkan lewat pengaturan browser.',
    footer:         'OJinx · Permainan Prediksi Sosial · Usia 10+ · 3+ Pemain',
    ariaCard:       'Kartu topik',
    ariaNew:        'Buat kartu topik baru',
    ariaSettings:   'Buka pengaturan',
    announceNew:    'Kartu topik baru:',
    tutorialLaunch: 'Main tutorial interaktif',
    tutorialKicker: 'Tutorial interaktif',
    tutorialTitle:  'Cara main OJinx',
    tutorialClose:  'Tutup tutorial',
    tutorialBack:   'Kembali',
    tutorialNext:   'Lanjut',
    tutorialDone:   'Mengerti',
    tutorialDemoTopic: 'Topping pizza favorit',
    tutorialDemoHardTopic: 'Topping pizza aneh yang benar-benar dipesan orang',
    tutorialSteps: [
      { dir: 'right', arrow: '→', title: 'Geser kanan', text: 'Geser ke kanan untuk kartu baru: kuning mudah di depan.' },
      { dir: 'left',  arrow: '←', title: 'Geser kiri',  text: 'Geser ke kiri untuk kembali ke kartu sebelumnya.' },
      { dir: 'up',    arrow: '↑', title: 'Geser atas',  text: 'Geser ke atas untuk membuka pertanyaan pink yang lebih susah di balik kartu.' },
      { dir: 'down',  arrow: '↓', title: 'Geser bawah', text: 'Geser ke bawah untuk kembali ke pertanyaan kuning yang mudah.' },
      { dir: 'shake', arrow: '⇄', title: 'Goyangkan',   text: 'Goyangkan HP untuk kartu acak. Aktifkan dulu di Pengaturan.' },
    ],
    jinxoKicker:    'Game di balik OJinx',
    jinxoSub:       'Time to Sync or Sink',
    jinxoDesc:      'JinxO adalah game pesta asosiasi kata yang kompetitif. Tulis jawaban yang cocok dengan grup untuk mendapat poin — cocok dengan tepat satu pemain lain untuk bonus JinxO. Generator ini adalah pendamping gratis untuk menarik kartu topik tambahan.',
    jinxoPlayers:   'Pemain',
    jinxoAge:       'Usia',
    jinxoTime:      'Durasi',
    jinxoSpecs:     'Detail game JinxO',
    jinxoBuy:       'Beli JinxO',
    jinxoRetailers: 'Cari retailer',
    jinxoCredits:   'Dirancang oleh Martin Ang · Diterbitkan oleh Tabletoys Games · Ilustrasi oleh UNTAI Studio',
  },
};

/* ── HELPERS ─────────────────────────────────────── */
function packsFor(language = lang) {
  return PACKS.filter((pack) => pack.language === language);
}

function contextsFor(language = lang) {
  const present = new Set(packsFor(language).map((pack) => pack.context));
  return contextMeta.contexts.map((item) => item.id).filter((id) => present.has(id));
}

function nichesFor(language = lang, ctx = context) {
  const present = new Set(
    PACKS
      .filter((pack) => pack.language === language && pack.context === ctx)
      .map((pack) => pack.niche),
  );
  const ordered = contextMeta.niches.map((item) => item.id).filter((id) => present.has(id));
  present.forEach((id) => {
    if (!ordered.includes(id)) ordered.push(id);
  });
  return ordered;
}

function labelFor(metaMap, id) {
  const item = metaMap.get(id);
  return item?.label?.[lang] || item?.label?.en || id;
}

function ensureSelection() {
  const languages = [...new Set(PACKS.map((pack) => pack.language))];
  if (!languages.length) return;

  if (!languages.includes(lang)) lang = languages.includes('id') ? 'id' : languages[0];

  const contexts = contextsFor(lang);
  if (!contexts.length) return;
  if (!contexts.includes(context)) {
    context = contexts.includes('indonesia') ? 'indonesia' : contexts[0];
  }

  const niches = nichesFor(lang, context);
  if (!niches.length) return;
  if (!niches.includes(niche)) niche = niches.includes('general') ? 'general' : niches[0];
}

function currentEntry() {
  return PACKS.find((pack) => pack.language === lang && pack.context === context && pack.niche === niche)
    || PACKS.find((pack) => pack.language === lang && pack.context === context)
    || PACKS[0];
}

async function loadPack(entry) {
  if (!entry) return null;
  if (entry.draft) return entry.data;
  if (packCache.has(entry.file)) return packCache.get(entry.file);

  const loader = packLoaders[entry.file];
  if (!loader) return null;

  const raw = await loader();
  const pack = normalizePack(raw);
  if (pack) packCache.set(entry.file, pack);
  return pack;
}

function pickFrom(arr, used) {
  if (!arr || !arr.length) return '';
  if (used.length >= arr.length) used.length = 0;
  const available = [];
  for (let i = 0; i < arr.length; i++) {
    if (!used.includes(i)) available.push(i);
  }
  const idx = available[Math.floor(Math.random() * available.length)];
  used.push(idx);
  return arr[idx];
}

/* ── RENDER UI TEXT ──────────────────────────────── */
function fillSelect(select, ids, selected, labelFn) {
  select.replaceChildren(...ids.map((id) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = labelFn(id);
    return option;
  }));
  select.value = selected;
  select.disabled = ids.length <= 1;
}

function populateContextSelect() {
  fillSelect(
    $('context-select'),
    contextsFor(lang),
    context,
    (id) => labelFor(CONTEXT_META, id),
  );
}

function populateNicheSelect() {
  fillSelect(
    $('niche-select'),
    nichesFor(lang, context),
    niche,
    (id) => labelFor(NICHE_META, id),
  );
}

function applyUIStrings() {
  const t = UI[lang];
  document.documentElement.lang = lang;
  document.title = t.pageTitle;
  document.querySelector('meta[name="description"]')
    ?.setAttribute('content', t.metaDescription);
  document.querySelector('meta[property="og:title"]')
    ?.setAttribute('content', t.pageTitle);
  document.querySelector('meta[property="og:description"]')
    ?.setAttribute('content', t.metaDescription);
  $('skip-link').textContent = t.skipLink;
  $('gen-heading').textContent = t.genHeading;

  $('tagline').textContent = t.tagline;
  $('btn-generate').innerHTML = `<span aria-hidden="true">✦</span> ${t.genBtn}`;
  $('btn-generate').setAttribute('aria-label', t.ariaNew);
  $('btn-settings').setAttribute('aria-label', t.ariaSettings);

  // Settings sheet
  $('settings-title').textContent = t.settingsTitle;
  $('btn-close-settings').setAttribute('aria-label', t.settingsClose);
  $('card-colors-note').textContent = t.cardColorsNote;
  $('lang-label').textContent = t.langLabel;
  $('gestures-label').textContent = t.gesturesTitle;
  $('gesture-next').textContent = t.gestureNext;
  $('gesture-prev').textContent = t.gesturePrev;
  $('gesture-flip').textContent = t.gestureFlip;
  $('gesture-unflip').textContent = t.gestureUnflip;
  $('gesture-shake').textContent = t.gestureShake;

  // Tutorial
  $('tutorial-launch-label').textContent = t.tutorialLaunch;
  $('tutorial-kicker').textContent = t.tutorialKicker;
  $('tutorial-title').textContent = t.tutorialTitle;
  $('btn-close-tutorial').setAttribute('aria-label', t.tutorialClose);
  $('btn-tutorial-back').textContent = t.tutorialBack;
  $('btn-tutorial-next').textContent = t.tutorialNext;
  $('demo-topic').textContent = t.tutorialDemoTopic;
  $('demo-back-topic').textContent = t.tutorialDemoHardTopic;
  $('demo-badge').textContent = t.easyBadge;
  $('demo-back-badge').textContent = t.hardBadge;

  // Stage hint
  $('stage-hint').textContent = isFlipped ? t.stageHintBack : t.stageHint;

  // Context + niche
  $('context-label').textContent = t.contextLabel;
  $('niche-label').textContent = t.nicheLabel;
  $('maker-link-label').textContent = t.makerLink;
  populateContextSelect();
  populateNicheSelect();

  // Language toggle
  [['en', 'btn-lang-en'], ['id', 'btn-lang-id']].forEach(([code, id]) => {
    const btn = $(id);
    btn.classList.toggle('active', lang === code);
    btn.setAttribute('aria-pressed', String(lang === code));
  });

  updateShakeButton();

  // JinxO info section
  $('jinxo-kicker').textContent = t.jinxoKicker;
  $('jinxo-sub').textContent = t.jinxoSub;
  $('jinxo-desc').textContent = t.jinxoDesc;
  $('jinxo-specs').setAttribute('aria-label', t.jinxoSpecs);
  $('jinxo-players-label').textContent = t.jinxoPlayers;
  $('jinxo-age-label').textContent = t.jinxoAge;
  $('jinxo-time-label').textContent = t.jinxoTime;
  $('jinxo-buy').textContent = t.jinxoBuy;
  $('jinxo-retailers').textContent = t.jinxoRetailers;
  $('jinxo-credits').textContent = t.jinxoCredits;

  // Feedback, install, and draft state
  updateFeedbackSettings();
  updateInstallUI();
  updateDraftBanner();

  // Refresh the open tutorial in the new language
  if (isTutorialOpen) renderTutorialStep(tutorialIndex);

  // Footer
  document.querySelector('footer p').textContent = t.footer;
}

/* ── CARD RENDERING ──────────────────────────────── */
async function drawNew(anim = 'next') {
  const token = ++drawToken;

  try {
    const pack = await loadPack(currentEntry());
    if (token !== drawToken || !pack) return;

    const easy = pickFrom(pack.easy, usedEasy);
    const hard = pickFrom(pack.hard, usedHard);
    if (!easy || !hard) return;

    cardSeq++;
    history = history.slice(0, historyIndex + 1);
    history.push({ easy, hard, num: cardSeq });
    historyIndex = history.length - 1;

    renderCard(anim);
    if (anim !== 'none' && anim !== 'random') feedback('card');
  } catch (error) {
    console.warn('OJinx: could not load the selected pack.', error);
  }
}

function prevCard() {
  if (historyIndex <= 0) return;
  historyIndex--;
  renderCard('prev');
  feedback('prev');
}

function renderCard(anim) {
  const card = history[historyIndex];
  if (!card) return;

  setFlipped(false, false);

  const t = UI[lang];

  $('card-topic-text').textContent = card.easy;
  $('card-back-topic-text').textContent = card.hard;
  $('card-badge').textContent = t.easyBadge;
  $('card-back-badge').textContent = t.hardBadge;
  $('card-num').textContent = `#${card.num}`;
  $('card-back-num').textContent = `#${card.num}`;
  $('live-region').textContent = `${t.announceNew} ${card.easy}`;
  $('card-zone').setAttribute('aria-label', `${t.ariaCard}: ${card.easy}. ${t.gestureFlip}`);

  animateCard(anim);
}

function animateCard(dir) {
  const motion = $('card-motion');
  motion.style.transform = '';
  motion.classList.remove('anim-next', 'anim-prev', 'anim-random');
  if (!dir || dir === 'none') return;
  void motion.offsetWidth;
  motion.classList.add(`anim-${dir}`);
}

/* ── FEEDBACK: HAPTICS + SOUND ───────────────────── */
function getAudioContext() {
  if (!audioCtx) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    } catch (error) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(frequency, duration, type = 'sine', volume = .03) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch (error) {
    /* audio is best-effort */
  }
}

function feedback(kind) {
  if (hapticsEnabled && hapticsSupported) {
    const ms = kind === 'shake' ? 24 : kind === 'flip' ? 8 : kind === 'prev' ? 6 : 12;
    try { navigator.vibrate(ms); } catch (error) { /* no-op */ }
  }
  if (!soundEnabled) return;

  if (kind === 'card') playTone(540, .06);
  else if (kind === 'flip') playTone(380, .04, 'triangle', .025);
  else if (kind === 'prev') playTone(300, .04, 'sine', .02);
  else if (kind === 'shake') playTone(700, .09, 'sine', .04);
}

function updateFeedbackSettings() {
  const t = UI[lang];
  $('feedback-label').textContent = t.feedbackTitle;
  $('haptics-label').textContent = t.hapticsLabel;
  $('sound-label').textContent = t.soundLabel;

  const haptics = $('toggle-haptics');
  const sound = $('toggle-sound');
  haptics.checked = hapticsSupported ? hapticsEnabled : false;
  sound.checked = soundEnabled;
  haptics.disabled = !hapticsSupported;
  $('feedback-note').textContent = hapticsSupported ? '' : t.hapticsUnsupported;
}

function updateDraftBanner() {
  const t = UI[lang];
  const banner = $('draft-banner');
  if (!draftActive || !draftMeta) {
    banner.hidden = true;
    return;
  }
  banner.hidden = false;
  $('draft-banner-text').textContent =
    `${t.draftActive}: ${labelFor(CONTEXT_META, draftMeta.context)} / ${labelFor(NICHE_META, draftMeta.niche)}`;
  $('btn-clear-draft').setAttribute('aria-label', t.draftRemove);
}

function clearDraft() {
  localStorage.removeItem('ojinx-draft-pack');
  window.location.href = '/';
}

/* ── PWA INSTALL ─────────────────────────────────── */
function updateInstallUI() {
  const t = UI[lang];
  const button = $('btn-install');
  const note = $('install-note');

  if (isStandalone) {
    button.hidden = true;
    note.hidden = false;
    note.textContent = t.installedNote;
    return;
  }

  if (isIOS) {
    button.hidden = true;
    note.hidden = false;
    note.textContent = t.installNoteIOS;
    return;
  }

  if (deferredInstallPrompt) {
    button.hidden = false;
    button.textContent = t.installBtn;
    note.hidden = true;
    note.textContent = '';
    return;
  }

  button.hidden = true;
  note.hidden = false;
  note.textContent = t.installNoteGeneric;
}

function setupInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallUI();
  });

  $('btn-install').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try { await deferredInstallPrompt.userChoice; } catch (error) { /* no-op */ }
    deferredInstallPrompt = null;
    updateInstallUI();
  });
}

/* ── FLIP ────────────────────────────────────────── */
/* Swap which face is painted so both faces can never overlap, even when a
   browser (notably iOS Safari) ignores backface-visibility. */
function applyFaceVisibility(showBack) {
  $('topic-card').classList.toggle('face-hidden', showBack);
  $('card-back').classList.toggle('face-hidden', !showBack);
  $('topic-card').setAttribute('aria-hidden', showBack ? 'true' : 'false');
  $('card-back').setAttribute('aria-hidden', showBack ? 'false' : 'true');
}

function setFlipped(state, animate = true) {
  const changed = isFlipped !== state;
  isFlipped = state;
  const flipper = $('card-flipper');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  clearTimeout(flipTimer);

  if (changed && animate) feedback('flip');
  $('stage-hint').textContent = state ? UI[lang].stageHintBack : UI[lang].stageHint;

  if (!animate || reduced) {
    if (!animate) {
      flipper.classList.add('no-transition');
      flipper.classList.toggle('flipped', state);
      applyFaceVisibility(state);
      void flipper.offsetWidth;
      flipper.classList.remove('no-transition');
    } else {
      flipper.classList.toggle('flipped', state);
      applyFaceVisibility(state);
    }
    return;
  }

  flipper.classList.toggle('flipped', state);
  // The card is edge-on halfway through the 420ms flip; swap faces there.
  flipTimer = setTimeout(() => applyFaceVisibility(state), 210);
}

function showBack() {
  if (!isFlipped) setFlipped(true);
}

function showFront() {
  if (isFlipped) setFlipped(false);
}

/* ── LANGUAGE ────────────────────────────────────── */
function resetPool() {
  usedEasy = [];
  usedHard = [];
  history = [];
  historyIndex = -1;
  cardSeq = 0;
}

function setLang(nextLang) {
  if (nextLang === lang) return;
  lang = nextLang;
  localStorage.setItem('ojinx-lang', lang);
  ensureSelection();
  resetPool();
  applyUIStrings();
  drawNew('random');
}

function setContext(nextContext) {
  if (nextContext === context) return;
  context = nextContext;
  localStorage.setItem('ojinx-context', context);
  ensureSelection();
  resetPool();
  applyUIStrings();
  drawNew('random');
}

function setNiche(nextNiche) {
  if (nextNiche === niche) return;
  niche = nextNiche;
  localStorage.setItem('ojinx-niche', niche);
  ensureSelection();
  resetPool();
  applyUIStrings();
  drawNew('random');
}

/* ── SHAKE TO RANDOM ─────────────────────────────── */
function onMotion(event) {
  if (!shakeEnabled || isSheetOpen || isTutorialOpen) return;

  const acc = event.accelerationIncludingGravity || event.acceleration;
  if (!acc) return;

  if (lastAcc) {
    const delta =
      Math.abs((acc.x || 0) - lastAcc.x) +
      Math.abs((acc.y || 0) - lastAcc.y) +
      Math.abs((acc.z || 0) - lastAcc.z);

    if (delta > 26 && Date.now() - lastShakeAt > 1200) {
      lastShakeAt = Date.now();
      feedback('shake');
      drawNew('random');
    }
  }

  lastAcc = { x: acc.x || 0, y: acc.y || 0, z: acc.z || 0 };
}

function updateShakeButton() {
  const t = UI[lang];
  const btn = $('btn-shake-toggle');
  btn.disabled = !shakeSupported;
  btn.setAttribute('aria-pressed', String(shakeEnabled));
  btn.textContent = shakeEnabled ? t.shakeOn : t.shakeEnable;
  $('shake-note').textContent = shakeNoteKey
    ? t[shakeNoteKey]
    : (shakeSupported ? '' : t.shakeUnsupported);
}

async function toggleShake() {
  if (!shakeSupported) {
    shakeNoteKey = 'shakeUnsupported';
    updateShakeButton();
    return;
  }

  if (shakeEnabled) {
    window.removeEventListener('devicemotion', onMotion);
    shakeEnabled = false;
    localStorage.setItem('ojinx-shake', '0');
    shakeNoteKey = null;
    updateShakeButton();
    return;
  }

  try {
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      const response = await DeviceMotionEvent.requestPermission();
      if (response !== 'granted') {
        shakeNoteKey = 'shakeDenied';
        updateShakeButton();
        return;
      }
    }

    window.addEventListener('devicemotion', onMotion);
    shakeEnabled = true;
    localStorage.setItem('ojinx-shake', '1');
    shakeNoteKey = null;
    updateShakeButton();
  } catch (err) {
    shakeNoteKey = 'shakeDenied';
    updateShakeButton();
  }
}

function initShake() {
  const pref = localStorage.getItem('ojinx-shake') === '1';
  const needsPermission = typeof DeviceMotionEvent !== 'undefined'
    && typeof DeviceMotionEvent.requestPermission === 'function';

  if (pref && shakeSupported && !needsPermission) {
    window.addEventListener('devicemotion', onMotion);
    shakeEnabled = true;
  }
}

/* ── SETTINGS SHEET ──────────────────────────────── */
function openSettings() {
  if (isSheetOpen || isTutorialOpen) return;
  isSheetOpen = true;

  const sheet = $('settings-sheet');
  const backdrop = $('sheet-backdrop');
  sheet.hidden = false;
  backdrop.hidden = false;
  document.body.classList.add('sheet-open');
  $('btn-settings').setAttribute('aria-expanded', 'true');

  requestAnimationFrame(() => {
    sheet.classList.add('open');
    backdrop.classList.add('show');
  });

  sheet.setAttribute('aria-hidden', 'false');
  $('btn-close-settings').focus({ preventScroll: true });
}

function closeSettings(restoreFocus = true) {
  if (!isSheetOpen) return;
  isSheetOpen = false;

  const sheet = $('settings-sheet');
  const backdrop = $('sheet-backdrop');
  sheet.classList.remove('open');
  backdrop.classList.remove('show');
  $('btn-settings').setAttribute('aria-expanded', 'false');
  sheet.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('sheet-open');

  setTimeout(() => {
    if (isSheetOpen) return;
    sheet.hidden = true;
    backdrop.hidden = true;
  }, 340);

  if (restoreFocus) {
    setTimeout(() => $('btn-settings').focus({ preventScroll: true }), 340);
  }
}

/* ── INTERACTIVE TUTORIAL ────────────────────────── */
function openTutorial() {
  if (isTutorialOpen) return;
  if (isSheetOpen) closeSettings(false);

  isTutorialOpen = true;
  tutorialIndex = 0;

  const overlay = $('tutorial');
  const backdrop = $('tutorial-backdrop');
  overlay.hidden = false;
  backdrop.hidden = false;
  document.body.classList.add('tutorial-open');
  overlay.setAttribute('aria-hidden', 'false');

  renderTutorialStep(0);

  requestAnimationFrame(() => {
    overlay.classList.add('open');
    backdrop.classList.add('show');
  });

  $('btn-close-tutorial').focus({ preventScroll: true });
}

function closeTutorial() {
  if (!isTutorialOpen) return;
  isTutorialOpen = false;

  const overlay = $('tutorial');
  const backdrop = $('tutorial-backdrop');
  overlay.classList.remove('open');
  backdrop.classList.remove('show');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('tutorial-open');

  setTimeout(() => {
    if (isTutorialOpen) return;
    overlay.hidden = true;
    backdrop.hidden = true;
  }, 320);

  setTimeout(() => $('btn-settings').focus({ preventScroll: true }), 320);
}

function applyTutorialFace(showBack) {
  $('demo-front').classList.toggle('face-hidden', showBack);
  $('demo-back').classList.toggle('face-hidden', !showBack);
  $('demo-front').setAttribute('aria-hidden', showBack ? 'true' : 'false');
  $('demo-back').setAttribute('aria-hidden', showBack ? 'false' : 'true');
}

function renderTutorialStep(index) {
  const t = UI[lang];
  const steps = t.tutorialSteps;
  const step = steps[index];
  if (!step) return;

  tutorialIndex = index;

  $('tutorial-step-title').textContent = step.title;
  $('tutorial-step-text').textContent = step.text;
  $('tutorial-arrow').textContent = step.arrow;
  $('tutorial-stage').setAttribute('data-dir', step.dir);

  $('tutorial-progress').innerHTML = steps
    .map((_, i) => `<span class="tut-dot${i === index ? ' active' : ''}"></span>`)
    .join('');

  $('btn-tutorial-back').disabled = index === 0;
  $('btn-tutorial-next').textContent =
    index === steps.length - 1 ? t.tutorialDone : t.tutorialNext;

  const flipper = $('tutorial-flipper');
  const scene = $('tutorial-scene');

  scene.classList.remove('demo-right', 'demo-left', 'demo-shake');
  scene.style.transform = '';

  // Steps 3 and 4 show the flip: up reveals the back, down returns.
  clearTimeout(tutorialFlipTimer);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (step.dir === 'up') {
    flipper.classList.remove('flipped');
    applyTutorialFace(false);
    void flipper.offsetWidth;
    flipper.classList.add('flipped');
    if (reduced) applyTutorialFace(true);
    else tutorialFlipTimer = setTimeout(() => applyTutorialFace(true), 260);
  } else if (step.dir === 'down') {
    flipper.classList.add('flipped');
    applyTutorialFace(true);
    void flipper.offsetWidth;
    flipper.classList.remove('flipped');
    if (reduced) applyTutorialFace(false);
    else tutorialFlipTimer = setTimeout(() => applyTutorialFace(false), 260);
  } else {
    flipper.classList.remove('flipped');
    applyTutorialFace(false);
  }

  if (['right', 'left', 'shake'].includes(step.dir)) {
    void scene.offsetWidth;
    scene.classList.add(`demo-${step.dir}`);
  }
}

function nextTutorial() {
  const steps = UI[lang].tutorialSteps;
  if (tutorialIndex >= steps.length - 1) {
    closeTutorial();
    return;
  }
  renderTutorialStep(tutorialIndex + 1);
}

function prevTutorial() {
  if (tutorialIndex <= 0) return;
  renderTutorialStep(tutorialIndex - 1);
}

/* ── SWIPE GESTURES ──────────────────────────────── */
const zone = $('card-zone');
const motion = $('card-motion');
let drag = null;

zone.addEventListener('pointerdown', (event) => {
  if (event.button != null && event.button !== 0) return;
  drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
  try { zone.setPointerCapture(event.pointerId); } catch (err) { /* no-op */ }
  motion.classList.add('dragging');
});

zone.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const tx = horizontal ? dx : dx * 0.25;
  const ty = horizontal ? dy * 0.2 : dy;
  motion.style.transform = `translate(${tx}px, ${ty}px) rotate(${tx * 0.015}deg)`;
});

function endDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;

  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  drag = null;

  motion.classList.remove('dragging');
  motion.style.transform = '';
  try { zone.releasePointerCapture(event.pointerId); } catch (err) { /* no-op */ }

  const adx = Math.abs(dx);
  const ady = Math.abs(dy);

  if (adx > ady) {
    if (adx < 46) return;
    if (dx > 0) drawNew('next');
    else prevCard();
  } else {
    if (ady < 40) return;
    if (dy < 0) showBack();
    else showFront();
  }
}

zone.addEventListener('pointerup', endDrag);
zone.addEventListener('pointercancel', endDrag);

motion.addEventListener('animationend', () => {
  motion.classList.remove('anim-next', 'anim-prev', 'anim-random');
});

/* ── TUTORIAL TOUCH DEMO ─────────────────────────── */
const tutStage = $('tutorial-stage');
const tutScene = $('tutorial-scene');
let tutDrag = null;

tutStage.addEventListener('pointerdown', (event) => {
  if (!isTutorialOpen) return;
  if (event.button != null && event.button !== 0) return;
  tutDrag = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
  tutScene.classList.remove('demo-right', 'demo-left', 'demo-shake');
  tutScene.style.transform = '';
  try { tutStage.setPointerCapture(event.pointerId); } catch (err) { /* no-op */ }
});

tutStage.addEventListener('pointermove', (event) => {
  if (!tutDrag || event.pointerId !== tutDrag.id) return;
  const dx = event.clientX - tutDrag.x;
  const dy = event.clientY - tutDrag.y;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) tutDrag.moved = true;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const tx = horizontal ? dx : dx * 0.25;
  const ty = horizontal ? dy * 0.2 : dy;
  tutScene.style.transform = `translate(${tx}px, ${ty}px) rotate(${tx * 0.02}deg)`;
});

function endTutorialDrag(event) {
  if (!tutDrag || event.pointerId !== tutDrag.id) return;

  const dx = event.clientX - tutDrag.x;
  const dy = event.clientY - tutDrag.y;
  const wasMoved = tutDrag.moved;
  tutDrag = null;

  tutScene.style.transform = '';
  try { tutStage.releasePointerCapture(event.pointerId); } catch (err) { /* no-op */ }

  const step = UI[lang].tutorialSteps[tutorialIndex];
  if (!step) return;

  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  let matched = false;

  if (step.dir === 'right') matched = adx > 40 && adx > ady && dx > 0;
  else if (step.dir === 'left') matched = adx > 40 && adx > ady && dx < 0;
  else if (step.dir === 'up') matched = ady > 40 && ady > adx && dy < 0;
  else if (step.dir === 'down') matched = ady > 40 && ady > adx && dy > 0;
  else if (step.dir === 'shake') {
    if (!wasMoved) nextTutorial();
    return;
  }

  if (matched) {
    nextTutorial();
  } else if (!wasMoved) {
    // Tapping the demo replays its animation.
    renderTutorialStep(tutorialIndex);
  }
}

tutStage.addEventListener('pointerup', endTutorialDrag);
tutStage.addEventListener('pointercancel', endTutorialDrag);

tutScene.addEventListener('animationend', () => {
  tutScene.classList.remove('demo-right', 'demo-left', 'demo-shake');
});

/* ── KEYBOARD ────────────────────────────────────── */
document.addEventListener('keydown', (event) => {
  if (isTutorialOpen) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeTutorial();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextTutorial();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prevTutorial();
    }
    return;
  }

  if (event.key === 'Escape' && isSheetOpen) {
    event.preventDefault();
    closeSettings();
    return;
  }
  if (isSheetOpen) return;

  const tag = event.target.tagName;
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) return;

  switch (event.key) {
    case 'ArrowRight':
      event.preventDefault();
      drawNew('next');
      break;
    case 'ArrowLeft':
      event.preventDefault();
      prevCard();
      break;
    case 'ArrowUp':
      event.preventDefault();
      showBack();
      break;
    case 'ArrowDown':
      event.preventDefault();
      showFront();
      break;
    case ' ':
    case 'Enter':
      event.preventDefault();
      drawNew('next');
      break;
  }
});

/* ── WIRE UP ─────────────────────────────────────── */
$('btn-generate').addEventListener('click', () => drawNew('next'));
$('btn-settings').addEventListener('click', openSettings);
$('btn-close-settings').addEventListener('click', closeSettings);
$('sheet-backdrop').addEventListener('click', closeSettings);
$('btn-lang-en').addEventListener('click', () => setLang('en'));
$('btn-lang-id').addEventListener('click', () => setLang('id'));
$('context-select').addEventListener('change', (event) => setContext(event.target.value));
$('niche-select').addEventListener('change', (event) => setNiche(event.target.value));
$('btn-shake-toggle').addEventListener('click', toggleShake);
$('btn-open-tutorial').addEventListener('click', openTutorial);
$('btn-close-tutorial').addEventListener('click', closeTutorial);
$('tutorial-backdrop').addEventListener('click', closeTutorial);
$('btn-tutorial-back').addEventListener('click', prevTutorial);
$('btn-tutorial-next').addEventListener('click', nextTutorial);

$('toggle-haptics').addEventListener('change', (event) => {
  hapticsEnabled = event.target.checked;
  localStorage.setItem('ojinx-haptics', hapticsEnabled ? '1' : '0');
  if (hapticsEnabled && hapticsSupported) navigator.vibrate(10);
});

$('toggle-sound').addEventListener('change', (event) => {
  soundEnabled = event.target.checked;
  localStorage.setItem('ojinx-sound', soundEnabled ? '1' : '0');
  if (soundEnabled) playTone(540, .07);
});

$('btn-clear-draft').addEventListener('click', clearDraft);

/* Unlock audio on the first user gesture if sound is enabled. */
document.addEventListener('pointerdown', () => {
  if (soundEnabled) getAudioContext();
}, { once: true });
document.addEventListener('keydown', () => {
  if (soundEnabled) getAudioContext();
}, { once: true });

/* ── INIT ────────────────────────────────────────── */
ensureSelection();
localStorage.setItem('ojinx-lang', lang);
localStorage.setItem('ojinx-context', context);
localStorage.setItem('ojinx-niche', niche);
syncHeaderHeight();
setupInstall();
initShake();
applyUIStrings();
drawNew('none');

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
