#!/usr/bin/env node
// Scaffold a component:  npm run new -- <section> <id> ["Title"]
// Creates content/<section>/<id>.md, .html and .css (add a .js yourself if it needs behaviour).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [section, id, titleArg] = process.argv.slice(2);
const sections = fs.readdirSync(path.join(ROOT, 'content'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_')).map((d) => d.name);
if (!section || !id) {
  console.error(`Usage: npm run new -- <section> <id> ["Title"]\nSections: ${sections.join(', ')}`);
  process.exit(1);
}
if (!sections.includes(section)) { console.error(`Unknown section "${section}". Sections: ${sections.join(', ')}`); process.exit(1); }
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { console.error('The id must be lowercase-kebab-case, e.g. "date-picker".'); process.exit(1); }
const dir = path.join(ROOT, 'content', section);
if (fs.existsSync(path.join(dir, `${id}.md`))) { console.error(`content/${section}/${id}.md already exists.`); process.exit(1); }

const title = titleArg || id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
const cls = `ui-${id}`;
const today = new Date().toISOString().slice(0, 10);
const type = section === 'page-sections' ? 'pattern' : 'component';
const files = {
  md: `---
title: ${title}
type: ${type}
status: draft
summary: One sentence on what ${title.toLowerCase()} is for.
useWhen: "One sentence: the situation it is the right choice for."
avoidWhen: "One sentence: when not to use it, and what to use instead."
tags: []
related: []
specs:
  Element: <div>
  Base class: ${cls}
  JavaScript: None
  Keyboard: Native
  Reduced motion: No motion
# source: https://where-you-found-it.example
# credit: Original author or site
# license: MIT
updated: ${today}
---
## Usage {#usage}

When to use it, and how to put it on a page.

## Variants {#variants}

| Variant | Class | Use for |
| --- | --- | --- |
| Default | \`${cls}\` | The usual case |
| Variant | \`${cls}--variant\` | When it differs |

\`\`\`html preview "Variant name"
<div class="${cls} ${cls}--variant">Variant</div>
\`\`\`

## Accessibility {#accessibility}

- Roles, labels and keyboard support.

## Sources {#sources}

- [Publisher: Title](https://example.com/)
`,
  html: `<div class="${cls}">${title}</div>\n`,
  css: `.${cls} {\n  padding: var(--ui-space-4);\n  border-radius: var(--ui-radius);\n  background: var(--ui-color-surface);\n  color: var(--ui-color-text);\n  font-family: var(--ui-font);\n}\n`,
};
for (const [ext, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, `${id}.${ext}`), body);
console.log(`Created content/${section}/${id}.md, .html and .css. Run "npm run dev" to see it.`);
