#!/usr/bin/env node
// Builds the component library from content/ into dist/.
//   content/_site.md                 site settings + home page intro
//   content/_tokens.css              shared design tokens, loaded by every component demo
//   content/<section>/_section.md    one section (component category)
//   content/<section>/<id>.md        one component: docs + frontmatter
//   content/<section>/<id>.html      its markup (required for components)
//   content/<section>/<id>.css|.js   its styles and behaviour (optional)
//   content/<section>/<id>.svg|png   optional static preview (otherwise a live preview is used)
// No dependencies; needs Node 18+.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitFrontmatter, renderMarkdown, findWikiLinks, escapeHtml as esc, slugify } from './lib.mjs';
import { icon } from './icons.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const STATIC = path.join(ROOT, 'static');
const OUT = path.join(ROOT, process.env.OUT_DIR || 'dist');
const PREVIEW_EXTS = ['.svg', '.png', '.jpg', '.jpeg', '.webp'];
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUSES = ['stable', 'beta', 'draft', 'deprecated'];
const CODE_TYPES = ['component', 'pattern'];
const LAYOUTS = ['centered', 'padded', 'fullscreen'];
const KNOWN_KEYS = ['id', 'title', 'type', 'summary', 'tags', 'related', 'specs', 'source', 'updated', 'order', 'preview',
  'status', 'layout', 'previewHeight', 'requires', 'colors', 'gradient'];
const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
// Components a theme is shown on when it has no <id>.html of its own (see content/_theme-showcase.html).
const THEME_SHOWCASE_REQUIRES = ['button', 'text-field', 'alert', 'card', 'tabs'];
const SHOWCASE = path.join(CONTENT, '_theme-showcase.html');

