// Component-library plugin for the knowledge-wiki engine (wired up in knowledge.config.mjs).
//   content/_tokens.css              shared design tokens, loaded by every component demo
//   content/<section>/<id>.html      a component's markup (required for type: component|pattern)
//   content/<section>/<id>.css|.js   its styles and behaviour (optional)
//   type: palette                    colours in frontmatter -> swatches + CSS custom properties
//   type: theme                      <id>.css token overrides, shown on content/_theme-showcase.html
//   content/<section>/<id>.demo.css  styles (and <id>.demo.js, behaviour) only its previews need: not in the code tabs or data files
//   static/demo.css, static/demo.js  the frame and shared kit every preview loads (gallery, before/after, principles)
// Adds live demos (demo.html, example-N.html), HTML/CSS/JS code tabs and raw files under data/components/.
// For tools and AI (scripts/llm-data.mjs): demo-free HTML split into variants, bundles under data/bundles/, a licence
// on every record and a compact llms-full.txt.

import fs from 'node:fs';
import path from 'node:path';
import { escapeHtml as esc, slugify } from 'knowledge-wiki/lib';
import { variantsOf, cleanMarkup, bundleFiles, llmsFullBody, llmsFullCode, tokenReference, tokenSummary, RULES } from './llm-data.mjs';
import { writeSiteLooks, paletteCss as layeredPaletteCss, lookBoot, lookLinks, contrast, gradientOf } from './site-looks.mjs';

const STATUSES = ['stable', 'beta', 'draft', 'deprecated'];
const CODE_TYPES = ['component', 'pattern'];
const LAYOUTS = ['centered', 'padded', 'fullscreen'];
const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
// Components a theme is shown on when it has no <id>.html of its own (see content/_theme-showcase.html).
const THEME_SHOWCASE_REQUIRES = ['button', 'text-field', 'alert', 'cards'];
const codeExt = { html: 'html', css: 'css', js: 'js' };
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// The library's own licence (LICENSE); a component adapted from elsewhere names its own in frontmatter.
const LICENSE = 'MIT';

