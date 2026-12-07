// Palettes, themes and modes as three layers that combine, and the site-wide look switcher.
//   palette (data-palette)  colours: sets the --ui-palette-* tokens, with light and dark values
//   theme   (data-theme)    style and effects: remaps the --ui-color-* tokens from the palette tokens
//   mode    (data-mode)     light or dark: picks the palette's dark values (themes/dark.css holds Ultraviolet's)
// paletteCss() writes a palette's CSS tab. writeSiteLooks() runs in the plugin's writeFiles hook: it appends the
// same layers, re-scoped to the site's <html>, to assets/custom.css and puts window.__uiLooks on top of assets/custom.js.

import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_PALETTE = 'ultraviolet';
// Inlined in every page's <head> (engine headScript hook): sets the saved look's attributes before first paint,
// the same way static/custom.js does, so navigating never flashes the default look.
export const lookBoot = `(function(d){try{var t=localStorage.getItem('ui:theme')||'',p=localStorage.getItem('ui:palette')||'';if(p==='${DEFAULT_PALETTE}')p='';if(t)d.setAttribute('data-ui-site-theme',t);if(p)d.setAttribute('data-ui-site-palette',p);if(t||p)d.setAttribute('data-ui-site-look','');var ok=/^[a-z0-9-]+$/;window.__uiLookCss=function(up){var h='';if(p&&ok.test(p))h+='<link rel="stylesheet" data-ui-look-css="palette" href="'+up+'assets/looks/'+p+'.css">';if(t&&ok.test(t))h+='<link rel="stylesheet" data-ui-look-css="theme" href="'+up+'assets/looks/'+t+'.css">';if(h)document.write(h)}}catch(e){}})(document.documentElement)`;
// Placed after the site's stylesheets on every page (engine headLinks hook): loads only the saved palette's and theme's CSS,
// render-blocking, so the look is there at first paint. static/custom.js loads them when the look changes.
export const lookLinks = (up) => `<script>window.__uiLookCss&&__uiLookCss(${JSON.stringify(up)})</script>`;
const rgb = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const hex = (c) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t)); // t = share of b
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
// OKLab chroma: how colourful a colour looks, independent of lightness.
const chroma = (h) => {
  const [r, g, b] = rgb(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363137098 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s);
};
// Step a colour towards `to` until it reaches the contrast target against `against`.
const fit = (c, to, against, target) => {
  for (let t = 0; t <= 1.001; t += 0.04) { const v = mix(c, to, t); if (contrast(v, against) >= target) return v; }
  return to;
};
export const gradientOf = (list, angle) => `linear-gradient(${angle}deg, ${list.map((c, i) => `${c} ${Math.round((i / Math.max(list.length - 1, 1)) * 100)}%`).join(', ')})`;
const KEYS = ['bg', 'surface', 'sunken', 'text', 'text-muted', 'border', 'border-strong', 'accent', 'accent-hover', 'accent-contrast', 'accent-soft', 'electric', 'orchid', 'glow', 'gradient'];
const readTokens = (css) => Object.fromEntries(KEYS.map((k) => [k, css.match(new RegExp(`--ui-palette-${k}\\s*:\\s*([^;]+);`))?.[1].trim()]).filter(([, v]) => v));
const block = (sel, t) => `${sel} {\n${KEYS.filter((k) => t[k]).map((k) => `  --ui-palette-${k}: ${t[k]};`).join('\n')}\n}`;

