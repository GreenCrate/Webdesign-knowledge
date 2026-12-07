// Machine-readable extras for coding agents and chat assistants (used by scripts/components.mjs):
//   cleanMarkup / variantsOf  component HTML without the demo kit: frames, captions and preview-only classes removed,
//                             split into one copy-ready snippet per numbered demo item
//   bundleFiles               tokens + required components + the component in load order, as one CSS, one JS and
//                             one standalone HTML file (data/bundles/<id>.*)
//   llmsFullBody / llmsFullCode  a compact llms-full.txt: docs and specs, short snippets inline, long code as links
// No dependencies: the HTML is parsed with a small tag scanner that is enough for the library's own markup.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea']);
// Demo-kit parts that only label a preview: dropped with their content.
const DROP = new Set(['ui-demo-group', 'ui-demo-compare__tag', 'ui-demo-compare__note']);
// Longest snippet llms-full.txt shows inline; longer code is linked.
export const INLINE_MAX = 1200;

// --- Tiny HTML tree ------------------------------------------------------------
function parse(html) {
  const root = { children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
  let last = 0;
  let m;
  const top = () => stack[stack.length - 1];
  while ((m = re.exec(html))) {
    if (m.index > last) top().children.push(html.slice(last, m.index));
    last = re.lastIndex;
    if (m[0].startsWith('<!--')) { top().children.push(m[0]); continue; }
    if (m[1]) {
      const name = m[1].toLowerCase();
      const i = stack.map((n) => n.tag).lastIndexOf(name);
      if (i > 0) stack.length = i;
      continue;
    }
    const node = { tag: m[2].toLowerCase(), attrs: m[3] || '', selfClose: Boolean(m[4]), children: [] };
    top().children.push(node);
    if (RAW.has(node.tag)) {
      const end = html.toLowerCase().indexOf(`</${node.tag}`, last);
      const stop = end < 0 ? html.length : end;
      node.children.push(html.slice(last, stop));
      const close = html.indexOf('>', stop);
      last = re.lastIndex = close < 0 ? html.length : close + 1;
    } else if (!VOID.has(node.tag) && !m[4]) stack.push(node);
  }
  if (last < html.length) top().children.push(html.slice(last));
  return root;
}
const serialize = (nodes) => nodes.map((n) => (typeof n === 'string' ? n
  : n.selfClose ? `<${n.tag}${n.attrs}/>`
    : `<${n.tag}${n.attrs}>${VOID.has(n.tag) ? '' : `${serialize(n.children)}</${n.tag}>`}`)).join('');
const attr = (n, name) => n.attrs.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1] ?? null;
function setAttr(n, name, value) {
  const re = new RegExp(`\\s${name}\\s*=\\s*"[^"]*"`, 'i');
  n.attrs = value ? (re.test(n.attrs) ? n.attrs.replace(re, ` ${name}="${value}"`) : `${n.attrs} ${name}="${value}"`) : n.attrs.replace(re, '');
}
const classesOf = (n) => (typeof n === 'string' ? [] : (attr(n, 'class') || '').split(/\s+/).filter(Boolean));
const textOf = (nodes) => nodes.map((n) => (typeof n === 'string' ? (n.startsWith('<!--') ? '' : n) : textOf(n.children))).join('');
function findAll(nodes, test, out = []) {
  for (const n of nodes) {
    if (typeof n === 'string') continue;
    if (test(n)) out.push(n); else findAll(n.children, test, out);
  }
  return out;
}

// --- Cleaning --------------------------------------------------------------------
// Class names a stylesheet defines (selectors only, not declarations).
export const cssClasses = (css = '') => new Set([...(css || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '{}')
  .matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]));

// The demo kit's classes (static/demo.css): frames, tiles, galleries and captions. Classes from <id>.demo.css stay,
// because they style the example's sample content; the bundles include that file as "sample content".
export const isDemoKit = (c) => c.startsWith('ui-demo');