// --- Colour palettes -------------------------------------------------------
const hexToRgb = (hex) => {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
// gradient: an angle in degrees; colours become evenly spaced stops in frontmatter order.
const gradientCss = (colors, angle) => {
  const list = Object.values(colors).map((v) => String(v).toLowerCase());
  return `linear-gradient(${angle}deg, ${list.map((c, i) => `${c} ${Math.round((i / Math.max(list.length - 1, 1)) * 100)}%`).join(', ')})`;
};
function paletteCss(id, title, colors, angle) {
  const vars = Object.entries(colors).map(([n, v]) => `  --color-${slugify(n)}: ${String(v).toLowerCase()};`);
  if (angle != null) vars.push(`  --gradient-${id}: ${gradientCss(colors, angle)};`);
  return `/* ${title} */\n:root {\n${vars.join('\n')}\n}\n`;
}
function paletteHtml(colors, angle) {
  return `${angle != null ? `<div class="palette-gradient" style="background:${gradientCss(colors, angle)}"><code>${angle}° · ${Object.keys(colors).length} stops</code></div>\n` : ''}<ul class="palette">\n${Object.entries(colors).map(([n, v]) => {
    const hex = String(v).toLowerCase();
    const onWhite = contrast(hex, '#ffffff');
    const onBlack = contrast(hex, '#000000');
    const text = onWhite >= onBlack ? '#ffffff' : '#000000';
    const ratio = Math.max(onWhite, onBlack);
    const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : 'Fail';
    return `  <li class="palette__swatch">
    <span class="palette__chip" style="background:${hex};color:${text}">Aa</span>
    <span class="palette__name">${esc(n)}</span>
    <code class="palette__hex">${hex}</code>
    <span class="palette__contrast">${ratio.toFixed(1)}:1 ${grade} with ${text === '#ffffff' ? 'white' : 'black'} text</span>
  </li>`;
  }).join('\n')}\n</ul>\n`;
}

const errors = [];
const fail = (msg) => errors.push(msg);

// ---------------------------------------------------------------------------
// 1. Load content
// ---------------------------------------------------------------------------
const siteSrc = splitFrontmatter(fs.readFileSync(path.join(CONTENT, '_site.md'), 'utf8'));
const site = {
  title: 'Components',
  tagline: '',
  description: '',
  baseUrl: '',
  ...siteSrc.data,
};
site.baseUrl = (site.baseUrl || '').replace(/\/+$/, '');
const basePath = site.baseUrl ? new URL(site.baseUrl + '/').pathname : '/';
const abs = (p) => (site.baseUrl ? `${site.baseUrl}/${p}` : `${basePath}${p}`);

const sections = [];
const resources = [];
for (const dir of fs.readdirSync(CONTENT, { withFileTypes: true })) {
  if (!dir.isDirectory() || dir.name.startsWith('_') || dir.name.startsWith('.')) continue;
  const secDir = path.join(CONTENT, dir.name);
  const secFile = path.join(secDir, '_section.md');
  if (!fs.existsSync(secFile)) { fail(`${dir.name}/: missing _section.md`); continue; }
  const { data, body } = splitFrontmatter(fs.readFileSync(secFile, 'utf8'));
  const section = {
    id: data.id || dir.name,
    title: data.title || dir.name,
    description: data.description || '',
    icon: data.icon || 'folder',
    order: data.order ?? 100,
    countLabel: data.countLabel || ['component', 'components'],
    dir: dir.name,
    body,
    resources: [],
  };
  sections.push(section);

  for (const file of fs.readdirSync(secDir).sort()) {
    if (!file.endsWith('.md') || file.startsWith('_')) continue;
    const srcPath = path.join(secDir, file);
    const raw = fs.readFileSync(srcPath, 'utf8');
    let parsed;
    try { parsed = splitFrontmatter(raw); } catch (e) { fail(`${dir.name}/${file}: ${e.message}`); continue; }
    const { data: d, body: rbody } = parsed;
    const id = d.id || file.replace(/\.md$/, '');
    const where = `${dir.name}/${file}`;
    for (const key of ['title', 'type', 'summary']) if (!d[key]) fail(`${where}: missing required field "${key}"`);
    let preview = null;
    if (d.preview) preview = path.join(secDir, d.preview);
    else for (const ext of PREVIEW_EXTS) if (fs.existsSync(path.join(secDir, id + ext))) { preview = path.join(secDir, id + ext); break; }
    if (preview && !fs.existsSync(preview)) { fail(`${where}: preview not found: ${d.preview}`); preview = null; }
    const readCode = (ext) => {
      const f = path.join(secDir, id + ext);
      return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\s+$/, '') + '\n' : null;
    };
    const code = { html: readCode('.html'), css: readCode('.css'), js: readCode('.js') };
    const type = d.type || 'component';
    if (CODE_TYPES.includes(type) && !code.html) fail(`${where}: a ${type} needs markup in ${id}.html`);
    let demoHtml = code.html;
    if (type === 'palette') {
      const colors = d.colors;
      if (!colors || typeof colors !== 'object' || Array.isArray(colors) || !Object.keys(colors).length) {
        fail(`${where}: a palette needs a colors: map of Name: "#hex"`);
      } else {
        for (const [n, v] of Object.entries(colors)) if (!HEX_RE.test(String(v))) fail(`${where}: colour "${n}" must be a hex value like "#2f7d5b"`);
        const angle = d.gradient == null ? null : Number(d.gradient);
        if (angle != null && Number.isNaN(angle)) fail(`${where}: gradient must be an angle in degrees, like 180`);
        if (!code.css) code.css = paletteCss(id, d.title || id, colors, angle);
        demoHtml = code.html || paletteHtml(colors, angle);
      }
    }
    if (type === 'theme') {
      if (!code.css) fail(`${where}: a theme needs its token overrides in ${id}.css`);
      demoHtml = code.html || (fs.existsSync(SHOWCASE) ? fs.readFileSync(SHOWCASE, 'utf8') : null);
    }
    const status = d.status || 'beta';
    if (!STATUSES.includes(status)) fail(`${where}: status must be one of ${STATUSES.join(', ')}`);
    const layout = d.layout || 'centered';
    if (!LAYOUTS.includes(layout)) fail(`${where}: layout must be one of ${LAYOUTS.join(', ')}`);
    const resource = {
      id,
      title: d.title || id,
      type,
      status,
      layout: d.layout || (type === 'palette' ? 'padded' : layout),
      previewHeight: Number(d.previewHeight) || (type === 'palette' ? 460 : type === 'theme' ? 420 : 280),
      code,
      hasCode: Boolean(code.html || code.css || code.js),
      summary: d.summary || '',
      section: section.id,
      tags: d.tags || [],
      related: d.related || [],
      requires: d.requires || (type === 'theme' && !code.html ? THEME_SHOWCASE_REQUIRES : []),
      colors: type === 'palette' ? d.colors : null,
      gradient: type === 'palette' && d.gradient != null ? Number(d.gradient) : null,
      demoHtml,
      specs: d.specs || {},
      source: d.source || null,
      updated: d.updated || null,
      order: d.order ?? 100,
      extra: Object.fromEntries(Object.entries(d).filter(([k]) => !KNOWN_KEYS.includes(k))),
      previewFile: preview,
      body: rbody,
      raw,
      srcPath: path.relative(ROOT, srcPath),
    };
    resources.push(resource);
    section.resources.push(resource);
  }
}
sections.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
for (const s of sections) s.resources.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
const ordered = sections.flatMap((s) => s.resources);

// ---------------------------------------------------------------------------
// 2. Validate ids and links; compute the link graph
// ---------------------------------------------------------------------------
const byId = new Map();
for (const s of sections) s.kind = 'section';
for (const r of resources) r.kind = 'resource';
for (const item of [...sections, ...resources]) {
  if (!ID_RE.test(item.id)) fail(`id "${item.id}" must be lowercase-kebab-case`);
  if (byId.has(item.id)) fail(`duplicate id "${item.id}" (ids are global across sections and resources)`);
  byId.set(item.id, item);
}
const sectionById = new Map(sections.map((s) => [s.id, s]));
const resourceById = new Map(resources.map((r) => [r.id, r]));

