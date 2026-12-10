import './style.css';
import { topics as topicsEN } from './topics-en.js';
import { topics as topicsID } from './topics-id.js';

/* ── STATE ───────────────────────────────────────── */
let lang       = localStorage.getItem('ojinx-lang') || 'en';
let colorMode  = 'random'; // 'pink' | 'yellow' | 'random'
let usedEasy   = [];
let usedHard   = [];
let shownCount = 0;

/* ── UI STRINGS ──────────────────────────────────── */
const UI = {
  en: {
    tagline:       'Guess how others think · Match to score · Jinx to win big',
    genBtn:        '✦ New Topic Card',
    diffLabel:     'Difficulty:',
    pink:          'Hard',
    yellow:        'Easy',
    random:        'Mix',
    hardBadge:     '🌶 Hard',
    easyBadge:     '⭐ Easy',
    cardOf:        'Card',
    of:            'of',
    howTitle:      '🃏 How to Play OJinx',
    step1t:        'Draw a topic card.',
    step1:         'Read the category aloud to all players.',
    step2t:        'Write 3 answers',
    step2:         'on your personal board — secretly!',
    step3t:        'Reveal together.',
    step3:         'Compare your answers with everyone else.',
    step4t:        'Match = points.',
    step4:         'Match at least one other player to score.',
    step5t:        'Jinx bonus!',
    step5:         'Match exactly one person for a Jinx & bonus points.',
    step6t:        'Most points wins',
    step6:         'after all cards are played. Good luck!',
    chip1: '👥 3+ Players', chip2: '🎂 Ages 10+', chip3: '⏱ 30–45 min',
    chip4: '🃏 200 Topic Cards', chip5: '📋 7 Boards & Markers',
    legendHard:    'Pink = Harder', legendEasy:    'Yellow = Easier',
    footer:        'OJinx · The Social Prediction Game · Ages 10+ · 3+ Players',
    ariaCard:      'Topic card',
    ariaNew:       'Generate a new topic card',
    ariaLang:      'Language selector',
    ariaDiff:      'Difficulty preference',
    announceNew:   'New topic card:',
    jinxoKicker:   'The game behind OJinx',
    jinxoSub:      'Time to Sync or Sink',
    jinxoDesc:     'JinxO is a competitive word-association party game. Write answers that match the group to score — match exactly one other player for a JinxO bonus. This generator is a free companion for drawing extra topic cards.',
    jinxoPlayers:  'Players',
    jinxoAge:      'Ages',
    jinxoTime:     'Play time',
    jinxoBuy:      'Buy JinxO',
    jinxoRetailers:'Find a retailer',
    jinxoCredits:  'Designed by Martin Ang · Published by Tabletoys Games · Art by UNTAI Studio',
  },
  id: {
    tagline:       'Tebak pikiran orang lain · Cocok untuk poin · Jinx untuk menang besar',
    genBtn:        '✦ Kartu Topik Baru',
    diffLabel:     'Tingkat:',
    pink:          'Susah',
    yellow:        'Mudah',
    random:        'Acak',
    hardBadge:     '🌶 Susah',
    easyBadge:     '⭐ Mudah',
    cardOf:        'Kartu',
    of:            'dari',
    howTitle:      '🃏 Cara Main OJinx',
    step1t:        'Ambil kartu topik.',
    step1:         'Bacakan kategori dengan keras kepada semua pemain.',
    step2t:        'Tulis 3 jawaban',
    step2:         'di papan pribadimu — secara rahasia!',
    step3t:        'Ungkap bersama.',
    step3:         'Bandingkan jawabanmu dengan semua orang.',
    step4t:        'Cocok = poin.',
    step4:         'Cocok dengan minimal satu pemain lain untuk mendapat poin.',
    step5t:        'Bonus Jinx!',
    step5:         'Cocok dengan tepat satu orang untuk Jinx & poin bonus.',
    step6t:        'Poin terbanyak menang',
    step6:         'setelah semua kartu dimainkan. Semoga beruntung!',
    chip1: '👥 3+ Pemain', chip2: '🎂 Usia 10+', chip3: '⏱ 30–45 menit',
    chip4: '🃏 200 Kartu Topik', chip5: '📋 7 Papan & Spidol',
    legendHard:    'Pink = Lebih Susah', legendEasy:    'Kuning = Lebih Mudah',
    footer:        'OJinx · Permainan Prediksi Sosial · Usia 10+ · 3+ Pemain',
    ariaCard:      'Kartu topik',
    ariaNew:       'Buat kartu topik baru',
    ariaLang:      'Pemilih bahasa',
    ariaDiff:      'Preferensi tingkat kesulitan',
    announceNew:   'Kartu topik baru:',
    jinxoKicker:   'Game di balik OJinx',
    jinxoSub:      'Time to Sync or Sink',
    jinxoDesc:     'JinxO adalah game pesta asosiasi kata yang kompetitif. Tulis jawaban yang cocok dengan grup untuk mendapat poin — cocok dengan tepat satu pemain lain untuk bonus JinxO. Generator ini adalah pendamping gratis untuk menarik kartu topik tambahan.',
    jinxoPlayers:  'Pemain',
    jinxoAge:      'Usia',
    jinxoTime:     'Durasi',
    jinxoBuy:      'Beli JinxO',
    jinxoRetailers:'Cari retailer',
    jinxoCredits:  'Dirancang oleh Martin Ang · Diterbitkan oleh Tabletoys Games · Ilustrasi oleh UNTAI Studio',
  },
};

