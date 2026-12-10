import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve('src/data');
const OUT_FILE = path.resolve('src/generated/pack-index.json');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function readPack(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.language || !raw.context || !raw.niche) return null;

  const easy = Array.isArray(raw.cards)
    ? raw.cards.map((card) => card && card.easy)
    : raw.easy;
  const hard = Array.isArray(raw.cards)
    ? raw.cards.map((card) => card && card.hard)
    : raw.hard;

  if (!Array.isArray(easy) || !Array.isArray(hard)) return null;
  if (!easy.length || !hard.length) return null;

  return {
    language: raw.language,
    context: raw.context,
    niche: raw.niche,
    file: `./${path.relative(path.resolve('src'), file).split(path.sep).join('/')}`,
  };
}

const files = walk(DATA_DIR)
  .filter((file) => file.endsWith('.json') && path.basename(file) !== 'contexts.json')
  .sort();

const seen = new Set();
const packs = [];
const problems = [];

for (const file of files) {
  let pack;
  try {
    pack = readPack(file);
  } catch (error) {
    problems.push(`${path.relative(process.cwd(), file)}: ${error.message}`);
    continue;
  }

  if (!pack) {
    problems.push(`${path.relative(process.cwd(), file)}: missing language/context/niche or questions`);
    continue;
  }

  if (!['en', 'id'].includes(pack.language)) {
    problems.push(`${path.relative(process.cwd(), file)}: language must be "en" or "id"`);
    continue;
  }

  const key = `${pack.language}/${pack.context}/${pack.niche}`;
  if (seen.has(key)) {
    problems.push(`${path.relative(process.cwd(), file)}: duplicate pack "${key}"`);
    continue;
  }

  seen.add(key);
  packs.push(pack);
}

if (problems.length) {
  for (const problem of problems) console.error(`✖ ${problem}`);
  process.exit(1);
}

packs.sort((a, b) =>
  a.language.localeCompare(b.language)
  || a.context.localeCompare(b.context)
  || a.niche.localeCompare(b.niche));

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${JSON.stringify({ packs }, null, 2)}\n`);

console.log(`✓ pack index: ${packs.length} packs → ${path.relative(process.cwd(), OUT_FILE)}`);