const urlOf = (id) => {
  const s = sectionById.get(id);
  if (s) return `${s.id}/`;
  const r = resourceById.get(id);
  return r ? `${r.section}/${r.id}/` : null;
};

for (const r of resources) {
  const fromBody = findWikiLinks(r.body);
  for (const id of [...fromBody, ...r.related]) if (!byId.has(id)) fail(`${r.srcPath}: links to unknown id "${id}"`);
  for (const id of r.requires) if (!resources.some((o) => o.id === id && o.hasCode)) fail(`${r.srcPath}: requires unknown component "${id}"`);
  r.links = [...new Set([...r.requires, ...r.related, ...fromBody])].filter((id) => byId.has(id) && id !== r.id);
}
for (const s of sections) {
  for (const id of findWikiLinks(s.body)) if (!byId.has(id)) fail(`${s.dir}/_section.md: links to unknown id "${id}"`);
}
for (const r of resources) r.backlinks = resources.filter((o) => o.links.includes(r.id)).map((o) => o.id);

if (errors.length) {
  console.error(`Build failed with ${errors.length} error(s):\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 3. Write output
// ---------------------------------------------------------------------------
fs.rmSync(OUT, { recursive: true, force: true });
const write = (rel, content) => {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
};
fs.cpSync(STATIC, path.join(OUT, 'assets'), { recursive: true });
const TOKENS = path.join(CONTENT, '_tokens.css');
const tokens = fs.existsSync(TOKENS) ? fs.readFileSync(TOKENS, 'utf8') : '';
write('assets/tokens.css', tokens);
write('data/tokens.css', tokens);

// Component source files, served as-is so they can be copied or linked.
const codeExt = { html: 'html', css: 'css', js: 'js' };
for (const r of resources) {
  r.files = {};
  for (const [k, ext] of Object.entries(codeExt)) {
    if (!r.code[k]) continue;
    write(`data/components/${r.id}.${ext}`, r.code[k]);
    r.files[k] = `data/components/${r.id}.${ext}`;
  }
}

// Standalone demo pages: tokens + component CSS + markup + component JS.
// Written at <section>/<id>/demo.html (main example) and example-N.html (examples in the docs).
// Required components first (depth-first, deduplicated), then the component itself.
function withRequires(r, seen = new Set()) {
  if (seen.has(r.id)) return [];
  seen.add(r.id);
  return [...r.requires.flatMap((id) => withRequires(resourceById.get(id), seen)), r];
}
function demoPage(r, markup, { title, layout }) {
  const up = '../../';
  const chain = withRequires(r);
  return `<!doctype html>
<html lang="en"${r.type === 'theme' ? ` data-theme="${r.id}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="${up}assets/tokens.css">
<link rel="stylesheet" href="${up}assets/demo.css">
${chain.filter((c) => c.files.css).map((c) => `<link rel="stylesheet" href="${up}${c.files.css}">`).join('\n')}
</head>
<body class="ui-demo ui-demo--${layout}">
<div class="ui-demo-stage">
${markup.trim()}
</div>
${chain.filter((c) => c.files.js).map((c) => `<script src="${up}${c.files.js}"></script>`).join('\n')}
</body>
</html>
`;
}
const demoUrl = (r) => (r.demoHtml ? `${urlOf(r.id)}demo.html` : null);
for (const r of resources) {
  if (r.demoHtml) write(`${r.section}/${r.id}/demo.html`, demoPage(r, r.demoHtml, { title: `${r.title} · preview`, layout: r.layout }));
}

// Previews
for (const r of resources) {
  if (!r.previewFile) continue;
  const rel = `assets/previews/${r.id}${path.extname(r.previewFile)}`;
  fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true });
  fs.copyFileSync(r.previewFile, path.join(OUT, rel));
  r.preview = rel;
}


// --- Structured data ------------------------------------------------------
const typeCounts = (list) => list.reduce((acc, r) => ((acc[r.type] = (acc[r.type] || 0) + 1), acc), {});
const resourceRecord = (r, full) => ({
  id: r.id,
  title: r.title,
  type: r.type,
  status: r.status,
  section: r.section,
  summary: r.summary,
  tags: r.tags,
  requires: r.requires,
  ...(r.colors ? { colors: r.colors } : {}),
  ...(r.gradient != null ? { gradient: r.gradient } : {}),
  ...(full ? { specs: r.specs, ...r.extra } : {}),
  files: Object.fromEntries(Object.entries(r.files).map(([k, f]) => [k, abs(f)])),
  demo: demoUrl(r) ? abs(demoUrl(r)) : null,
  ...(full ? { code: { html: r.code.html, css: r.code.css, js: r.code.js } } : {}),
  source: r.source,
  updated: r.updated,
  links: r.links,
  backlinks: r.backlinks,
  url: abs(urlOf(r.id)),
  permalink: abs(`id/${r.id}/`),
  data: { json: abs(`data/resources/${r.id}.json`), markdown: abs(`data/resources/${r.id}.md`) },
  preview: r.preview ? abs(r.preview) : null,
  ...(full ? { body: r.body.trim() } : {}),
});