function cleanNodes(nodes, isDemo) {
  const out = [];
  for (const n of nodes) {
    if (typeof n === 'string') { out.push(n); continue; }
    const cls = classesOf(n);
    if (cls.some((c) => DROP.has(c))) continue;
    n.children = cleanNodes(n.children, isDemo);
    if (!cls.length) {
      tidyStyle(n);
      out.push(n);
      continue;
    }
    const keep = cls.filter((c) => !isDemo(c));
    tidyStyle(n);
    // A wrapper that only existed for the demo kit (frame, tile, room, gallery) is unwrapped.
    if (!keep.length && !n.attrs.replace(/\s(class|style)\s*=\s*"[^"]*"/gi, '').trim()) {
      out.push(...n.children);
      continue;
    }
    setAttr(n, 'class', keep.join(' '));
    out.push(n);
  }
  return out;
}
// Drop the demo kit's sizing properties (--ui-demo-*) from inline styles.
function tidyStyle(n) {
  const style = attr(n, 'style');
  if (style == null) return;
  if (!/--ui-demo-/.test(style)) return;
  const rest = style.split(';').map((d) => d.trim()).filter((d) => d && !/^--ui-demo-/.test(d)).join('; ');
  setAttr(n, 'style', rest);
}
// Remove blank lines and the indentation every line shares.
function tidy(html) {
  const lines = html.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l.trim());
  const indent = Math.min(...lines.map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent === Infinity ? 0 : indent)).join('\n') + '\n';
}

const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-');

// One snippet per numbered demo item (<figure class="ui-demo-item">), or a single "default" snippet.
export function variantsOf(html, fallbackTitle, isDemo = isDemoKit) {
  if (!html) return [];
  const tree = parse(html);
  const items = findAll(tree.children, (n) => n.tag === 'figure' && classesOf(n).includes('ui-demo-item'));
  if (!items.length) {
    const code = tidy(serialize(cleanNodes(tree.children, isDemo)));
    return [{ id: 'default', title: fallbackTitle, html: code }];
  }
  // Group headings (<h2 class="ui-demo-group">) name the items that follow them.
  const groups = new Map();
  let group = null;
  (function walk(nodes) {
    for (const n of nodes) {
      if (typeof n === 'string') continue;
      if (classesOf(n).includes('ui-demo-group')) group = textOf(n.children).trim();
      else if (items.includes(n)) groups.set(n, group);
      else walk(n.children);
    }
  })(tree.children);
  const seen = new Set();
  return items.map((fig, i) => {
    const cap = fig.children.find((c) => typeof c !== 'string' && c.tag === 'figcaption');
    const small = cap && cap.children.find((c) => typeof c !== 'string' && c.tag === 'small');
    const num = cap && cap.children.find((c) => typeof c !== 'string' && c.tag === 'span');
    const title = cap ? textOf(cap.children.filter((c) => c !== small && c !== num)).trim() : `Variant ${i + 1}`;
    let id = slug(title) || `variant-${i + 1}`;
    while (seen.has(id)) id += `-${i + 1}`;
    seen.add(id);
    const body = fig.children.filter((c) => c !== cap);
    // Screen-sized examples sat in a demo frame; they fill whatever box they are put in.
    const screen = findAll(body, (n) => classesOf(n).some((c) => /^ui-demo-screen--(phone|window|device)$/.test(c)))[0];
    const frame = screen ? classesOf(screen).find((c) => c.startsWith('ui-demo-screen--')).slice('ui-demo-screen--'.length) : null;
    return {
      id,
      title,
      ...(small ? { hint: textOf(small.children).trim() } : {}),
      ...(groups.get(fig) ? { group: groups.get(fig) } : {}),
      ...(frame ? { fillsContainer: true, frame } : {}),
      html: tidy(serialize(cleanNodes(body, isDemo))),
    };
  });
}

// The component's HTML file without demo frames: every variant, each under a comment with its name.
export function cleanMarkup(variants) {
  if (variants.length === 1) return variants[0].html;
  return variants.map((v, i) => `<!-- ${String(i + 1).padStart(2, '0')} ${v.title}${v.hint ? `: ${v.hint}` : ''} -->\n${v.html}`).join('\n');
}

