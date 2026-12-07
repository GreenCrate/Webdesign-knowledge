// The library's conventions (README, "Code conventions"), checked on every component so pages stay uniform.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseYamlSubset } from 'knowledge-wiki/lib';

const CONTENT = 'content';
const sections = fs.readdirSync(CONTENT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const pages = sections.flatMap((s) => fs.readdirSync(path.join(CONTENT, s)).filter((f) => f.endsWith('.md') && f !== '_section.md').map((f) => {
  const raw = fs.readFileSync(path.join(CONTENT, s, f), 'utf8');
  const [, front, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const base = path.join(CONTENT, s, f.slice(0, -3));
  const read = (ext) => (fs.existsSync(base + ext) ? fs.readFileSync(base + ext, 'utf8') : '');
  return { id: f.slice(0, -3), where: `${s}/${f}`, data: parseYamlSubset(front), body, html: read('.html'), css: read('.css'), js: read('.js'), demoCss: read('.demo.css') };
}));
const components = pages.filter((p) => ['component', 'pattern'].includes(p.data.type));
const each = (list, fn) => { const bad = list.flatMap((p) => { const m = fn(p); return m ? [`${p.where}: ${m}`] : []; }); assert.deepEqual(bad, []); };
const withoutCode = (md) => md.replace(/```[\s\S]*?```/g, '');

test('docs use the shared headings, in order', () => {
  const ORDER = ['Usage', 'Variants', 'The principles', 'Before and after', 'Accessibility', 'Sources'];
  each(pages, (p) => {
    const hs = [...withoutCode(p.body).matchAll(/^## (.+?)(?: \{#.*\})?$/gm)].map((m) => m[1]);
    const unknown = hs.filter((h) => !ORDER.includes(h));
    if (unknown.length) return `unknown heading "${unknown[0]}"`;
    if (hs.join() !== [...hs].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join()) return `headings out of order: ${hs.join(', ')}`;
    if (!hs.includes('Usage') || !hs.includes('Accessibility')) return 'needs Usage and Accessibility';
    if (p.data.type === 'component' && !hs.includes('Variants')) return 'a component needs Variants';
    return null;
  });
});

test('component specs carry the shared facts, in order', () => {
  const TAIL = ['JavaScript', 'Hook', 'Hooks', 'Keyboard', 'Reduced motion'];
  each(components, (p) => {
    const keys = Object.keys(p.data.specs || {});
    for (const k of ['JavaScript', 'Keyboard', 'Reduced motion']) if (!keys.includes(k)) return `specs need "${k}"`;
    if (!keys.some((k) => /^Base class/.test(k)) || keys[0] !== 'Element') return 'specs start with Element and name the base class';
    const tail = keys.filter((k) => TAIL.includes(k));
    if (keys.slice(-tail.length).join() !== tail.join() || tail.join() !== [...tail].sort((a, b) => TAIL.indexOf(a) - TAIL.indexOf(b)).join()) return `specs end with ${TAIL.join(', ')} in that order`;
    if (Boolean(p.js) !== (p.data.specs.JavaScript !== 'None')) return 'the JavaScript spec does not match the files';
    return null;
  });
});

test('colours come from tokens only', () => {
  const HARD = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;
  each(pages.filter((p) => !['palette', 'theme'].includes(p.data.type)), (p) => {
    const code = [p.html, p.css, p.js, p.demoCss, ...[...p.body.matchAll(/```html preview[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1])].join('\n')
      .replace(/(href|aria-controls|aria-labelledby|aria-describedby|data-[a-z-]+|id|for)="#?[^"]*"/g, '').replace(/url\(#[^)]*\)/g, '').replace(/&#\d+;/g, '').replace(/mask:[^;]*;/g, '');
    const m = code.match(HARD);
    return m ? `hard-coded colour "${m[0]}"` : null;
  });
});

test('class names use the ui- prefix, and component files hold no preview-only code', () => {
  each(components, (p) => {
    const css = (p.css + p.demoCss).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '{}');
    const stray = [...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]).find((c) => !c.startsWith('ui-'));
    if (stray) return `class .${stray} needs the ui- prefix`;
    if (/<style|<script/.test(p.html)) return 'put preview-only styles and scripts in <id>.demo.css / <id>.demo.js';
    if (/\.ui-demo-|\.ui-[a-z-]+-demo/.test(p.css)) return 'preview-only classes belong in <id>.demo.css';
    if (/\.ui-visually-hidden\s*\{/.test(p.css)) return '.ui-visually-hidden is defined once, in _tokens.css';
    return null;
  });
});

test('motion has an exit and a reduced-motion path', () => {
  each(components, (p) => {
    const moves = /animation\s*:|@keyframes|transition\s*:/.test(p.css);
    const fixed = /transition[^;]*\d(ms|s)\b/.test(p.css.replace(/var\(--ui-duration\)/g, '')) || /animation\s*:/.test(p.css);
    if (moves && fixed && !/prefers-reduced-motion/.test(p.css)) return 'has motion with fixed durations but no prefers-reduced-motion rule';
    return null;
  });
});

test('examples use placeholders only', () => {
  each(pages, (p) => {
    const text = [p.html, p.body].join('\n');
    const mail = text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi)?.find((m) => !/@example\.com$/.test(m) && !/^@/.test(m));
    return mail ? `use name@example.com, not ${mail}` : null;
  });
});

test('sources and related links', () => {
  each(pages, (p) => {
    const src = p.body.split(/^## Sources.*$/m)[1];
    if (src !== undefined && !/^- \[[^\]]+\]\(https:\/\/[^)]+\)$/m.test(src.trim().split('\n')[0])) return 'Sources is a list of [Publisher: title](https://…) links';
    if ((p.data.related || []).includes(p.id)) return 'a page should not relate to itself';
    return null;
  });
});

test('components say when to use them and when not to', () => {
  each(components, (p) => {
    for (const k of ['useWhen', 'avoidWhen']) {
      const v = p.data[k];
      if (typeof v !== 'string' || !v.trim()) return `needs ${k}: one sentence for llms.txt and the "When to use" panel`;
      if (v.length > 220) return `${k} is one short sentence (220 characters at most)`;
    }
    return null;
  });
});