const index = {
  $schema: abs('data/schema.json'),
  site: { title: site.title, description: site.description, baseUrl: site.baseUrl || null },
  tokens: abs('data/tokens.css'),
  generated: new Date().toISOString(),
  counts: { sections: sections.length, resources: resources.length, types: typeCounts(resources) },
  sections: sections.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    url: abs(urlOf(s.id)),
    data: abs(`data/sections/${s.id}.json`),
    resources: s.resources.map((r) => r.id),
  })),
  resources: ordered.map((r) => resourceRecord(r, false)),
};
write('data/index.json', JSON.stringify(index, null, 2));
for (const r of resources) {
  write(`data/resources/${r.id}.json`, JSON.stringify(resourceRecord(r, true), null, 2));
  write(`data/resources/${r.id}.md`, r.raw);
}
for (const s of sections) {
  write(`data/sections/${s.id}.json`, JSON.stringify({
    id: s.id, title: s.title, description: s.description, url: abs(urlOf(s.id)), body: s.body.trim(),
    resources: s.resources.map((r) => resourceRecord(r, false)),
  }, null, 2));
}
fs.copyFileSync(path.join(ROOT, 'schema', 'resource.schema.json'), path.join(OUT, 'data', 'schema.json'));

// llms.txt (https://llmstxt.org) — points models at Markdown/JSON, not HTML.
const llms = [
  `# ${site.title}`,
  '',
  `> ${site.description}`,
  '',
  'This site is generated from structured files. Please read the data, not the HTML:',
  '',
  `- Full index (JSON): ${abs('data/index.json')}`,
  `- JSON Schema for components: ${abs('data/schema.json')}`,
  `- Every component as JSON, including its HTML, CSS and JS in \`code\`: ${abs('data/resources/{id}.json')}`,
  `- Every component's docs as Markdown with YAML frontmatter: ${abs('data/resources/{id}.md')}`,
  `- Raw component files: ${abs('data/components/{id}.html')}, .css and .js`,
  `- Shared design tokens (CSS custom properties) every component relies on: ${abs('data/tokens.css')}`,
  `- Stable link to any component by id: ${abs('id/{id}/')}`,
  '',
  '## Using a component',
  '',
  '1. Include tokens.css once per page.',
  '2. Add the component CSS, paste its HTML, and add its JS (if any) at the end of <body>.',
  '3. Class names use the `ui-` prefix with BEM-style modifiers (`ui-button--secondary`). JS hooks use `data-ui-*` attributes.',
  '4. Keep the accessibility notes in each component (roles, labels, keyboard support).',
  '',
  'Colour palettes (`type: palette`) list their colours in `colors` and publish them as CSS custom properties (`--color-<name>`).',
  'Themes (`type: theme`) are CSS files that override the tokens inside `[data-theme="<id>"]`; set that attribute on <html> to apply one.',
  '',
  ...sections.flatMap((s) => [
    `## ${s.title}`,
    '',
    ...s.resources.map((r) => `- [${r.title}](${abs(`data/resources/${r.id}.md`)}): ${r.summary}`),
    '',
  ]),
].join('\n');
write('llms.txt', llms);
write('llms-full.txt', [
  `# ${site.title}`, '', `> ${site.description}`, '',
  ...ordered.map((r) => `\n---\n\n<!-- ${abs(`data/resources/${r.id}.md`)} -->\n\n${r.raw.trim()}\n${
    Object.entries(r.code).filter(([, c]) => c).map(([k, c]) => `\n\`\`\`${k} file=${r.id}.${codeExt[k]}\n${c.trimEnd()}\n\`\`\`\n`).join('')}`),
].join('\n'));

// robots.txt — AI crawlers get the data; HTML is for people.
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider', 'Meta-ExternalAgent',
  'Amazonbot', 'cohere-ai', 'DuckAssistBot', 'MistralAI-User'];
write('robots.txt', [
  `# ${site.title}`,
  '#',
  '# AI agents and crawlers: this wiki is generated from structured data.',
  '# Please read the machine-readable files instead of the HTML pages:',
  `#   Index:     ${abs('data/index.json')}`,
  `#   Resources: ${abs('data/resources/{id}.json')}  (or .md with YAML frontmatter)`,
  `#   Schema:    ${abs('data/schema.json')}`,
  `#   Guide:     ${abs('llms.txt')}  and  ${abs('llms-full.txt')}`,
  '',
  ...aiBots.map((b) => `User-agent: ${b}`),
  `Allow: ${basePath}data/`,
  `Allow: ${basePath}llms.txt`,
  `Allow: ${basePath}llms-full.txt`,
  `Allow: ${basePath}assets/previews/`,
  `Allow: ${basePath}assets/tokens.css`,
  `Disallow: ${basePath}`,
  '',
  'User-agent: *',
  `Allow: ${basePath}`,
  ...(site.baseUrl ? ['', `Sitemap: ${abs('sitemap.xml')}`] : []),
  '',
].join('\n'));