/* ── HELPERS ─────────────────────────────────────── */
function currentTopics() {
  return lang === 'en' ? topicsEN : topicsID;
}

function totalCount() {
  const t = currentTopics();
  return t.easy.length + t.hard.length;
}

function pickFrom(arr, used) {
  if (used.length >= arr.length) used.length = 0;
  const available = arr.reduce((acc, _, i) => {
    if (!used.includes(i)) acc.push(i);
    return acc;
  }, []);
  const idx = available[Math.floor(Math.random() * available.length)];
  used.push(idx);
  return arr[idx];
}

function resolveColor() {
  if (colorMode === 'random') return Math.random() < 0.5 ? 'pink' : 'yellow';
  return colorMode;
}

/* ── RENDER UI TEXT ──────────────────────────────── */
function applyUIStrings() {
  const t = UI[lang];
  document.documentElement.lang = lang;

  // Header
  document.querySelector('.tagline').textContent = t.tagline;
  document.getElementById('btn-lang-en').setAttribute('aria-label', 'Switch to English');
  document.getElementById('btn-lang-id').setAttribute('aria-label', 'Ganti ke Bahasa Indonesia');
  document.getElementById('btn-lang-en').classList.toggle('active', lang === 'en');
  document.getElementById('btn-lang-id').classList.toggle('active', lang === 'id');

  // Controls
  document.getElementById('btn-generate').innerHTML = `<span aria-hidden="true">✦</span> ${t.genBtn.replace('✦ ', '')}`;
  document.getElementById('btn-generate').setAttribute('aria-label', t.ariaNew);
  document.querySelector('.diff-label').textContent = t.diffLabel;
  document.getElementById('btn-pink').textContent   = t.pink;
  document.getElementById('btn-yellow').textContent = t.yellow;
  document.getElementById('btn-random').textContent = t.random;
  document.querySelector('.diff-toggle-row').setAttribute('aria-label', t.ariaDiff);
  document.getElementById('total-count').textContent = totalCount();

  // Legend
  document.querySelector('.legend-item.pink span:last-child').textContent = t.legendHard;
  document.querySelector('.legend-item.yellow span:last-child').textContent = t.legendEasy;

  // Card badge
  const card = document.getElementById('topic-card');
  const isPink = card.classList.contains('pink');
  document.getElementById('card-badge').textContent = isPink ? t.hardBadge : t.easyBadge;

  // How to play
  document.getElementById('how-title').textContent = t.howTitle;
  const steps = [
    [t.step1t, t.step1], [t.step2t, t.step2], [t.step3t, t.step3],
    [t.step4t, t.step4], [t.step5t, t.step5], [t.step6t, t.step6],
  ];
  document.querySelectorAll('.step-text').forEach((el, i) => {
    el.innerHTML = `<strong>${steps[i][0]}</strong> ${steps[i][1]}`;
  });
  const chips = ['chip1','chip2','chip3','chip4','chip5'];
  chips.forEach(c => {
    document.getElementById(c).textContent = t[c];
  });

  // JinxO info section
  document.getElementById('jinxo-kicker').textContent  = t.jinxoKicker;
  document.getElementById('jinxo-sub').textContent     = t.jinxoSub;
  document.getElementById('jinxo-desc').textContent    = t.jinxoDesc;
  document.getElementById('jinxo-players-label').textContent = t.jinxoPlayers;
  document.getElementById('jinxo-age-label').textContent     = t.jinxoAge;
  document.getElementById('jinxo-time-label').textContent    = t.jinxoTime;
  document.getElementById('jinxo-buy').textContent       = t.jinxoBuy;
  document.getElementById('jinxo-retailers').textContent = t.jinxoRetailers;
  document.getElementById('jinxo-credits').textContent   = t.jinxoCredits;

  // Footer
  document.querySelector('footer p').textContent = t.footer;
}