// --- Bundles ----------------------------------------------------------------------
const FRAME_CSS = `.ui-bundle-variant { margin: 0 0 var(--ui-space-8); }
.ui-bundle-variant > h2 { margin: 0 0 var(--ui-space-3); font-size: var(--ui-text-md); }
.ui-bundle-frame { display: grid; grid-template-rows: minmax(0, 1fr); overflow: hidden; border: 1px solid var(--ui-color-border); border-radius: 14px; }
.ui-bundle-frame > * { min-width: 0; min-height: 0; }
.ui-bundle-frame--device, .ui-bundle-frame--window { width: min(960px, 100%); aspect-ratio: 16 / 9; }
.ui-bundle-frame--phone { width: 390px; max-width: 100%; aspect-ratio: 9 / 19; border-radius: 28px; }`;
// The bundle page shows each variant under its name; screen-sized ones get a box to fill.
function bundleBody(r, esc) {
  const vs = r.variants || [];
  if (vs.length <= 1 && !vs.some((v) => v.fillsContainer)) return r.code.html.trimEnd();
  return vs.map((v) => `<section class="ui-bundle-variant">
<h2>${esc(v.title)}${v.hint ? ` <small>${esc(v.hint)}</small>` : ''}</h2>
${v.fillsContainer ? `<div class="ui-bundle-frame ui-bundle-frame--${v.frame}">\n${v.html.trimEnd()}\n</div>` : v.html.trimEnd()}
</section>`).join('\n');
}
export function bundleFiles(r, chain, tokens, esc) {
  const banner = (what) => `/* ${r.title} (${r.id}): ${what}. Generated; load order: tokens${chain.map((c) => `, ${c.id}`).join('')}. */\n`;
  const sample = (code) => (code ? [[`sample content for the examples (${r.id}.demo); not part of the component`, code]] : []);
  const cssParts = [['tokens', tokens], ...chain.filter((c) => c.code.css).map((c) => [c.id, c.code.css]), ...sample(r.demoCss)];
  const jsParts = [...chain.filter((c) => c.code.js).map((c) => [c.id, c.code.js]), ...sample(r.demoJs)];
  const css = banner('design tokens and every stylesheet it needs') + cssParts.map(([id, c]) => `\n/* --- ${id} --- */\n${c.trimEnd()}\n`).join('');
  const js = jsParts.length ? banner('every script it needs') + jsParts.map(([id, c]) => `\n/* --- ${id} --- */\n${c.trimEnd()}\n`).join('') : null;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(r.title)}</title>
<!-- ${esc(r.title)}: a self-contained copy with the design tokens and every file it needs inlined. -->
<style>
${css.trimEnd()}
/* Page around the component (not part of it) */
body { margin: 0; padding: var(--ui-space-6); font-family: var(--ui-font); color: var(--ui-color-text); background: var(--ui-color-bg); }
${FRAME_CSS}
</style>
</head>
<body>
${bundleBody(r, esc)}
${js ? `<script>\n${js.trimEnd()}\n</script>\n` : ''}</body>
</html>
`;
  return { css, js, html };
}

// --- llms-full.txt ------------------------------------------------------------------
// The Markdown file with long live-example markup (before/after demos and such) swapped for a link to the example.
export function llmsFullBody(r, abs) {
  let n = 0;
  return r.raw.replace(/```html preview([^\n]*)\n([\s\S]*?)```/g, (all, info, code) => {
    n++;
    if (code.length <= INLINE_MAX) return all;
    const title = info.match(/"([^"]*)"/)?.[1] || `example ${n}`;
    return `*Live example "${title}" (${code.length} characters of demo markup): ${abs(`${r.section}/${r.id}/example-${n}.html`)}*\n`;
  });
}
// Code after each entry: short snippets inline, otherwise the variant list and file links.
export function llmsFullCode(r, abs) {
  if (!r.hasCode) return '';
  const out = [''];
  if (r.variants?.length > 1) {
    out.push(`Variants (${r.variants.length}, each a copy-ready snippet in \`variants\` of ${abs(`data/resources/${r.id}.json`)}):`, '');
    for (const v of r.variants) out.push(`- \`${v.id}\`: ${v.group ? `${v.group} / ` : ''}${v.title}${v.hint ? `, ${v.hint}` : ''}`);
    if (r.variants.some((v) => v.fillsContainer)) out.push('', 'These are screen-sized: each fills its parent, so give the wrapper a width and height (`fillsContainer` in the JSON).');
    out.push('');
  }
  const html = r.code.html;
  if (html && html.length <= INLINE_MAX) out.push(`\`\`\`html file=${r.id}.html`, html.trimEnd(), '```', '');
  const label = { html: 'HTML', css: 'CSS', js: 'JS', sampleCss: 'sample content CSS', sampleJs: 'sample content JS' };
  const files = Object.entries(r.files).map(([k, f]) => `${label[k] || k} ${abs(f)}`);
  if (files.length) out.push(`Files: ${files.join(' · ')}`);
  if (r.bundle) out.push(`Bundle (tokens and requires included): ${Object.entries(r.bundle).map(([k, f]) => `${k.toUpperCase()} ${abs(f)}`).join(' · ')}`);
  return out.join('\n') + '\n';
}