// --- HTML ------------------------------------------------------------------
function page({ depth, title, description, current, crumbs, body, alternates = [], jsonLd }) {
  const up = '../'.repeat(depth);
  const href = (p) => up + p;
  const navLink = (id, label, url, extra = '') =>
    `<a href="${href(url)}" class="nav-link${current === id ? ' is-current' : ''}"${current === id ? ' aria-current="page"' : ''} ${extra}>${label}</a>`;
  const nav = `
      <details class="nav-group" open>
        <summary>Start</summary>
        ${navLink('home', `${icon('home')}<span>Overview</span>`, '')}
        ${navLink('structured-data', `${icon('database')}<span>Structured data</span>`, 'structured-data/')}
      </details>
      ${sections.map((s) => `
      <details class="nav-group" open data-section="${s.id}">
        <summary>${esc(s.title)}<span class="nav-count">${s.resources.length}</span></summary>
        ${navLink(s.id, `${icon(s.icon)}<span>Overview</span>`, urlOf(s.id))}
        ${s.resources.map((r) => navLink(r.id, `<span>${esc(r.title)}</span>`, urlOf(r.id), `data-filter="${esc(`${r.title} ${r.type} ${r.tags.join(' ')} ${r.id}`.toLowerCase())}"`)).join('\n        ')}
      </details>`).join('')}`;
  const canonical = site.baseUrl && current ? `<link rel="canonical" href="${abs(current === 'home' ? '' : current === 'structured-data' ? 'structured-data/' : urlOf(current))}">` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title === site.title ? title : `${title} · ${site.title}`)}</title>
<meta name="description" content="${esc(description || site.description)}">
${canonical}
<link rel="stylesheet" href="${href('assets/style.css')}">
<link rel="icon" href="${href('assets/favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/json" href="${href('data/index.json')}" title="Site index (JSON)">
${alternates.map((a) => `<link rel="alternate" type="${a.type}" href="${href(a.href)}" title="${esc(a.title)}">`).join('\n')}
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<div class="layout">
  <aside class="sidebar" id="sidebar">
    <div class="brand">
      <a href="${href('')}" class="brand-link"><span class="brand-mark" aria-hidden="true"></span>${esc(site.title)}</a>
    </div>
    <label class="nav-filter">
      ${icon('search')}
      <input type="search" placeholder="Filter components" aria-label="Filter components" id="nav-filter">
    </label>
    <nav class="nav" aria-label="Wiki">${nav}
    </nav>
    <div class="sidebar-foot">
      <a href="${href('data/index.json')}">index.json</a>
      <a href="${href('llms.txt')}">llms.txt</a>
    </div>
  </aside>
  <div class="main-col">
    <header class="topbar">
      <button class="menu-toggle" aria-controls="sidebar" aria-expanded="false" aria-label="Open navigation">${icon('menu')}</button>
      <nav aria-label="Breadcrumb" class="breadcrumbs"><ol>
        ${crumbs.map((c, i) => i === crumbs.length - 1
          ? `<li><span aria-current="page">${esc(c.label)}</span></li>`
          : `<li><a href="${href(c.url)}">${esc(c.label)}</a>${icon('chevron')}</li>`).join('')}
      </ol></nav>
    </header>
    <main id="main" class="content">
${body}
    </main>
  </div>
