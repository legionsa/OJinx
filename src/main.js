import './style.css';
import { topics as topicsEN } from './topics-en.js';
import { topics as topicsID } from './topics-id.js';

/* ── STATE ───────────────────────────────────────── */
let lang       = localStorage.getItem('ojinx-lang') || 'en';
let colorMode  = localStorage.getItem('ojinx-color') || 'random';
let usedEasy   = [];
let usedHard   = [];
let history    = [];
let historyIndex = -1;
let cardSeq    = 0;
let isFlipped  = false;
let isSheetOpen = false;
let isTutorialOpen = false;
let tutorialIndex = 0;
let shakeEnabled = false;
let shakeNoteKey = null;
let lastShakeAt = 0;
let lastAcc     = null;

const shakeSupported = typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
const $ = (id) => document.getElementById(id);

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
    tagline:        'Guess how others think · Match to score · Jinx to win big',
    genBtn:         'New Topic Card',
    settingsTitle:  'Settings',
    settingsClose:  'Close settings',
    diffLabel:      'Difficulty',
    diffNote:       'Pink = harder · Yellow = easier',
    langLabel:      'Language',
    gesturesTitle:  'Gestures',
    pink:           'Hard',
    yellow:         'Easy',
    random:         'Mix',
    hardBadge:      '🌶 Hard',
    easyBadge:      '⭐ Easy',
    backKicker:     'How to play',
    backHint:       'Match the group to score. Match exactly one other player for a JinxO bonus.',
    stageHint:      'Swipe right for a new card · left for the previous one · up to flip',
    gestureNext:    'Swipe right — new topic',
    gesturePrev:    'Swipe left — previous topic',
    gestureFlip:    'Swipe up — see the back of the card',
    gestureUnflip:  'Swipe down — return to the front',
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
    tutorialDemoHint:  'Match answers with the group to score.',
    tutorialSteps: [
      { dir: 'right', arrow: '→', title: 'Swipe right', text: 'Swipe right to draw a new topic card.' },
      { dir: 'left',  arrow: '←', title: 'Swipe left',  text: 'Swipe left to go back to the previous card.' },
      { dir: 'up',    arrow: '↑', title: 'Swipe up',    text: 'Swipe up to see the back of the card.' },
      { dir: 'down',  arrow: '↓', title: 'Swipe down',  text: 'Swipe down to return to the front.' },
      { dir: 'shake', arrow: '⇄', title: 'Shake',       text: 'Shake your phone for a random topic. Turn it on in Settings.' },
    ],
    jinxoKicker:    'The game behind OJinx',
    jinxoSub:       'Time to Sync or Sink',
    jinxoDesc:      'JinxO is a competitive word-association party game. Write answers that match the group to score — match exactly one other player for a JinxO bonus. This generator is a free companion for drawing extra topic cards.',
    jinxoPlayers:   'Players',
    jinxoAge:       'Ages',
    jinxoTime:      'Play time',
    jinxoBuy:       'Buy JinxO',
    jinxoRetailers: 'Find a retailer',
    jinxoCredits:   'Designed by Martin Ang · Published by Tabletoys Games · Art by UNTAI Studio',
  },
  id: {
    tagline:        'Tebak pikiran orang lain · Cocok untuk poin · Jinx untuk menang besar',
    genBtn:         'Kartu Topik Baru',
    settingsTitle:  'Pengaturan',
    settingsClose:  'Tutup pengaturan',
    diffLabel:      'Tingkat',
    diffNote:       'Pink = lebih susah · Kuning = lebih mudah',
    langLabel:      'Bahasa',
    gesturesTitle:  'Cara main',
    pink:           'Susah',
    yellow:         'Mudah',
    random:         'Acak',
    hardBadge:      '🌶 Susah',
    easyBadge:      '⭐ Mudah',
    backKicker:     'Cara main',
    backHint:       'Cocokkan jawaban dengan grup untuk dapat poin. Cocok dengan tepat satu pemain lain untuk bonus JinxO.',
    stageHint:      'Geser kanan untuk kartu baru · kiri untuk sebelumnya · atas untuk membalik',
    gestureNext:    'Geser ke kanan — topik baru',
    gesturePrev:    'Geser ke kiri — topik sebelumnya',
    gestureFlip:    'Geser ke atas — lihat balik kartu',
    gestureUnflip:  'Geser ke bawah — kembali ke depan',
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
    tutorialDemoHint:  'Cocokkan jawaban dengan grup untuk dapat poin.',
    tutorialSteps: [
      { dir: 'right', arrow: '→', title: 'Geser kanan', text: 'Geser ke kanan untuk menarik kartu topik baru.' },
      { dir: 'left',  arrow: '←', title: 'Geser kiri',  text: 'Geser ke kiri untuk kembali ke kartu sebelumnya.' },
      { dir: 'up',    arrow: '↑', title: 'Geser atas',  text: 'Geser ke atas untuk melihat balik kartu.' },
      { dir: 'down',  arrow: '↓', title: 'Geser bawah', text: 'Geser ke bawah untuk kembali ke depan.' },
      { dir: 'shake', arrow: '⇄', title: 'Goyangkan',   text: 'Goyangkan HP untuk topik acak. Aktifkan dulu di Pengaturan.' },
    ],
    jinxoKicker:    'Game di balik OJinx',
    jinxoSub:       'Time to Sync or Sink',
    jinxoDesc:      'JinxO adalah game pesta asosiasi kata yang kompetitif. Tulis jawaban yang cocok dengan grup untuk mendapat poin — cocok dengan tepat satu pemain lain untuk bonus JinxO. Generator ini adalah pendamping gratis untuk menarik kartu topik tambahan.',
    jinxoPlayers:   'Pemain',
    jinxoAge:       'Usia',
    jinxoTime:      'Durasi',
    jinxoBuy:       'Beli JinxO',
    jinxoRetailers: 'Cari retailer',
    jinxoCredits:   'Dirancang oleh Martin Ang · Diterbitkan oleh Tabletoys Games · Ilustrasi oleh UNTAI Studio',
  },
};