/* ── CARD GENERATION ─────────────────────────────── */
function generateCard() {
  const flipper = document.getElementById('card-flipper');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduced) {
    flipper.classList.add('flipping');
    setTimeout(applyNewCard, 120);
    setTimeout(() => flipper.classList.remove('flipping'), 250);
  } else {
    applyNewCard();
  }
}

function applyNewCard() {
  const t = UI[lang];
  const color = resolveColor();
  const topics = currentTopics();
  const text = color === 'pink'
    ? pickFrom(topics.hard, usedHard)
    : pickFrom(topics.easy, usedEasy);

  shownCount++;

  const card    = document.getElementById('topic-card');
  const textEl  = document.getElementById('card-topic-text');
  const badgeEl = document.getElementById('card-badge');
  const numEl   = document.getElementById('card-num');
  const liveEl  = document.getElementById('live-region');
  const countEl = document.getElementById('shown-count');

  card.className = `topic-card ${color}`;
  textEl.textContent  = text;
  badgeEl.textContent = color === 'pink' ? t.hardBadge : t.easyBadge;
  numEl.textContent   = `#${shownCount}`;
  countEl.textContent = shownCount;

  liveEl.textContent  = `${t.announceNew} ${text}`;
  document.querySelector('.card-scene')
    .setAttribute('aria-label', `${t.ariaCard}: ${text}`);
}

/* ── DIFFICULTY TOGGLE ───────────────────────────── */
function setColorMode(mode) {
  colorMode = mode;
  ['pink','yellow','random'].forEach(m => {
    const btn = document.getElementById(`btn-${m}`);
    btn.classList.remove('active','pink','yellow','random');
    btn.setAttribute('aria-pressed', 'false');
  });
  const active = document.getElementById(`btn-${mode}`);
  active.classList.add('active', mode);
  active.setAttribute('aria-pressed', 'true');
}

/* ── LANGUAGE TOGGLE ─────────────────────────────── */
function setLang(l) {
  lang = l;
  localStorage.setItem('ojinx-lang', l);
  usedEasy = []; usedHard = [];
  applyUIStrings();
  // Refresh the visible card text to match new language
  applyNewCard();
  shownCount = Math.max(0, shownCount - 1); // undo the extra increment
  document.getElementById('shown-count').textContent = shownCount;
}

/* ── KEYBOARD SHORTCUT ───────────────────────────── */
document.addEventListener('keydown', e => {
  if (['INPUT','BUTTON','TEXTAREA','SELECT'].includes(e.target.tagName)) return;
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    generateCard();
  }
});

/* ── INIT ────────────────────────────────────────── */
// Wire up buttons
document.getElementById('btn-generate').addEventListener('click', generateCard);
document.getElementById('btn-lang-en').addEventListener('click', () => setLang('en'));
document.getElementById('btn-lang-id').addEventListener('click', () => setLang('id'));
document.getElementById('btn-pink').addEventListener('click',   () => setColorMode('pink'));
document.getElementById('btn-yellow').addEventListener('click', () => setColorMode('yellow'));
document.getElementById('btn-random').addEventListener('click', () => setColorMode('random'));

// Set initial active state on random
document.getElementById('btn-random').classList.add('active','random');
document.getElementById('btn-random').setAttribute('aria-pressed','true');

// Apply language strings + render first card
applyUIStrings();
applyNewCard();
shownCount = 1;
document.getElementById('shown-count').textContent = 1;
document.getElementById('total-count').textContent = totalCount();
