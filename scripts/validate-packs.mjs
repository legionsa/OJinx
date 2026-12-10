import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';

const ROOT = path.resolve('.');
const DATA_DIR = path.join(ROOT, 'src/data');
const CONTEXTS_FILE = path.join(DATA_DIR, 'contexts.json');
const SCHEMA_FILE = path.join(ROOT, 'schema/topic-pack.schema.json');
const INDEX_FILE = path.join(ROOT, 'src/generated/pack-index.json');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function extractQuestions(pack) {
  if (Array.isArray(pack.cards)) {
    return {
      easy: pack.cards.map((card) => card.easy),
      hard: pack.cards.map((card) => card.hard),
      cardCount: pack.cards.length,
    };
  }
  return {
    easy: Array.isArray(pack.easy) ? pack.easy : [],
    hard: Array.isArray(pack.hard) ? pack.hard : [],
    cardCount: Math.max(
      Array.isArray(pack.easy) ? pack.easy.length : 0,
      Array.isArray(pack.hard) ? pack.hard.length : 0,
    ),
  };
}

const errors = [];
const warnings = [];

let contexts;
try {
  contexts = readJson(CONTEXTS_FILE);
} catch (error) {
  console.error(`✖ Could not read contexts.json: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(contexts.contexts) || !Array.isArray(contexts.niches)) {
  errors.push('contexts.json must contain "contexts" and "niches" arrays.');
}

const contextIds = new Set((contexts.contexts || []).map((item) => item.id));
const nicheIds = new Set((contexts.niches || []).map((item) => item.id));

let schema;
try {
  schema = readJson(SCHEMA_FILE);
} catch (error) {
  console.error(`✖ Could not read schema: ${error.message}`);
  process.exit(1);
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);

const files = walk(DATA_DIR)
  .filter((file) => file.endsWith('.json') && path.basename(file) !== 'contexts.json')
  .sort();

const seenKeys = new Map();
let totalCards = 0;
let totalQuestions = 0;
let validPacks = 0;

for (const file of files) {
  const name = rel(file);
  let raw;

  try {
    raw = readJson(file);
  } catch (error) {
    errors.push(`${name}: invalid JSON (${error.message})`);
    continue;
  }

  if (!validate(raw)) {
    for (const issue of validate.errors || []) {
      errors.push(`${name} ${issue.instancePath || '/'}: ${issue.message}`);
    }
    continue;
  }

  const key = `${raw.language}/${raw.context}/${raw.niche}`;
  if (seenKeys.has(key)) {
    errors.push(`${name}: duplicate pack "${key}" (also in ${seenKeys.get(key)})`);
    continue;
  }
  seenKeys.set(key, name);

  if (!contextIds.has(raw.context)) {
    errors.push(`${name}: unknown context "${raw.context}" (add it to src/data/contexts.json)`);
  }
  if (!nicheIds.has(raw.niche)) {
    warnings.push(`${name}: niche "${raw.niche}" has no label in contexts.json yet.`);
  }

  const expected = `src/data/${raw.language}/${raw.context}/${raw.niche}.json`;
  if (name !== expected) {
    warnings.push(`${name}: conventional path is ${expected}`);
  }

  const { easy, hard, cardCount } = extractQuestions(raw);
  const easySet = new Set();
  const hardSet = new Set();

  easy.forEach((text, index) => {
    if (typeof text !== 'string' || !text.trim()) {
      errors.push(`${name}: empty easy prompt at card ${index + 1}`);
      return;
    }
    if (easySet.has(text.trim().toLowerCase())) {
      warnings.push(`${name}: duplicate easy prompt at card ${index + 1}`);
    }
    easySet.add(text.trim().toLowerCase());
    if (text.length > 100) warnings.push(`${name}: long easy prompt at card ${index + 1}`);
  });

  hard.forEach((text, index) => {
    if (typeof text !== 'string' || !text.trim()) {
      errors.push(`${name}: empty hard prompt at card ${index + 1}`);
      return;
    }
    if (hardSet.has(text.trim().toLowerCase())) {
      warnings.push(`${name}: duplicate hard prompt at card ${index + 1}`);
    }
    hardSet.add(text.trim().toLowerCase());
    if (text.length > 100) warnings.push(`${name}: long hard prompt at card ${index + 1}`);
  });

  if (cardCount < 5) warnings.push(`${name}: only ${cardCount} cards (5+ recommended)`);
  if (cardCount > 500) warnings.push(`${name}: ${cardCount} cards is very large`);

  totalCards += cardCount;
  totalQuestions += easy.length + hard.length;
  validPacks++;
}

/* Ensure the generated lazy-load index matches the current data files. */
try {
  const index = readJson(INDEX_FILE);
  const indexed = new Set((index.packs || []).map((pack) => `${pack.language}/${pack.context}/${pack.niche}`));
  const current = new Set(seenKeys.keys());
  const missing = [...current].filter((key) => !indexed.has(key));
  const stale = [...indexed].filter((key) => !current.has(key));
  if (missing.length || stale.length) {
    errors.push('src/generated/pack-index.json is stale; run "npm run packs:index".');
  }
} catch (error) {
  errors.push(`Could not read the pack index: ${error.message}. Run "npm run packs:index".`);
}

for (const warning of [...new Set(warnings)]) console.warn(`⚠ ${warning}`);
for (const error of [...new Set(errors)]) console.error(`✖ ${error}`);

console.log('');
console.log(`Packs:   ${validPacks}`);
console.log(`Cards:   ${totalCards}`);
console.log(`Prompts: ${totalQuestions}`);
console.log(`Warnings: ${new Set(warnings).size}   Errors: ${new Set(errors).size}`);

if (errors.length) process.exit(1);
console.log('✓ Question packs are valid.');