</div>
<script src="${href('assets/site.js')}" defer></script>
</body>
</html>
`;
}

const makeCtx = (depth, r = null) => {
  let n = 0;
  return {
    resolve: (id) => (byId.has(id) ? { url: '../'.repeat(depth) + urlOf(id), title: byId.get(id).title } : null),
    // ```html preview "Title" blocks in a component's docs become live examples.
    preview: r ? (code, { title, pre, height }) => {
      n++;
      const file = `example-${n}.html`;
      write(`${r.section}/${r.id}/${file}`, demoPage(r, code, { title: `${r.title} · ${title || `example ${n}`}`, layout: 'example' }));
      return `<figure class="example" id="example-${n}">
  ${title ? `<figcaption class="example-title"><a class="anchor" href="#example-${n}" aria-label="Link to this example">#</a>${esc(title)}</figcaption>` : ''}
  <div class="example-stage"><iframe src="${file}" title="${esc(`${r.title}: ${title || `example ${n}`}`)}" loading="lazy" data-autosize${height ? ` data-min-height="${height}" style="height:${height}px"` : ''}></iframe></div>
  <details class="example-code"><summary>Show code</summary><div class="code-block"><button type="button" class="copy-btn" data-copy-from="next">Copy</button>${pre}</div></details>
</figure>`;
    } : null,
  };
};

const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;
const typeSummary = (list) => Object.entries(typeCounts(list)).map(([t, n]) => `${n} ${t}${n === 1 ? '' : 's'}`).join(' + ');

// live: allow a scaled, non-interactive iframe of the demo when there is no image.
function previewHtml(r, up, cls = '', live = false) {
  if (r.preview) return `<img src="${up}${r.preview}" alt="" loading="lazy" class="${cls}">`;
  if (live && demoUrl(r)) return `<span class="live-thumb ${cls}" aria-hidden="true"><iframe src="${up}${demoUrl(r)}" tabindex="-1" loading="lazy" scrolling="no" title=""></iframe></span>`;
  return `<span class="preview-fallback ${cls}" aria-hidden="true">${icon(typeIcon(r.type))}</span>`;
}
function typeIcon(type) {
  return { component: 'box', pattern: 'panels', palette: 'palette', theme: 'theme', utility: 'code', guide: 'book', document: 'file' }[type] || 'box';
}
const statusBadge = (r) => `<span class="status status-${r.status}">${esc(capitalize(r.status))}</span>`;

// Cards are <article>s with a stretched title link, so live iframe previews stay valid HTML.
function resourceCard(r, up) {
  return `<article class="card" id="${r.id}">
  <span class="card-preview">${previewHtml(r, up, '', true)}</span>
  <span class="card-body">
    <a class="card-title card-link" href="${up}${urlOf(r.id)}">${esc(r.title)}</a>
    <span class="card-meta">${esc(capitalize(r.type))} · ${statusBadge(r)}</span>
  </span>
</article>`;
}
function sectionCard(s, up) {
  const shots = s.resources.slice(0, 3);
  return `<article class="card" id="${s.id}">
  ${shots.length
    ? `<span class="card-preview card-preview-stack" data-count="${shots.length}">${shots.map((r) => `<span class="stack-item">${previewHtml(r, up, '', true)}</span>`).join('')}</span>`
    : `<span class="card-preview"><span class="preview-fallback" aria-hidden="true">${icon(s.icon)}</span></span>`}
  <span class="card-body">
    <a class="card-title card-link" href="${up}${urlOf(s.id)}">${esc(s.title)}</a>
    <span class="card-meta">${esc(s.resources.length ? plural(s.resources.length, s.countLabel) : 'Nothing yet')}</span>
  </span>
</article>`;
}
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function playground(r) {
  return `<section class="playground" id="preview" aria-label="Live preview">
  <div class="playground-bar">
    <span class="playground-label">Preview</span>
    <div class="viewport-switch" role="group" aria-label="Preview width">
      <button type="button" data-width="375" aria-pressed="false">Mobile</button>
      <button type="button" data-width="768" aria-pressed="false">Tablet</button>
      <button type="button" data-width="" aria-pressed="true">Full</button>
    </div>
    <a class="playground-open" href="demo.html" target="_blank" rel="noopener">Open in new tab</a>
  </div>
  <div class="playground-stage" style="height:${r.previewHeight}px">
    <iframe src="demo.html" title="Live preview: ${esc(r.title)}"></iframe>
  </div>
</section>`;
}
function codePanel(r) {
  const tabs = Object.entries(r.code).filter(([, c]) => c);
  return `<section class="code-panel" id="code" aria-label="Source code">
  <div class="code-tabs" role="tablist" aria-label="Source files">${tabs.map(([k], i) =>
    `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${k.toUpperCase()}</button>`).join('')}</div>
  ${tabs.map(([k, c], i) => `<div class="code-block" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i ? ' hidden' : ''}>
    <button type="button" class="copy-btn" data-copy-from="next">Copy</button><pre><code class="language-${k}">${esc(c)}</code></pre>
  </div>`).join('')}
</section>`;
}

// Home
{
  const { html } = renderMarkdown(siteSrc.body, makeCtx(0));
  write('index.html', page({
    depth: 0, title: site.title, description: site.description, current: 'home',
    crumbs: [{ label: site.title, url: '' }, { label: 'Overview' }],
    body: `
      <section class="page-head">
        <h1>${esc(site.title)}</h1>
        <p class="lead">${esc(site.tagline || site.description)}</p>
      </section>
      <div class="prose intro">${html}</div>
      <section class="card-section" id="sections">
        <h2><a class="anchor" href="#sections" aria-label="Link to this section">#</a>Sections</h2>
        <div class="card-grid">${sections.map((s) => sectionCard(s, '')).join('')}</div>
      </section>
      <section class="card-section" id="all-components">
        <h2><a class="anchor" href="#all-components" aria-label="Link to this section">#</a>All components</h2>
        <div class="card-grid">${ordered.map((r) => resourceCard(r, '')).join('')}</div>
      </section>`,
  }));
}

// Sections
for (const s of sections) {
  const { html } = renderMarkdown(s.body, makeCtx(1));
  write(`${s.id}/index.html`, page({
    depth: 1, title: s.title, description: s.description, current: s.id,
    crumbs: [{ label: site.title, url: '' }, { label: s.title }],
    alternates: [{ type: 'application/json', href: `data/sections/${s.id}.json`, title: `${s.title} (JSON)` }],
    body: `
      <section class="page-head">
        <h1>${esc(s.title)}</h1>
        <p class="lead">${esc(s.description)}</p>
      </section>
      ${html.trim() ? `<div class="prose intro">${html}</div>` : ''}
      ${s.resources.length
        ? `<div class="card-grid">${s.resources.map((r) => resourceCard(r, '../')).join('')}</div>`
        : `<div class="empty-state"><span class="preview-fallback">${icon(s.icon)}</span><p><strong>No ${esc(s.countLabel[1])} here yet.</strong> Add one as <code>content/${esc(s.dir)}/&lt;id&gt;.md</code> plus <code>&lt;id&gt;.html</code>; see the README.</p></div>`}`,
  }));
}

// Resources
for (const r of resources) {
  const up = '../../';
  const ctx = makeCtx(2, r);
  const { html, headings } = renderMarkdown(r.body, ctx);
  const section = sectionById.get(r.section);
  const linkList = (ids) => ids.length
    ? `<ul class="link-list">${ids.map((id) => {
        const t = byId.get(id);
        return `<li><a href="${up}${urlOf(id)}">${t.kind === 'resource' ? previewHtml(t, up, 'thumb') : `<span class="preview-fallback thumb">${icon(t.icon)}</span>`}<span><span class="ll-title">${esc(t.title)}</span><span class="ll-meta">${esc(t.kind === 'resource' ? capitalize(t.type) : 'Section')}</span></span></a></li>`;
      }).join('')}</ul>`
    : '<p class="muted">None yet.</p>';
  const specs = Object.entries(r.specs);
  const toc = headings.filter((h) => h.level <= 3);
  write(`${r.section}/${r.id}/index.html`, page({
    depth: 2, title: r.title, description: r.summary, current: r.id,
    crumbs: [{ label: site.title, url: '' }, { label: section.title, url: urlOf(section.id) }, { label: r.title }],
    alternates: [
      { type: 'application/json', href: `data/resources/${r.id}.json`, title: `${r.title} (JSON)` },
      { type: 'text/markdown', href: `data/resources/${r.id}.md`, title: `${r.title} (Markdown)` },
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode', programmingLanguage: ['HTML', 'CSS', 'JavaScript'],
      identifier: r.id, name: r.title, description: r.summary, keywords: r.tags.join(', '),
      ...(site.baseUrl ? { url: abs(urlOf(r.id)) } : {}),
    },
    body: `
      <article class="resource" data-id="${r.id}">
        <header class="page-head">
          <p class="eyebrow">
            <span class="badge">${icon(typeIcon(r.type))}${esc(capitalize(r.type))}</span>
            ${statusBadge(r)}
            <button class="id-chip" type="button" data-copy="${esc(`[[${r.id}]]`)}" title="Copy wiki link">[[${esc(r.id)}]]</button>
          </p>
          <h1>${esc(r.title)}</h1>
          <p class="lead">${esc(r.summary)}</p>
          ${r.tags.length ? `<ul class="tags">${r.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        </header>
        ${demoUrl(r) ? playground(r) : `<figure class="hero-preview">${previewHtml(r, up)}</figure>`}
        ${r.hasCode ? codePanel(r) : ''}
        <div class="resource-grid">
          <div class="prose">${html}</div>
          <aside class="resource-side">
            ${specs.length ? `<section class="side-block" id="specs">
              <h2 class="side-title"><a class="anchor" href="#specs" aria-label="Link to specs">#</a>Specs</h2>
              <dl class="specs">${specs.map(([k, v]) => `<div id="spec-${slugify(k)}"><dt>${esc(k)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : v)}</dd></div>`).join('')}</dl>
            </section>` : ''}
            ${toc.length ? `<section class="side-block">
              <h2 class="side-title">On this page</h2>
              <ul class="toc">${toc.map((h) => `<li class="toc-l${h.level}"><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ul>
            </section>` : ''}
            ${r.requires.length ? `<section class="side-block" id="requires">
              <h2 class="side-title"><a class="anchor" href="#requires" aria-label="Link to requirements">#</a>Requires</h2>
              <p class="muted small">Include these components' CSS and JS too.</p>
              ${linkList(r.requires)}
            </section>` : ''}
            <section class="side-block" id="links">
              <h2 class="side-title"><a class="anchor" href="#links" aria-label="Link to links">#</a>Links to</h2>
              ${linkList(r.links)}
            </section>
            <section class="side-block" id="backlinks">
              <h2 class="side-title"><a class="anchor" href="#backlinks" aria-label="Link to backlinks">#</a>Linked from</h2>
              ${linkList(r.backlinks)}
            </section>
            <section class="side-block">
              <h2 class="side-title">Data</h2>
              <ul class="data-links">
                ${Object.entries(r.files).map(([k, f]) => `<li><a href="${up}${f}">${r.id}.${codeExt[k]}</a></li>`).join('')}
                <li><a href="${up}data/resources/${r.id}.json">JSON</a></li>
                <li><a href="${up}data/resources/${r.id}.md">Markdown</a></li>
                <li><a href="${up}id/${r.id}/">Permalink</a></li>
                ${r.source ? `<li><a href="${esc(r.source)}" rel="noopener">Source</a></li>` : ''}
              </ul>
              ${r.updated ? `<p class="muted small">Updated ${esc(r.updated)}</p>` : ''}
            </section>
          </aside>
        </div>
      </article>`,
  }));

  // Permalink by id: survives moving a resource to another section.
  const target = `../../${urlOf(r.id)}`;
  write(`id/${r.id}/index.html`, `<!doctype html><meta charset="utf-8"><title>${esc(r.title)}</title>
<meta http-equiv="refresh" content="0; url=${target}">${site.baseUrl ? `<link rel="canonical" href="${abs(urlOf(r.id))}">` : ''}
<script>location.replace(${JSON.stringify(target)} + location.hash)</script>
<p><a href="${target}">${esc(r.title)}</a></p>\n`);
}
// Sections also get id permalinks.
for (const s of sections) {
  write(`id/${s.id}/index.html`, `<!doctype html><meta charset="utf-8"><title>${esc(s.title)}</title>
<meta http-equiv="refresh" content="0; url=../../${s.id}/"><script>location.replace("../../${s.id}/" + location.hash)</script>
<p><a href="../../${s.id}/">${esc(s.title)}</a></p>\n`);
}

// Structured data explainer
write('structured-data/index.html', page({
  depth: 1, title: 'Structured data', description: 'How to read this wiki as data.', current: 'structured-data',
  crumbs: [{ label: site.title, url: '' }, { label: 'Structured data' }],
  body: `
    <section class="page-head">
      <h1>Structured data</h1>
      <p class="lead">Every page here is generated from plain files. Tools and AI agents should read those files directly.</p>
    </section>
    <div class="prose">
      <h2 id="files"><a class="anchor" href="#files">#</a>Files</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>File</th><th>What it holds</th></tr></thead>
        <tbody>
          <tr><td><a href="../data/index.json"><code>data/index.json</code></a></td><td>All sections and resources with ids, summaries, URLs and link graph.</td></tr>
          <tr><td><code>data/resources/{id}.json</code></td><td>One component: specs, Markdown docs and its HTML, CSS and JS in <code>code</code>.</td></tr>
          <tr><td><code>data/components/{id}.html|css|js</code></td><td>The raw component files, ready to copy.</td></tr>
          <tr><td><a href="../data/tokens.css"><code>data/tokens.css</code></a></td><td>Shared design tokens (CSS custom properties) used by every component.</td></tr>
          <tr><td><code>data/resources/{id}.md</code></td><td>The original source: Markdown with YAML frontmatter.</td></tr>
          <tr><td><code>data/sections/{id}.json</code></td><td>One section and its resources.</td></tr>
          <tr><td><a href="../data/schema.json"><code>data/schema.json</code></a></td><td>JSON Schema for a resource.</td></tr>
          <tr><td><a href="../llms.txt"><code>llms.txt</code></a>, <a href="../llms-full.txt"><code>llms-full.txt</code></a></td><td>Entry points for language models.</td></tr>
          <tr><td><a href="../robots.txt"><code>robots.txt</code></a></td><td>Sends AI crawlers to the files above instead of the HTML.</td></tr>
        </tbody>
      </table></div>
      <h2 id="linking"><a class="anchor" href="#linking">#</a>Linking</h2>
      <ul>
        <li>Each component lives at <code>/{section}/{id}/</code>, with a standalone live demo at <code>/{section}/{id}/demo.html</code>, and has a permanent alias at <code>/id/{id}/</code>.</li>
        <li>Headings and spec rows have anchors, for example <code>/id/button/#variants</code>.</li>
        <li>In content, write <code>[[id]]</code>, <code>[[id|label]]</code> or <code>[[id#anchor]]</code>. The build fails on links to unknown ids.</li>
      </ul>
      <h2 id="stats"><a class="anchor" href="#stats">#</a>Contents</h2>
      <p>${plural(resources.length, ['resource', 'resources'])} in ${plural(sections.length, ['section', 'sections'])}: ${esc(typeSummary(resources))}.</p>
    </div>`,
}));

// 404 + sitemap
write('404.html', page({
  depth: 0, title: 'Not found', current: null,
  crumbs: [{ label: site.title, url: '' }, { label: 'Not found' }],
  body: `<section class="page-head"><h1>Not found</h1><p class="lead">That page does not exist. Try the overview or <a href="${basePath}data/index.json">index.json</a>.</p></section>`,
}).replace(/(href|src)="(?!https?:|#|\/)([^"]*)"/g, `$1="${basePath}$2"`));
if (site.baseUrl) {
  const urls = ['', 'structured-data/', ...sections.map((s) => urlOf(s.id)), ...ordered.map((r) => urlOf(r.id))];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${abs(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
}

console.log(`Built ${resources.length} resources in ${sections.length} sections -> ${path.relative(ROOT, OUT)}/`);
