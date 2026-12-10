import { defineConfig } from 'vite';
import { resolve, join } from 'path';
import fs from 'node:fs';

const SITE = 'https://ojinx.vercel.app';

function makerRedirect() {
  const handler = (req, res, next) => {
    if (req.url === '/maker') {
      res.statusCode = 302;
      res.setHeader('Location', '/maker/');
      res.end();
      return;
    }
    next();
  };

  return {
    name: 'maker-redirect',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

const PAGE_COPY = {
  en: {
    kicker: 'OJinx topic pack',
    home: 'Open OJinx',
    maker: 'Question maker',
    easy: 'Easy · yellow',
    hard: 'Hard · pink',
    play: 'Play this pack',
    more: 'More packs',
    footer: 'OJinx is a free companion for JinxO by Tabletoys Games.',
    lead: (count, context, niche) =>
      `${count} easy + hard topic cards for ${context} (${niche}). Yellow front, pink back — swipe up for the harder question.`,
  },
  id: {
    kicker: 'Paket topik OJinx',
    home: 'Buka OJinx',
    maker: 'Pembuat soal',
    easy: 'Mudah · kuning',
    hard: 'Susah · pink',
    play: 'Mainkan paket ini',
    more: 'Paket lain',
    footer: 'OJinx adalah pendamping gratis untuk JinxO dari Tabletoys Games.',
    lead: (count, context, niche) =>
      `${count} kartu topik mudah + susah untuk ${context} (${niche}). Depan kuning, balik pink — geser ke atas untuk soal yang lebih susah.`,
  },
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function packSamples(raw, limit = 6) {
  if (Array.isArray(raw.cards)) {
    return raw.cards
      .map((card) => ({ easy: card && card.easy, hard: card && card.hard }))
      .filter((card) => card.easy || card.hard)
      .slice(0, limit);
  }
  const easy = Array.isArray(raw.easy) ? raw.easy : [];
  const hard = Array.isArray(raw.hard) ? raw.hard : [];
  return Array.from({ length: Math.min(Math.max(easy.length, hard.length), limit) }, (_, index) => ({
    easy: easy[index] || '',
    hard: hard[index] || '',
  }));
}

function packCardCount(raw) {
  if (Array.isArray(raw.cards)) return raw.cards.length;
  return Math.max(
    Array.isArray(raw.easy) ? raw.easy.length : 0,
    Array.isArray(raw.hard) ? raw.hard.length : 0,
  );
}

function contextLabel(contexts, id, lang) {
  const item = (contexts.contexts || []).find((entry) => entry.id === id);
  return item ? (item.label[lang] || item.label.en) : id;
}

function nicheLabel(contexts, id, lang) {
  const item = (contexts.niches || []).find((entry) => entry.id === id);
  return item ? (item.label[lang] || item.label.en) : id;
}

function pageStyles() {
  return `
:root{--pink:#B5004A;--pinkv:#D0005A;--yellow:#FFD000;--yellowl:#FFFBE6;--pinkl:#FFE8F2;--teal:#00A3B5;--ink:#1A0A10;--mid:#4A1228;--bg:#FEF0F5}
*{box-sizing:border-box}
body{margin:0;font-family:Outfit,system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--ink)}
header{background:var(--pink);color:#fff;padding:1rem 1.25rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;border-bottom:6px solid var(--teal)}
.brand{font-size:1.55rem;font-weight:900;letter-spacing:-1.5px;color:#fff;text-decoration:none}
.brand span{color:var(--yellow)}
.head-links{display:flex;gap:.5rem;flex-wrap:wrap}
.head-links a{color:#fff;font-size:.78rem;font-weight:800;text-decoration:none;border:1px solid rgba(255,255,255,.45);border-radius:100px;padding:.35rem .7rem}
main{max-width:920px;margin:0 auto;padding:2rem 1.25rem 3rem}
.kicker{margin:0 0 .45rem;color:var(--teal);text-transform:uppercase;letter-spacing:.14em;font-size:.72rem;font-weight:900}
h1{font-size:clamp(1.8rem,5vw,2.7rem);line-height:1.08;margin:0 0 .7rem;letter-spacing:-.02em}
h2{font-size:1.1rem;margin:2rem 0 .7rem}
.lead{margin:0;color:var(--mid);font-size:1rem;line-height:1.55;max-width:62ch}
.cta{display:inline-block;margin:1.2rem 0 1.6rem;background:var(--pink);color:#fff;text-decoration:none;font-weight:900;padding:.85rem 1.4rem;border-radius:100px;box-shadow:0 4px 16px rgba(181,0,74,.28)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:1rem;margin-top:.5rem}
.card{background:#fff;border-radius:16px;padding:1rem;box-shadow:0 4px 14px rgba(0,0,0,.08);border-top:4px solid var(--pink)}
.side{border-radius:10px;padding:.55rem .7rem;margin-bottom:.55rem}
.side:last-child{margin-bottom:0}
.side span{display:block;font-size:.62rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase;margin-bottom:.2rem}
.side p{margin:0;font-size:.86rem;font-weight:700;line-height:1.4}
.easy{background:var(--yellowl);border-left:4px solid var(--yellow)}
.easy span{color:#7A5A00}
.hard{background:var(--pinkl);border-left:4px solid var(--pinkv)}
.hard span{color:var(--pink)}
.more ul{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:.5rem}
.more a{display:inline-block;background:#fff;border:1px solid #EED6E1;border-radius:100px;padding:.45rem .8rem;color:var(--mid);font-size:.8rem;font-weight:700;text-decoration:none}
footer{background:var(--pink);color:#fff;text-align:center;padding:1.3rem 1rem;font-size:.8rem}
footer a{color:var(--yellow);font-weight:800;text-decoration:none}
@media(max-width:520px){header{align-items:flex-start;flex-direction:column}.head-links{gap:.4rem}}
`;
}

function renderHtmlPage({ pack, raw, contexts, allPacks }) {
  const lang = pack.language;
  const copy = PAGE_COPY[lang] || PAGE_COPY.en;
  const ctx = contextLabel(contexts, pack.context, lang);
  const niche = nicheLabel(contexts, pack.niche, lang);
  const title = `${ctx} · ${niche} · OJinx`;
  const description = copy.lead(packCardCount(raw), ctx, niche);
  const canonical = `${SITE}/contexts/${lang}/${pack.context}/${pack.niche}/`;

  const cards = packSamples(raw).map((card) => `
    <article class="card">
      <div class="side easy"><span>${escapeHtml(copy.easy)}</span><p>${escapeHtml(card.easy)}</p></div>
      <div class="side hard"><span>${escapeHtml(copy.hard)}</span><p>${escapeHtml(card.hard)}</p></div>
    </article>`).join('');

  const others = allPacks
    .filter((item) => !(item.language === pack.language && item.context === pack.context && item.niche === pack.niche))
    .slice(0, 10)
    .map((item) => {
      const itemLang = item.language;
      const itemCtx = contextLabel(contexts, item.context, itemLang);
      const itemNiche = nicheLabel(contexts, item.niche, itemLang);
      return `<li><a href="/contexts/${item.language}/${item.context}/${item.niche}/">${escapeHtml(itemCtx)} · ${escapeHtml(itemNiche)} (${item.language.toUpperCase()})</a></li>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}"/>
<link rel="canonical" href="${canonical}"/>
<meta property="og:title" content="${escapeHtml(title)}"/>
<meta property="og:description" content="${escapeHtml(description)}"/>
<meta property="og:type" content="website"/>
<meta property="og:image" content="${SITE}/icons/icon-512.png"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="theme-color" content="#B5004A"/>
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"/>
<style>${pageStyles()}</style>
</head>
<body>
<header>
  <a class="brand" href="/">O<span>Jinx</span></a>
  <nav class="head-links">
    <a href="/">${escapeHtml(copy.home)}</a>
    <a href="/maker/">${escapeHtml(copy.maker)}</a>
  </nav>
</header>
<main>
  <p class="kicker">${escapeHtml(copy.kicker)}</p>
  <h1>${escapeHtml(ctx)} · ${escapeHtml(niche)}</h1>
  <p class="lead">${escapeHtml(description)}</p>
  <a class="cta" href="/?lang=${encodeURIComponent(lang)}&amp;context=${encodeURIComponent(pack.context)}&amp;niche=${encodeURIComponent(pack.niche)}">${escapeHtml(copy.play)}</a>
  <section class="cards" aria-label="Sample cards">${cards}
  </section>
  <section class="more">
    <h2>${escapeHtml(copy.more)}</h2>
    <ul>${others}</ul>
  </section>
</main>
<footer>${escapeHtml(copy.footer)} · <a href="/maker/">${escapeHtml(copy.maker)}</a></footer>
</body>
</html>`;
}

function renderIndexPage(contexts, packs) {
  const groups = {};
  for (const pack of packs) {
    const key = pack.language.toUpperCase();
    if (!groups[key]) groups[key] = [];
    const ctx = contextLabel(contexts, pack.context, pack.language);
    const niche = nicheLabel(contexts, pack.niche, pack.language);
    groups[key].push(`<li><a href="/contexts/${pack.language}/${pack.context}/${pack.niche}/">${escapeHtml(ctx)} · ${escapeHtml(niche)}</a></li>`);
  }

  const sections = Object.entries(groups).map(([lang, items]) =>
    `<h2>${escapeHtml(lang)}</h2><ul>${items.join('')}</ul>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Question packs · OJinx</title>
<meta name="description" content="Browse OJinx topic card packs by language, context, and niche."/>
<link rel="canonical" href="${SITE}/contexts/"/>
<meta name="theme-color" content="#B5004A"/>
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"/>
<style>${pageStyles()} ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.5rem} ul a{display:inline-block;background:#fff;border:1px solid #EED6E1;border-radius:100px;padding:.45rem .8rem;color:var(--mid);font-size:.85rem;font-weight:700;text-decoration:none}</style>
</head>
<body>
<header>
  <a class="brand" href="/">O<span>Jinx</span></a>
  <nav class="head-links"><a href="/">Open OJinx</a><a href="/maker/">Question maker</a></nav>
</header>
<main>
  <p class="kicker">OJinx</p>
  <h1>Question packs</h1>
  <p class="lead">Browse every language, context, and niche pack. Yellow is the easy front; pink is the harder back.</p>
  ${sections}
</main>
<footer>OJinx is a free companion for JinxO by Tabletoys Games.</footer>
</body>
</html>`;
}

function seoPages() {
  return {
    name: 'ojinx-seo-pages',
    apply: 'build',
    generateBundle() {
      const indexFile = resolve(__dirname, 'src/generated/pack-index.json');
      const contextsFile = resolve(__dirname, 'src/data/contexts.json');
      if (!fs.existsSync(indexFile)) return;

      const index = readJson(indexFile);
      const contexts = readJson(contextsFile);
      const packs = index.packs || [];

      for (const pack of packs) {
        const rawFile = join(__dirname, 'src', pack.file.replace(/^\.\//, ''));
        if (!fs.existsSync(rawFile)) continue;
        const raw = readJson(rawFile);
        const html = renderHtmlPage({ pack, raw, contexts, allPacks: packs });
        this.emitFile({
          type: 'asset',
          fileName: `contexts/${pack.language}/${pack.context}/${pack.niche}/index.html`,
          source: html,
        });
      }

      this.emitFile({
        type: 'asset',
        fileName: 'contexts/index.html',
        source: renderIndexPage(contexts, packs),
      });

      const schemaFile = resolve(__dirname, 'schema/topic-pack.schema.json');
      if (fs.existsSync(schemaFile)) {
        this.emitFile({
          type: 'asset',
          fileName: 'schema/topic-pack.schema.json',
          source: fs.readFileSync(schemaFile, 'utf8'),
        });
      }

      const urls = [
        `${SITE}/`,
        `${SITE}/maker/`,
        `${SITE}/contexts/`,
        ...packs.map((pack) => `${SITE}/contexts/${pack.language}/${pack.context}/${pack.niche}/`),
      ];
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig({
  root: resolve(__dirname),
  plugins: [makerRedirect(), seoPages()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        maker: resolve(__dirname, 'maker/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
