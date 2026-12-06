# Webdesign Knowledge

A common web component library. Every component is plain HTML, CSS and (when needed) a little JavaScript, built on one shared set of design tokens. The [knowledge-wiki engine](https://github.com/GreenCrate/knowledge) turns the library into a static site with live previews and copy-ready code for people, and JSON, Markdown and `llms.txt` for tools and AI.

```bash
npm install                                  # once, and after bumping the engine version
npm run dev                                  # build, then serve on http://localhost:4321
npm run build                                # content/ -> dist/
npm test
npm run new -- <section> <id> ["Title"]      # scaffold a new component
```

Needs Node 18 or newer. The only dependency is the engine, installed from a git tag of the private `GreenCrate/knowledge` repo (your git credentials are used).

## Engine and updates

The build, layout, base styles, theme switch and the `robots.txt` / `llms.txt` / JSON output come from the shared engine, so improvements to the template reach this site too. This repo keeps only:

- `content/`: components, palettes, themes and site text
- `knowledge.config.mjs`: labels and icons, and loads `scripts/components.mjs`, the plugin that adds live demos, code tabs, palettes, themes and `data/components/`
- `static/custom.css` and `static/custom.js`: the Ultraviolet site colours (light and dark) and component-page styles and behaviour; `static/demo.css` and `static/favicon.svg`
- `schema/resource.schema.json`: the component schema, used instead of the engine's

To take a new engine release, change the tag in `package.json` (`…knowledge.git#v0.3.0`), run `npm install`, then `npm run build && npm test`. The engine's README lists the config keys and plugin hooks. CI installs the engine with a `KNOWLEDGE_READ_TOKEN` repository secret (a token with read access to `GreenCrate/knowledge`).

## Categories

Each folder in `content/` is a category in the sidebar:

| Folder | Category | For example |
| --- | --- | --- |
| `layout` | Layout | stack, grid, container, divider |
| `navigation` | Navigation | navbar, tabs, breadcrumbs, menu, pagination |
| `actions` | Buttons & actions | button, icon button, button group |
| `forms` | Forms & inputs | text field, select, checkbox, radio, switch, slider |
| `data-display` | Data display | card, table, list, badge, avatar, stat |
| `feedback` | Feedback | alert, toast, progress, spinner, skeleton, empty state |
| `overlays` | Overlays | dialog, drawer, popover, tooltip, dropdown |
| `media` | Media | image, video, gallery, carousel, icon |
| `typography` | Typography | headings, prose, quote, code |
| `page-sections` | Page sections | hero, feature grid, pricing, call to action, footer (`type: pattern`) |
| `colour-palettes` | Colour palettes | named colour sets (`type: palette`) |
| `themes` | Themes | dark mode, high contrast, brand looks (`type: theme`) |

To add a category, create `content/<folder>/_section.md` with `title`, `description`, `icon` (see the engine's `engine/icons.mjs`, or add your own with `icons` in `knowledge.config.mjs`) and `order`.

## Adding a component

A component is a small group of files with the same name (the **id**: lowercase, kebab-case, unique across the library):

```
content/forms/
  text-field.md      docs + frontmatter (required)
  text-field.html    markup shown in the live preview and the HTML tab (required)
  text-field.css     styles (optional)
  text-field.js      behaviour (optional)
  text-field.svg     static preview image (optional; otherwise the card shows a live preview)
```

The quickest start is the scaffold, which writes the `.md`, `.html` and `.css` for you:

```bash
npm run new -- forms select "Select"
npm run dev
```

### 1. Frontmatter

```markdown
---
title: Text field
type: component                 # component | pattern (page sections) | anything else (docs only)
status: stable                  # stable | beta | draft | deprecated  (default beta)
summary: One sentence for cards, search and llms.txt.
tags: [input, form]
related: [button]               # ids shown under "Links to"
requires: [button]              # components whose CSS/JS this one needs (loaded in its demos)
specs:                          # ordered facts for the Specs panel
  Element: <label> + <input>
  Base class: ui-field
  JavaScript: None
  Keyboard: Native
layout: centered                # preview frame: centered | padded | fullscreen
previewHeight: 280              # preview height in px (people can drag to resize)
source: https://where-i-found-it.example   # for components adapted from elsewhere
credit: Original author or site
license: MIT
updated: 2026-12-06
---
```

Any other keys are kept and published in the component's JSON. The frontmatter parser supports a small YAML subset: `key: value`, quoted strings, numbers, booleans, inline lists `[a, b]`, block lists (`- item`) and one level of nested `key: value` maps.

### 2. Docs body

Use these headings so every component reads the same way:

````markdown
## Usage {#usage}
When to use it and how to put it on a page. Link others with [[button]].

## Variants {#variants}
```html preview "Error state"
<div class="ui-field">…</div>
```

## Accessibility {#accessibility}
Roles, labels, keyboard support (<kbd>Esc</kbd> closes …), contrast notes.
````

A fenced block marked `html preview "Title"` becomes a live example with a "Show code" toggle. It loads the component's CSS and JS (and those it `requires`) and grows to fit its content; add `height=300` for things that need room, like a dialog opening. A plain ` ```html ` block stays as code only.

### 3. Code conventions

- **Tokens, not values.** Use the custom properties in `content/_tokens.css` (`var(--ui-color-accent)`, `var(--ui-space-4)`, `var(--ui-radius)` …). Add a token there before hard-coding a new colour.
- **Class names** start with `ui-` and use BEM: `ui-card`, `ui-card__title`, `ui-card--flat`. Private custom properties inside a component start with `--_`.
- **JavaScript** is optional, framework-free, and hooks onto `data-ui-*` attributes (`data-ui-tabs`, `data-ui-dialog-open`). Wrap it in an IIFE, make it safe to load twice, and make the HTML correct before it runs (for example `hidden` on inactive tab panels).
- **Accessibility first.** Native elements over ARIA, visible labels, `:focus-visible` rings with `--ui-focus-ring`, and `prefers-reduced-motion` respected.
- Inline `style="…"` in the `.html` file is fine for demo-only layout (spacing between example items); the component itself lives in the `.css`.

### Adding a colour palette

A palette needs only `content/colour-palettes/<id>.md`. List the colours in order; quote hex values:

```markdown
---
title: Ocean dusk
type: palette
summary: Deep blues with a coral accent.
colors:
  Navy: "#1e3a5f"
  Teal: "#1f7a8c"
  Coral: "#e8684a"
---
```

The build draws the swatches, shows each colour's contrast with white or black text (AA / AAA), and generates the CSS tab as custom properties (`--color-navy` …). Add `<id>.css` or `<id>.html` yourself only to override those.

### Adding a theme

A theme is `content/themes/<id>.md` plus `<id>.css` that overrides the `--ui-*` tokens inside `[data-theme="<id>"]`:

```css
[data-theme="dark"] {
  --ui-color-bg: #121614;
  --ui-color-text: #e8ede9;
  --ui-color-accent: #5cc195;
}
```

Apply it with `<html data-theme="dark">`. Its preview renders `content/_theme-showcase.html` (tabs, card, field, alert, buttons) in the theme; give the theme its own `<id>.html` to show something else.

### Adding a resource found elsewhere

When a component comes from a site, a CodePen, a library or a screenshot:

1. Pick the category, then run `npm run new -- <section> <id>`.
2. Rewrite the markup and styles to the conventions above: `ui-` classes, tokens instead of the original colours and sizes, no framework or external dependencies.
3. Put the original URL in `source`, the author in `credit` and its `license`. Only adapt code whose license allows it; otherwise rebuild the idea from scratch.
4. Fill in Usage, Variants and Accessibility, set `status` (start with `draft` or `beta`), then `npm run build && npm test`.

The build fails on a missing `.html` for a component, an unknown `status` or `layout`, a link or `requires` to an unknown id, and duplicate ids.

## What the build publishes

| Path | Contents |
| --- | --- |
| `/<section>/<id>/` | Component page: live preview with mobile/tablet/full widths, HTML/CSS/JS tabs with copy buttons, docs, specs, links |
| `/<section>/<id>/demo.html` | Standalone live demo |
| `/id/<id>/` | Permanent link that survives moving the component to another category |
| `data/components/<id>.html\|css\|js` | Raw component files |
| `data/tokens.css` (and `assets/tokens.css`) | Shared design tokens |
| `data/index.json` | All categories and components: ids, status, summaries, URLs, files, links |
| `data/resources/<id>.json` | One component with specs, docs and its source code |
| `data/resources/<id>.md` | The original docs file |
| `data/schema.json` | JSON Schema for a component |
| `llms.txt`, `llms-full.txt` | Entry points for language models; the full file includes every component's code |
| `robots.txt` | Tells AI crawlers to read `data/` and `llms.txt` rather than the HTML |

Set `baseUrl` in `content/_site.md` to the public URL to get absolute URLs, canonical links and a `sitemap.xml`.

## Using a component in a project

1. Include `tokens.css` once.
2. Add the component's CSS (and the CSS of anything in its `requires`).
3. Paste its HTML.
4. Add its JS, if it has any, at the end of `<body>`.

## Branches and deploying

`main` is the default branch and `development` collects merged work; open pull requests against `development`. `.github/workflows/pages.yml` runs the tests on every pull request and publishes `dist/` to GitHub Pages on pushes to `main` (turn on Pages with "GitHub Actions" as the source in the repository settings). Any static host works: upload `dist/`.

## Styling the site itself

The site's base look comes from the engine. `static/custom.css` overrides its colour variables (light and dark) and styles the component pages (playground, code panels, status badges); the component demo frame is `static/demo.css`. Neither affects the components, which only read `content/_tokens.css`.