// Light and dark palette tokens from a palette's colours. roles: names colours for accent, electric, orchid,
// glow, bg, text and muted; anything not named is picked by colourfulness and tuned until it passes contrast.
export function paletteTokens(colors, roles = {}, angle = null) {
  const byName = Object.fromEntries(Object.entries(colors).map(([n, v]) => [n, String(v).toLowerCase()]));
  const role = (k) => (roles[k] && byName[roles[k]]) || null;
  const vivid = Object.values(byName).sort((a, b) => chroma(b) - chroma(a));
  const raw = role('accent') || vivid[0];
  const electric = role('electric') || vivid[1] || raw;
  const orchid = role('orchid') || vivid[2] || electric;
  const glow = role('glow') || raw;
  const gradient = angle != null ? gradientOf(Object.values(byName), angle) : gradientOf([electric, glow, orchid], 135);
  const a = fit(raw, '#000000', '#ffffff', 4.5);
  const bg = role('bg') && lum(role('bg')) > 0.75 ? role('bg') : mix(a, '#fdfdfd', 0.97);
  const light = {
    bg, surface: '#ffffff', sunken: mix(a, mix(bg, '#000000', 0.03), 0.94),
    text: role('text') || mix(a, '#121216', 0.84), 'text-muted': role('muted') || mix(a, '#44444c', 0.88),
    border: mix(a, '#e6e6ea', 0.88), 'border-strong': mix(a, '#c9c9d0', 0.8),
    accent: a, 'accent-hover': mix(a, '#000000', 0.18), 'accent-contrast': '#ffffff', 'accent-soft': mix(a, '#ffffff', 0.88),
    electric, orchid, glow, gradient,
  };
  const d = fit(raw, '#ffffff', '#141318', 5.5);
  const dark = {
    bg: mix(d, '#0f0e13', 0.95), surface: mix(d, '#18171d', 0.93), sunken: mix(d, '#211f27', 0.93),
    text: mix(d, '#f1f0f4', 0.92), 'text-muted': mix(d, '#bab9c2', 0.9),
    border: mix(d, '#2b2a32', 0.85), 'border-strong': mix(d, '#45434e', 0.8),
    accent: d, 'accent-hover': mix(d, '#ffffff', 0.2), 'accent-contrast': contrast(d, '#ffffff') >= 4.5 ? '#ffffff' : '#141318', 'accent-soft': mix(d, '#141318', 0.8),
    electric: fit(electric, '#ffffff', '#141318', 3), orchid: fit(orchid, '#ffffff', '#141318', 3), glow: fit(glow, '#ffffff', '#141318', 3),
  };
  return { light, dark };
}

// The CSS tab of a palette: plain --color-* variables plus the palette layer for the components.
export function paletteCss(r, colors, roles, angle, content) {
  const vars = Object.entries(colors).map(([n, v]) => `  --color-${n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}: ${String(v).toLowerCase()};`);
  let t;
  if (r.id === DEFAULT_PALETTE) {
    const read = (f) => (fs.existsSync(path.join(content, f)) ? readTokens(fs.readFileSync(path.join(content, f), 'utf8')) : {});
    t = { light: read('_tokens.css'), dark: read('themes/dark.css') };
  } else t = paletteTokens(colors, roles, angle);
  return `/* ${r.title}: the colours */
:root {
${vars.join('\n')}
}

/* As a palette for the components: <html data-palette="${r.id}">, add data-mode="dark" for its dark values. */
${block(`[data-palette="${r.id}"]`, t.light)}
${block(`[data-palette="${r.id}"][data-mode="dark"]`, t.dark)}
`;
}