// --- Token reference ------------------------------------------------------------------
// content/_tokens.css as data: every custom property with its group (the comment above it), its note (the comment
// beside it), its value and, where dark mode changes it, its dark value (content/themes/dark.css).
export function tokenReference(tokensCss, darkCss = '') {
  const decl = /^\s*(--ui-[\w-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*([\s\S]*?)\s*\*\/)?\s*$/;
  const dark = {};
  for (const line of darkCss.split('\n')) { const m = line.match(decl); if (m) dark[m[1]] = m[2].trim(); }
  const tokens = [];
  let group = null;
  let pending = '';
  for (const line of tokensCss.split('\n')) {
    if (/^\s*@media/.test(line)) break; // the reduced-motion override and utilities follow
    if (pending) { pending += ` ${line.trim()}`; if (line.includes('*/')) { group = pending.replace(/^\/\*\s*|\s*\*\/$/g, ''); pending = ''; } continue; }
    const c = line.match(/^\s*\/\*\s*(.*?)\s*(\*\/)?\s*$/);
    if (c && !decl.test(line)) { if (c[2]) group = c[1]; else pending = line.trim(); continue; }
    const m = line.match(decl);
    if (!m) continue;
    const title = (group || '').split(/\.\s/)[0];
    const points = m[2].trim().match(/^var\((--ui-[\w-]+)\)$/);
    tokens.push({
      name: m[1],
      group: (title || '').replace(/\.$/, ''),
      value: m[2].trim(),
      ...(dark[m[1]] ? { dark: dark[m[1]] } : {}),
      ...(points ? { pointsTo: points[1] } : {}),
      ...(m[3] ? { note: m[3] } : {}),
    });
  }
  return tokens;
}
// Compact list for llms.txt: one line per group.
export function tokenSummary(tokens) {
  const groups = new Map();
  for (const t of tokens) groups.set(t.group, [...(groups.get(t.group) || []), t.name]);
  return [...groups].map(([g, names]) => `- ${g}: ${names.map((n) => `\`${n}\``).join(', ')}`);
}

// --- Rules for generating new UI ---------------------------------------------------------
// The conventions from README.md and AGENTS.md that matter to someone (or a model) writing new markup with the library.
export const RULES = [
  'Use only the `--ui-*` tokens for colour, space, radius, shadow, type and motion. No hex, rgb() or hsl() values and no `var(--token, fallback)`.',
  'Decoration takes the palette colours (`--ui-color-accent`, `-electric`, `-orchid`). Status colours (`-info`, `-success`, `-warning`, `-danger`) only mean status. Text on a solid status colour uses `--ui-color-on-status`, text over imagery `--ui-color-on-media`, shadows and scrims mix `--ui-color-shadow`.',
  'Class names start with `ui-` and follow BEM: `ui-card`, `ui-card__title`, `ui-card--flat`. Private custom properties inside a component start with `--_`.',
  'JavaScript is optional, framework-free and hooks onto `data-ui-*` attributes. Wrap it in an IIFE, make it safe to load twice, and make the HTML correct before it runs (for example `hidden` on a closed panel). Components announce what happened with `ui-<name>:<event>` custom events.',
  'Prefer native elements (`<button>`, `<a href>`, `<dialog>`, `<label>` + `<input>`) over ARIA. Every control has a visible label or an `aria-label`. Hide text visually with `ui-visually-hidden` (in tokens.css).',
  'Focus is always visible: `:focus-visible` with `box-shadow: var(--ui-focus-ring)`. Targets are at least 24 px, 44 px for primary actions.',
  'Anything that animates has a `prefers-reduced-motion: reduce` rule, and anything that opens has a close animation. Base durations on `--ui-duration` and easing on `--ui-ease`.',
  'Spacing comes from the 4 px scale (`--ui-space-1` to `--ui-space-8`). Lay out with `ui-stack` (column) and `ui-cluster` (wrapping row) from the spacing component rather than margins on children.',
  'A design must work in light and dark (`data-mode="dark"`), with any palette (`data-palette`) and any theme (`data-theme`): never assume a light background.',
  'Placeholder content only: "Example User", name@example.com, example.com links.',
];