/* ── HELPERS ─────────────────────────────────────── */
function currentTopics() {
  return lang === 'en' ? topicsEN : topicsID;
}

function resolveColor() {
  if (colorMode === 'random') return Math.random() < 0.5 ? 'pink' : 'yellow';
  return colorMode;
}

function pickFrom(arr, used) {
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
function applyUIStrings() {
  const t = UI[lang];
  document.documentElement.lang = lang;

  $('tagline').textContent = t.tagline;
  $('btn-generate').innerHTML = `<span aria-hidden="true">✦</span> ${t.genBtn}`;
  $('btn-generate').setAttribute('aria-label', t.ariaNew);
  $('btn-settings').setAttribute('aria-label', t.ariaSettings);

  // Settings sheet
  $('settings-title').textContent = t.settingsTitle;
  $('btn-close-settings').setAttribute('aria-label', t.settingsClose);
  $('diff-label').textContent = t.diffLabel;
  $('diff-note').textContent = t.diffNote;
  $('btn-pink').textContent = t.pink;
  $('btn-yellow').textContent = t.yellow;
  $('btn-random').textContent = t.random;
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
  $('demo-back-hint').textContent = t.tutorialDemoHint;
  $('demo-back-kicker').textContent = t.backKicker;
  $('demo-badge').textContent = t.hardBadge;
  $('demo-back-badge').textContent = t.hardBadge;

  // Card back
  $('back-kicker').textContent = t.backKicker;
  $('back-hint').textContent = t.backHint;
  $('back-gestures').setAttribute('aria-label', t.gesturesTitle);
  $('back-gestures').innerHTML = [
    t.gestureNext, t.gesturePrev, t.gestureFlip, t.gestureShake,
  ].map((line) => `<li>${line}</li>`).join('');

  // Stage hint
  $('stage-hint').textContent = t.stageHint;

  // Language toggle
  [['en', 'btn-lang-en'], ['id', 'btn-lang-id']].forEach(([code, id]) => {
    const btn = $(id);
    btn.classList.toggle('active', lang === code);
    btn.setAttribute('aria-pressed', String(lang === code));
  });

  updateDiffButtons();
  updateShakeButton();

  // JinxO info section
  $('jinxo-kicker').textContent = t.jinxoKicker;
  $('jinxo-sub').textContent = t.jinxoSub;
  $('jinxo-desc').textContent = t.jinxoDesc;
  $('jinxo-players-label').textContent = t.jinxoPlayers;
  $('jinxo-age-label').textContent = t.jinxoAge;
  $('jinxo-time-label').textContent = t.jinxoTime;
  $('jinxo-buy').textContent = t.jinxoBuy;
  $('jinxo-retailers').textContent = t.jinxoRetailers;
  $('jinxo-credits').textContent = t.jinxoCredits;

  // Refresh the open tutorial in the new language
  if (isTutorialOpen) renderTutorialStep(tutorialIndex);

  // Footer
  document.querySelector('footer p').textContent = t.footer;
}

/* ── CARD RENDERING ──────────────────────────────── */
function drawNew(anim = 'next') {
  const color = resolveColor();
  const topics = currentTopics();
  const text = color === 'pink'
    ? pickFrom(topics.hard, usedHard)
    : pickFrom(topics.easy, usedEasy);

  cardSeq++;
  history = history.slice(0, historyIndex + 1);
  history.push({ text, color, num: cardSeq });
  historyIndex = history.length - 1;

  renderCard(anim);
}

function prevCard() {
  if (historyIndex <= 0) return;
  historyIndex--;
  renderCard('prev');
}

function renderCard(anim) {
  const card = history[historyIndex];
  if (!card) return;

  setFlipped(false, false);

  const front = $('topic-card');
  const back = $('card-back');
  [front, back].forEach((el) => {
    el.classList.remove('pink', 'yellow');
    el.classList.add(card.color);
  });

  const t = UI[lang];
  const badge = card.color === 'pink' ? t.hardBadge : t.easyBadge;

  $('card-topic-text').textContent = card.text;
  $('card-badge').textContent = badge;
  $('card-back-badge').textContent = badge;
  $('card-num').textContent = `#${card.num}`;
  $('card-back-num').textContent = `#${card.num}`;
  $('live-region').textContent = `${t.announceNew} ${card.text}`;
  $('card-zone').setAttribute('aria-label', `${t.ariaCard}: ${card.text}`);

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

/* ── FLIP ────────────────────────────────────────── */
function setFlipped(state, animate = true) {
  isFlipped = state;
  const flipper = $('card-flipper');

  if (!animate) flipper.classList.add('no-transition');
  flipper.classList.toggle('flipped', state);
  $('topic-card').setAttribute('aria-hidden', state ? 'true' : 'false');
  $('card-back').setAttribute('aria-hidden', state ? 'false' : 'true');

  if (!animate) {
    void flipper.offsetWidth;
    flipper.classList.remove('no-transition');
  }
}

function showBack() {
  if (!isFlipped) setFlipped(true);
}

function showFront() {
  if (isFlipped) setFlipped(false);
}

/* ── DIFFICULTY + LANGUAGE ───────────────────────── */
function updateDiffButtons() {
  ['pink', 'yellow', 'random'].forEach((mode) => {
    const btn = $(`btn-${mode}`);
    if (!btn) return;
    const active = mode === colorMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function setColorMode(mode) {
  colorMode = mode;
  localStorage.setItem('ojinx-color', mode);
  updateDiffButtons();
  history = [];
  historyIndex = -1;
  cardSeq = 0;
  drawNew('random');
}

function setLang(nextLang) {
  lang = nextLang;
  localStorage.setItem('ojinx-lang', nextLang);
  usedEasy = [];
  usedHard = [];
  history = [];
  historyIndex = -1;
  cardSeq = 0;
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
  if (step.dir === 'up') {
    flipper.classList.remove('flipped');
    void flipper.offsetWidth;
    flipper.classList.add('flipped');
  } else if (step.dir === 'down') {
    flipper.classList.add('flipped');
    void flipper.offsetWidth;
    flipper.classList.remove('flipped');
  } else {
    flipper.classList.remove('flipped');
  }
  $('demo-front').setAttribute('aria-hidden', step.dir === 'up' ? 'true' : 'false');
  $('demo-back').setAttribute('aria-hidden', step.dir === 'up' ? 'false' : 'true');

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
$('btn-pink').addEventListener('click', () => setColorMode('pink'));
$('btn-yellow').addEventListener('click', () => setColorMode('yellow'));
$('btn-random').addEventListener('click', () => setColorMode('random'));
$('btn-lang-en').addEventListener('click', () => setLang('en'));
$('btn-lang-id').addEventListener('click', () => setLang('id'));
$('btn-shake-toggle').addEventListener('click', toggleShake);
$('btn-open-tutorial').addEventListener('click', openTutorial);
$('btn-close-tutorial').addEventListener('click', closeTutorial);
$('tutorial-backdrop').addEventListener('click', closeTutorial);
$('btn-tutorial-back').addEventListener('click', prevTutorial);
$('btn-tutorial-next').addEventListener('click', nextTutorial);

/* ── INIT ────────────────────────────────────────── */
syncHeaderHeight();
initShake();
applyUIStrings();
drawNew('none');