// --- Site ------------------------------------------------------------------
// Split CSS into top-level chunks (rules and @-blocks), so each can be re-scoped.
const chunks = (css) => {
  const out = []; let depth = 0; let start = 0;
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === '{') depth++;
    else if (clean[i] === '}' && --depth === 0) { out.push(clean.slice(start, i + 1).trim()); start = i + 1; }
  }
  return out.filter(Boolean);
};
const LOOK = ':root[data-ui-site-look]';
// Component selectors -> site selectors. Mode "dark" becomes the site's own switch, light/dark/system.
function scope(css, mode) {
  return chunks(css).map((c) => {
    const at = c.match(/^(@[^{]+)\{([\s\S]*)\}$/);
    if (at) { const inner = scope(at[2], mode); return inner ? `${at[1]}{\n${inner}\n}` : ''; }
    const [sel, body] = [c.slice(0, c.indexOf('{')), c.slice(c.indexOf('{'))];
    const hasMode = sel.includes('[data-mode="dark"]');
    if (mode === 'system' && !hasMode) return '';
    const parts = sel.split(',').map((s) => s.trim()).map((s) => {
      s = s.replace(/\[data-palette="([^"]+)"\]/g, '[data-ui-site-palette="$1"]').replace(/\[data-theme="([^"]+)"\]/g, '[data-ui-site-theme="$1"]')
        .replace(/\[data-mode="dark"\]/g, mode === 'system' ? ':not([data-theme="light"])' : '[data-theme="dark"]');
      return s.startsWith(':root') ? s.replace(':root', LOOK) : `${LOOK}${s}`;
    });
    return `${parts.join(', ')} ${body}`;
  }).filter(Boolean).join('\n');
}
const site = (css) => `${scope(css, 'attr')}\n@media (prefers-color-scheme: dark) {\n${scope(css, 'system')}\n}`;

const MAP = `${LOOK} {
  --bg: var(--ui-color-bg); --surface: var(--ui-color-surface); --sunken: var(--ui-color-sunken);
  --ink: var(--ui-color-text); --ink-2: var(--ui-color-text-muted);
  --ink-3: color-mix(in srgb, var(--ui-color-text-muted) 82%, var(--ui-color-bg));
  --line: var(--ui-color-border); --line-strong: var(--ui-color-border-strong);
  --accent: var(--ui-color-accent); --accent-soft: var(--ui-color-accent-soft);
  --brand-gradient: var(--ui-gradient-brand);
  --code-bg: color-mix(in srgb, var(--ui-palette-accent) 22%, #0c0b10);
  --glow: color-mix(in srgb, var(--ui-palette-surface) 92%, transparent);
  --radius: calc(var(--ui-radius-lg) + 2px);
}
${LOOK}[data-theme="dark"] { --shadow-rgb: 0 0 0; --code-bg: color-mix(in srgb, var(--ui-palette-accent) 10%, #08080a); }
@media (prefers-color-scheme: dark) { ${LOOK}:not([data-theme="light"]) { --shadow-rgb: 0 0 0; --code-bg: color-mix(in srgb, var(--ui-palette-accent) 10%, #08080a); } }`;

export function writeSiteLooks({ out, content, resources, urlOf }) {
  const themes = resources.filter((r) => r.type === 'theme' && r.code?.css);
  const palettes = resources.filter((r) => r.type === 'palette' && r.colors);
  const read = (f) => (fs.existsSync(path.join(content, f)) ? fs.readFileSync(path.join(content, f), 'utf8') : '');
  const modes = themes.filter((t) => t.mode);
  const styles = themes.filter((t) => !t.mode);
  // Order matters: tokens, mode, then the chosen palette and theme (each later layer wins on equal specificity).
  // Tokens, modes and the map to the site's own variables are in custom.css. Each palette and theme is its own file
  // under assets/looks/, loaded only when it is the saved look (lookBoot + lookLinks) or picked (static/custom.js).
  const css = ['\n/* ---- Site looks (generated by scripts/site-looks.mjs) ---- */',
    site(read('_tokens.css').replace(':root, [data-palette], [data-mode], [data-theme]', ':root')),
    ...modes.map((t) => site(t.code.css)),
    MAP];
  fs.appendFileSync(path.join(out, 'assets', 'custom.css'), `${css.join('\n')}\n`);
  fs.mkdirSync(path.join(out, 'assets', 'looks'), { recursive: true });
  for (const p of palettes) fs.writeFileSync(path.join(out, 'assets', 'looks', `${p.id}.css`), `${site(p.code.css.replace(/^:root \{[\s\S]*?\}\n/m, ''))}\n`);
  for (const t of styles) fs.writeFileSync(path.join(out, 'assets', 'looks', `${t.id}.css`), `${site(t.code.css)}\n`);

  const looks = {
    defaultPalette: DEFAULT_PALETTE,
    modes: modes.map((t) => ({ id: t.id, title: t.title, url: urlOf(t.id), mode: t.mode })),
    themes: styles.map((t) => ({ id: t.id, title: t.title, url: urlOf(t.id) })),
    palettes: palettes.map((p) => ({ id: p.id, title: p.title, url: urlOf(p.id), swatch: Object.values(p.colors).map((v) => String(v).toLowerCase()) })),
  };
  const jsFile = path.join(out, 'assets', 'custom.js');
  const js = fs.existsSync(jsFile) ? fs.readFileSync(jsFile, 'utf8') : '';
  fs.writeFileSync(jsFile, `window.__uiLooks = ${JSON.stringify(looks)};\n${js}`);
}