// --- Colour palettes ---------------------------------------------------------
function paletteHtml(colors, angle) {
  return `${angle != null ? `<div class="palette-gradient" style="background:${gradientOf(Object.values(colors).map((v) => String(v).toLowerCase()), angle)}"><code>${angle}° · ${Object.keys(colors).length} stops</code></div>\n` : ''}<ul class="palette">\n${Object.entries(colors).map(([n, v]) => {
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
let tokensCss = '';
let tokenList = [];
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
<html lang="en"${r.type === 'theme' ? (r.mode ? ` data-mode="${r.mode}"` : ` data-theme="${r.id}"`) : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="${up}assets/tokens.css">
<link rel="stylesheet" href="${up}assets/demo.css">
${chain.filter((c) => c.files.css).map((c) => `<link rel="stylesheet" href="${up}${c.files.css}">`).join('\n')}${r.demoCss ? '\n<link rel="stylesheet" href="demo.css">' : ''}
</head>
<body class="ui-demo ui-demo--${layout}">
<div class="ui-demo-stage">
${markup.trim()}
</div>
<script src="${up}assets/demo.js"></script>
${chain.filter((c) => c.files.js).map((c) => `<script src="${up}${c.files.js}"></script>`).join('\n')}${r.demoJs ? '\n<script src="demo.js"></script>' : ''}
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
  icons: {
    motion: '<path d="M12 4v16"/><path d="m8 8 4-4 4 4"/><path d="m8 16 4 4 4-4"/>',
    festive: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v9H5v-9"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  },
  // Apply the saved site theme and palette before first paint (custom.js loads deferred and takes over).
  headScript: () => lookBoot,
  headLinks: (api, { up }) => lookLinks(up),

  knownKeys: ['status', 'layout', 'previewHeight', 'requires', 'colors', 'gradient', 'roles', 'mode', 'useWhen', 'avoidWhen'],

  loadResource(r, { data: d, dir, where, fail, content }) {
    const tokenFile = path.join(content, '_tokens.css');
    if (!tokensCss && fs.existsSync(tokenFile)) tokensCss = fs.readFileSync(tokenFile, 'utf8');
    const readCode = (ext) => {
      const f = path.join(dir, r.id + ext);
      return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\s+$/, '') + '\n' : null;
    };
    const code = { html: readCode('.html'), css: readCode('.css'), js: readCode('.js') };
    r.demoCss = readCode('.demo.css');
    r.demoJs = readCode('.demo.js');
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
        const roles = d.roles && typeof d.roles === 'object' ? d.roles : {};
        for (const [k, n] of Object.entries(roles)) if (!(n in colors)) fail(`${where}: role ${k} names "${n}", which is not in colors`);
        if (!code.css) code.css = layeredPaletteCss(r, colors, roles, angle, content);
        demoHtml = code.html || paletteHtml(colors, angle);
      }
      r.colors = d.colors;
      r.gradient = d.gradient != null ? Number(d.gradient) : null;
      // Facts the frontmatter already holds are written into the specs here, so no page repeats them by hand.
      const count = colors && typeof colors === 'object' ? Object.keys(colors).length : 0;
      r.specs = { Colours: count, Gradient: r.gradient != null ? `${count} stops, ${r.gradient}°` : 'None', 'Applies with': `data-palette="${r.id}"`, ...r.specs };
    }
    if (r.type === 'theme') {
      if (!code.css) fail(`${where}: a theme needs its token overrides in ${r.id}.css`);
      r.mode = d.mode || null; // a theme with mode: dark is the dark mode (data-mode), not a style
      r.specs = { 'Applies with': r.mode ? `data-mode="${r.mode}"` : `data-theme="${r.id}"`, ...r.specs };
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
    r.license = d.license || LICENSE;
    r.credit = d.credit || null;
    // One sentence each: when the component is the right choice and when another one is (llms.txt, JSON, side panel).
    r.useWhen = d.useWhen || null;
    r.avoidWhen = d.avoidWhen || null;
    r.extraLinks = r.requires;
  },

  validate({ resources, sections, resourceById: byId, fail }) {
    resourceById = byId;
    // Hide empty categories: a section with no entries is left out of the sidebar, home page, data files and sitemap.
    for (let i = sections.length - 1; i >= 0; i--) if (!sections[i].resources.length) sections.splice(i, 1);
    let broken = false;
    for (const r of resources) for (const id of r.requires) if (!resources.some((o) => o.id === id && o.hasCode)) { broken = true; fail(`${r.srcPath}: requires unknown component "${id}"`); }
    if (broken) return;
    // Copy-ready markup: the demo kit's frames and captions removed, one snippet per numbered demo item.
    // The live previews keep using the original markup (r.demoHtml).
    for (const r of resources) {
      if (!r.code.html) continue;
      r.variants = variantsOf(r.code.html, r.title);
      r.code.html = cleanMarkup(r.variants);
      const left = r.code.html.match(/class="[^"]*\bui-demo[\w-]*/);
      if (left) fail(`${r.srcPath}: the demo kit class in "${left[0]}" is left in the copy-ready HTML; wrap the component, not the frame`);
    }
  },

  writeFiles({ write, content, resources, out, urlOf }) {
    const tokens = tokensCss;
    write('assets/tokens.css', tokens);
    write('data/tokens.css', tokens);
    const darkFile = path.join(content, 'themes', 'dark.css');
    tokenList = tokenReference(tokens, fs.existsSync(darkFile) ? fs.readFileSync(darkFile, 'utf8') : '');
    write('data/tokens.json', JSON.stringify({ about: 'Design tokens (CSS custom properties) every component reads. value is the light default; dark is the value under data-mode="dark" (Ultraviolet palette). --ui-color-* tokens point at the palette layer (--ui-palette-*), which a palette replaces and a theme remaps.', css: 'data/tokens.css', tokens: tokenList }, null, 2));
    // Component source files, served as-is so they can be copied or linked.
    for (const r of resources) {
      r.files = {};
      for (const [k, ext] of Object.entries(codeExt)) {
        if (!r.code[k]) continue;
        write(`data/components/${r.id}.${ext}`, r.code[k]);
        r.files[k] = `data/components/${r.id}.${ext}`;
      }
      // Sample content styles and behaviour for the examples (<id>.demo.css / .demo.js), published separately.
      if (r.demoCss) write(r.files.sampleCss = `data/components/${r.id}.sample.css`, r.demoCss);
      if (r.demoJs) write(r.files.sampleJs = `data/components/${r.id}.sample.js`, r.demoJs);
      // Bundles: tokens, required components and the component in load order, plus a standalone page.
      if (!CODE_TYPES.includes(r.type)) continue;
      const b = bundleFiles(r, withRequires(r), tokens, esc);
      r.bundle = {};
      for (const [k, text] of Object.entries(b)) {
        if (!text) continue;
        write(`data/bundles/${r.id}.${k}`, text);
        r.bundle[k] = `data/bundles/${r.id}.${k}`;
      }
    }
    for (const r of resources) {
      if (!r.demoHtml) continue;
      write(demoFile(r), demoPage(r, r.demoHtml, { title: `${r.title} · preview`, layout: r.layout }));
      if (r.demoCss) write(`${r.section}/${r.id}/demo.css`, r.demoCss);
      if (r.demoJs) write(`${r.section}/${r.id}/demo.js`, r.demoJs);
    }
    // Let visitors apply any theme or palette to the whole site (see scripts/site-looks.mjs).
    writeSiteLooks({ out, content, resources, urlOf });
  },

  record(r, full, { abs }) {
    const chain = withRequires(r);
    return {
      status: r.status,
      requires: r.requires,
      license: r.license,
      ...(r.credit ? { credit: r.credit } : {}),
      ...(r.useWhen ? { useWhen: r.useWhen } : {}),
      ...(r.avoidWhen ? { avoidWhen: r.avoidWhen } : {}),
      ...(r.colors ? { colors: r.colors } : {}),
      ...(r.gradient != null ? { gradient: r.gradient } : {}),
      files: Object.fromEntries(Object.entries(r.files).map(([k, f]) => [k, abs(f)])),
      demo: demoFile(r) ? abs(demoFile(r)) : null,
      ...(r.bundle ? { bundle: Object.fromEntries(Object.entries(r.bundle).map(([k, f]) => [k, abs(f)])) } : {}),
      ...(full && r.hasCode ? {
        install: {
          order: ['tokens', ...chain.map((c) => c.id)],
          css: [abs('data/tokens.css'), ...chain.filter((c) => c.files.css).map((c) => abs(c.files.css))],
          js: chain.filter((c) => c.files.js).map((c) => abs(c.files.js)),
        },
      } : {}),
      ...(full && r.variants?.length > 1 ? { variants: r.variants } : {}),
      ...(full ? { code: { html: r.code.html, css: r.code.css, js: r.code.js } } : {}),
    };
  },
  index: ({ abs }) => ({ license: LICENSE, tokens: abs('data/tokens.css'), tokenReference: abs('data/tokens.json') }),

  llmsData: ({ abs }) => [
    `- Every component's HTML, CSS and JS is also in \`code\` in its JSON, and as raw files: ${abs('data/components/{id}.html')}, .css and .js. The HTML is copy-ready: preview frames are left out`,
    `- Components with several variants list each one as a separate snippet in \`variants\` (id, title, hint, html) in their JSON`,
    `- One-file bundles with the tokens and every required component included, in load order: ${abs('data/bundles/{id}.css')}, .js, and a standalone ${abs('data/bundles/{id}.html')}. \`install\` in the JSON lists the same files separately`,
    `- Shared design tokens (CSS custom properties) every component relies on: ${abs('data/tokens.css')}, and as a reference with groups, notes and dark values: ${abs('data/tokens.json')}`,
  ],
  llms: ({ ordered: resources }) => [
    '## Using a component',
    '',
    '1. Include tokens.css once per page (or use the component\'s bundle, which already holds it).',
    '2. Add the CSS of every component in `install.css` (its `requires` first), paste its HTML (or one snippet from `variants`), and add the files in `install.js` at the end of <body>.',
    '3. Class names use the `ui-` prefix with BEM-style modifiers (`ui-button--secondary`). JS hooks use `data-ui-*` attributes.',
    '4. Keep the accessibility notes in each component (roles, labels, keyboard support).',
    '',
    'Three layers combine on <html>: a palette sets the colours (`data-palette="<id>"`), a theme sets the style (`data-theme="<id>"`) and `data-mode="dark"` switches to dark values.',
    'Colour palettes (`type: palette`) list their colours in `colors` and publish them as plain custom properties (`--color-<name>`) and as the component palette (`--ui-palette-*`).',
    'Themes (`type: theme`) are CSS files that restyle the `--ui-*` tokens inside `[data-theme="<id>"]` and take their colours from the palette.',
    'Classes starting with `ui-demo-` belong to the site\'s preview frames and are already left out of the published HTML. Some examples also use sample content classes (`ui-<id>-demo…`), styled by `files.sampleCss` / `sampleJs`; the bundles include them, and you can drop them along with the sample content.',
    'Variants with `fillsContainer: true` are screen-sized (an app shell, a phone screen, a scroll area): each fills its parent, so give the wrapper a width and height.',
    '',
    '## Choosing a component',
    '',
    'Each component says when it fits (`useWhen`) and when something else does (`avoidWhen`); both are in its JSON and in the index.',
    '',
    ...resources.filter((r) => r.useWhen).map((r) => `- \`${r.id}\` (${r.title}). Use for: ${r.useWhen} Not for: ${r.avoidWhen || 'n/a'}`),
    '',
    '## Design tokens',
    '',
    'Values, dark values and notes are in data/tokens.json. Names by group:',
    '',
    ...tokenSummary(tokenList),
    '',
    '## Rules for building new UI with this library',
    '',
    'When you write new markup or a new component that should match the library, follow these:',
    '',
    ...RULES.map((r) => `- ${r}`),
    '',
    '## Licence',
    '',
    `The library is ${LICENSE}-licensed: use, change and ship the code, keeping the licence notice. Each component's JSON has \`license\` and, for designs adapted from someone's post, \`credit\` naming who had the idea; the code itself is an original implementation.`,
    '',
    '## llms-full.txt',
    '',
    'llms-full.txt holds every page\'s docs and specs with short snippets inline. Long demo markup and the CSS and JS are linked instead of inlined, to keep it small; fetch the JSON or the bundle for the code.',
    '',
  ],
  llmsFullBody: (r, { abs }) => llmsFullBody(r, abs),
  llmsFull: (r, { abs }) => llmsFullCode(r, abs),
  robotsAllow: () => ['assets/tokens.css'],
  structuredDataRows: () => `<tr><td><code>data/components/{id}.html|css|js</code></td><td>The raw component files, ready to copy (no preview frames).</td></tr>
          <tr><td><code>data/bundles/{id}.css|js|html</code></td><td>One-file bundles with the tokens and required components included, and a standalone page.</td></tr>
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
    return `<span class="live-thumb" aria-hidden="true"><iframe data-src="${up}${demoFile(r)}" tabindex="-1" scrolling="no" title=""></iframe><noscript><iframe src="${up}${demoFile(r)}" tabindex="-1" loading="lazy" scrolling="no" title=""></iframe></noscript></span>`;
  },
  cardMeta: (r) => `${esc(capitalize(r.type))} · ${statusBadge(r)}`,
  eyebrow: statusBadge,
  hero: (r, { up = '../../', previewHtml }) => `${demoFile(r) ? playground(r) : `<figure class="hero-preview">${previewHtml(r, up)}</figure>`}
        ${r.hasCode ? codePanel(r) : ''}`,
  sideBlocks: (r, { linkList }) => (r.useWhen ? `<section class="side-block" id="when-to-use">
              <h2 class="side-title"><a class="anchor" href="#when-to-use" aria-label="Link to when to use">#</a>When to use</h2>
              <p class="small"><strong>Use for:</strong> ${esc(r.useWhen)}</p>
              ${r.avoidWhen ? `<p class="muted small"><strong>Not for:</strong> ${esc(r.avoidWhen)}</p>` : ''}
            </section>` : '') + (r.requires.length ? `<section class="side-block" id="requires">
              <h2 class="side-title"><a class="anchor" href="#requires" aria-label="Link to requirements">#</a>Requires</h2>
              <p class="muted small">Include these components' CSS and JS too.</p>
              ${linkList(r.requires)}
            </section>` : ''),
  dataLinks: (r) => [...Object.values(r.files), ...Object.values(r.bundle || {})]
    .map((f) => `<li><a href="../../${f}">${f.replace(/^data\//, '')}</a></li>`).join(''),
  jsonLd: () => ({ '@type': 'SoftwareSourceCode', programmingLanguage: ['HTML', 'CSS', 'JavaScript'] }),
};
