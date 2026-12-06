// Component-library plugin for the knowledge-wiki engine (wired up in knowledge.config.mjs).
//   content/_tokens.css              shared design tokens, loaded by every component demo
//   content/<section>/<id>.html      a component's markup (required for type: component|pattern)
//   content/<section>/<id>.css|.js   its styles and behaviour (optional)
//   type: palette                    colours in frontmatter -> swatches + CSS custom properties
//   type: theme                      <id>.css token overrides, shown on content/_theme-showcase.html
// Adds live demos (demo.html, example-N.html), HTML/CSS/JS code tabs and raw files under data/components/.

import fs from 'node:fs';
import path from 'node:path';
import { escapeHtml as esc, slugify } from 'knowledge-wiki/lib';

const STATUSES = ['stable', 'beta', 'draft', 'deprecated'];
const CODE_TYPES = ['component', 'pattern'];
const LAYOUTS = ['centered', 'padded', 'fullscreen'];
const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
// Components a theme is shown on when it has no <id>.html of its own (see content/_theme-showcase.html).
const THEME_SHOWCASE_REQUIRES = ['button', 'text-field', 'alert', 'card', 'tabs'];
const codeExt = { html: 'html', css: 'css', js: 'js' };
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// --- Colour palettes ---------------------------------------------------------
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

// --- Demo pages ----------------------------------------------------------------
let resourceById;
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
const demoFile = (r) => (r.demoHtml ? `${r.section}/${r.id}/demo.html` : null);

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
const statusBadge = (r) => `<span class="status status-${r.status}">${esc(capitalize(r.status))}</span>`;

export default {
  knownKeys: ['status', 'layout', 'previewHeight', 'requires', 'colors', 'gradient'],

  loadResource(r, { data: d, dir, where, fail, content }) {
    const readCode = (ext) => {
      const f = path.join(dir, r.id + ext);
      return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\s+$/, '') + '\n' : null;
    };
    const code = { html: readCode('.html'), css: readCode('.css'), js: readCode('.js') };
    if (CODE_TYPES.includes(r.type) && !code.html) fail(`${where}: a ${r.type} needs markup in ${r.id}.html`);
    let demoHtml = code.html;
    if (r.type === 'palette') {
      const colors = d.colors;
      if (!colors || typeof colors !== 'object' || Array.isArray(colors) || !Object.keys(colors).length) {
        fail(`${where}: a palette needs a colors: map of Name: "#hex"`);
      } else {
        for (const [n, v] of Object.entries(colors)) if (!HEX_RE.test(String(v))) fail(`${where}: colour "${n}" must be a hex value like "#2f7d5b"`);
        const angle = d.gradient == null ? null : Number(d.gradient);
        if (angle != null && Number.isNaN(angle)) fail(`${where}: gradient must be an angle in degrees, like 180`);
        if (!code.css) code.css = paletteCss(r.id, r.title, colors, angle);
        demoHtml = code.html || paletteHtml(colors, angle);
      }
      r.colors = d.colors;
      r.gradient = d.gradient != null ? Number(d.gradient) : null;
    }
    if (r.type === 'theme') {
      if (!code.css) fail(`${where}: a theme needs its token overrides in ${r.id}.css`);
      const showcase = path.join(content, '_theme-showcase.html');
      demoHtml = code.html || (fs.existsSync(showcase) ? fs.readFileSync(showcase, 'utf8') : null);
    }
    r.status = d.status || 'beta';
    if (!STATUSES.includes(r.status)) fail(`${where}: status must be one of ${STATUSES.join(', ')}`);
    const layout = d.layout || 'centered';
    if (!LAYOUTS.includes(layout)) fail(`${where}: layout must be one of ${LAYOUTS.join(', ')}`);
    r.layout = d.layout || (r.type === 'palette' ? 'padded' : layout);
    r.previewHeight = Number(d.previewHeight) || (r.type === 'palette' ? 460 : r.type === 'theme' ? 420 : 280);
    r.code = code;
    r.hasCode = Boolean(code.html || code.css || code.js);
    r.requires = d.requires || (r.type === 'theme' && !code.html ? THEME_SHOWCASE_REQUIRES : []);
    r.demoHtml = demoHtml;
    r.extraLinks = r.requires;
  },

  validate({ resources, resourceById: byId, fail }) {
    resourceById = byId;
    for (const r of resources) for (const id of r.requires) if (!resources.some((o) => o.id === id && o.hasCode)) fail(`${r.srcPath}: requires unknown component "${id}"`);
  },

  writeFiles({ write, content, resources }) {
    const tokens = fs.existsSync(path.join(content, '_tokens.css')) ? fs.readFileSync(path.join(content, '_tokens.css'), 'utf8') : '';
    write('assets/tokens.css', tokens);
    write('data/tokens.css', tokens);
    // Component source files, served as-is so they can be copied or linked.
    for (const r of resources) {
      r.files = {};
      for (const [k, ext] of Object.entries(codeExt)) {
        if (!r.code[k]) continue;
        write(`data/components/${r.id}.${ext}`, r.code[k]);
        r.files[k] = `data/components/${r.id}.${ext}`;
      }
    }
    for (const r of resources) {
      if (r.demoHtml) write(demoFile(r), demoPage(r, r.demoHtml, { title: `${r.title} · preview`, layout: r.layout }));
    }
  },

  record(r, full, { abs }) {
    return {
      status: r.status,
      requires: r.requires,
      ...(r.colors ? { colors: r.colors } : {}),
      ...(r.gradient != null ? { gradient: r.gradient } : {}),
      files: Object.fromEntries(Object.entries(r.files).map(([k, f]) => [k, abs(f)])),
      demo: demoFile(r) ? abs(demoFile(r)) : null,
      ...(full ? { code: { html: r.code.html, css: r.code.css, js: r.code.js } } : {}),
    };
  },
  index: ({ abs }) => ({ tokens: abs('data/tokens.css') }),

  llmsData: ({ abs }) => [
    `- Every component's HTML, CSS and JS is also in \`code\` in its JSON, and as raw files: ${abs('data/components/{id}.html')}, .css and .js`,
    `- Shared design tokens (CSS custom properties) every component relies on: ${abs('data/tokens.css')}`,
  ],
  llms: () => [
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
  ],
  llmsFull: (r) => Object.entries(r.code).filter(([, c]) => c).map(([k, c]) => `\n\`\`\`${k} file=${r.id}.${codeExt[k]}\n${c.trimEnd()}\n\`\`\`\n`).join(''),
  robotsAllow: () => ['assets/tokens.css'],
  structuredDataRows: () => `<tr><td><code>data/components/{id}.html|css|js</code></td><td>The raw component files, ready to copy.</td></tr>
          <tr><td><a href="../data/tokens.css"><code>data/tokens.css</code></a></td><td>Shared design tokens (CSS custom properties) used by every component.</td></tr>`,

  // ```html preview "Title" blocks in a component's docs become live examples.
  markdownCtx(r, { write }) {
    let n = 0;
    return {
      preview: (code, { title, pre, height }) => {
        n++;
        const file = `example-${n}.html`;
        write(`${r.section}/${r.id}/${file}`, demoPage(r, code, { title: `${r.title} · ${title || `example ${n}`}`, layout: 'example' }));
        return `<figure class="example" id="example-${n}">
  ${title ? `<figcaption class="example-title"><a class="anchor" href="#example-${n}" aria-label="Link to this example">#</a>${esc(title)}</figcaption>` : ''}
  <div class="example-stage"><iframe src="${file}" title="${esc(`${r.title}: ${title || `example ${n}`}`)}" loading="lazy" data-autosize${height ? ` data-min-height="${height}" style="height:${height}px"` : ''}></iframe></div>
  <details class="example-code"><summary>Show code</summary><div class="code-block"><button type="button" class="copy-btn" data-copy-from="next">Copy</button>${pre}</div></details>
</figure>`;
      },
    };
  },

  // Cards show a scaled, non-interactive iframe of the demo when there is no image.
  cardPreview(r, up) {
    if (r.preview || !demoFile(r)) return null;
    return `<span class="live-thumb" aria-hidden="true"><iframe src="${up}${demoFile(r)}" tabindex="-1" loading="lazy" scrolling="no" title=""></iframe></span>`;
  },
  cardMeta: (r) => `${esc(capitalize(r.type))} · ${statusBadge(r)}`,
  eyebrow: statusBadge,
  hero: (r, { up = '../../', previewHtml }) => `${demoFile(r) ? playground(r) : `<figure class="hero-preview">${previewHtml(r, up)}</figure>`}
        ${r.hasCode ? codePanel(r) : ''}`,
  sideBlocks: (r, { linkList }) => (r.requires.length ? `<section class="side-block" id="requires">
              <h2 class="side-title"><a class="anchor" href="#requires" aria-label="Link to requirements">#</a>Requires</h2>
              <p class="muted small">Include these components' CSS and JS too.</p>
              ${linkList(r.requires)}
            </section>` : null),
  dataLinks: (r) => Object.entries(r.files).map(([k, f]) => `<li><a href="../../${f}">${r.id}.${codeExt[k]}</a></li>`).join(''),
  jsonLd: () => ({ '@type': 'SoftwareSourceCode', programmingLanguage: ['HTML', 'CSS', 'JavaScript'] }),
};
