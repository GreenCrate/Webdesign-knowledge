# Webdesign Knowledge

A common web component library. Every component is plain HTML, CSS and (when needed) a little JavaScript, built on one shared set of design tokens. The [knowledge-wiki engine](https://github.com/GreenCrate/knowledge) turns the library into a static site with live previews and copy-ready code for people, and JSON, Markdown and `llms.txt` for tools and AI.

```bash
npm install                                  # once, and after bumping the engine version
npm run dev                                  # build, then serve on http://localhost:4321
npm run build                                # content/ -> dist/
npm test
npm run new -- <section> <id> ["Title"]      # scaffold a new component
```

Needs Node 18 or newer. The only dependency is the engine, installed from a git tag of the public `GreenCrate/knowledge` repo.

## Engine and updates

The build, layout, base styles, theme switch and the `robots.txt` / `llms.txt` / JSON output come from the shared engine, so improvements to the template reach this site too. This repo keeps only:

- `content/`: components, palettes, themes and site text
- `knowledge.config.mjs`: labels and icons, and loads `scripts/components.mjs`, the plugin that adds live demos, code tabs, palettes, themes and `data/components/`
- `static/custom.css` and `static/custom.js`: the Ultraviolet site colours (light and dark) and component-page styles and behaviour
- `static/demo.css` and `static/demo.js`: the demo kit every preview loads (see "Demo kit"); `static/favicon.svg`
- `tests/conventions.test.mjs`: checks the conventions below on every page, so `npm test` fails when one drifts
- `schema/resource.schema.json`: the component schema, used instead of the engine's

To take a new engine release, change the tag in `package.json` (`…knowledge.git#v0.3.0`), run `npm install`, then `npm run build && npm test`. The engine's README lists the config keys and plugin hooks.

## Categories

Each folder in `content/` is a category in the sidebar:

| Folder | Category | Holds today |
| --- | --- | --- |
| `layout` | Layout | spacing (with stack and cluster), cards (principles pages) |
| `navigation` | Navigation | side navigation (with the glass rail), mobile navigation |
| `motion` | Scroll & motion | scroll effects, transitions, pagination |
| `actions` | Buttons & actions | button, button effects, button to panel, gooey menu |
| `forms` | Forms & inputs | text field, input fields (built on the text field) |
| `data-display` | Data display | empty, hidden |
| `feedback` | Feedback | alert, skeleton, spinner |
| `overlays` | Overlays | command palette, fold down menu, kebab popover |
| `media` | Media | empty, hidden |
| `typography` | Typography | empty, hidden |
| `page-sections` | Page sections | empty, hidden (`type: pattern`) |
| `colour-palettes` | Colour palettes | named colour sets (`type: palette`) |
| `themes` | Themes | dark (a mode), high contrast, liquid glass (`type: theme`) |

A category with no entries is left out of the sidebar, home page and data files.

To add a category, create `content/<folder>/_section.md` with `title`, `description`, `icon` (see the engine's `engine/icons.mjs`, or add your own with `icons` in `knowledge.config.mjs`) and `order`.

## Adding a component

A component is a small group of files with the same name (the **id**: lowercase, kebab-case, unique across the library):

```
content/forms/
  text-field.md      docs + frontmatter (required)
  text-field.html    markup shown in the live preview and the HTML tab (required)
  text-field.css     styles (optional)
  text-field.js      behaviour (optional)
  text-field.demo.css   styles only the previews need (optional; not part of the component)
  text-field.demo.js    behaviour only the previews need (optional)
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
useWhen: "One sentence: the situation it is the right choice for."
avoidWhen: "One sentence: when not to use it (and what to use instead)."
tags: [input, form]
related: [button]               # ids shown under "Links to"
requires: [button]              # components whose CSS/JS this one needs (loaded in its demos)
specs:                          # ordered facts for the Specs panel
  Element: <label> + <input>
  Base class: ui-field
  JavaScript: None
  Keyboard: Native
  Reduced motion: No motion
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

Use these headings, in this order, so every component reads the same way:

| Heading | Holds |
| --- | --- |
| `Usage` | When to use it and how to put it on a page |
| `Variants` | A table of the variants or modifiers, live examples beyond the main preview, or both. Every component has one |
| `The principles` | Principles pages only (Spacing, Cards): one table with number, Principle, Rule and Why it works |
| `Before and after` | Principles pages only: the `ui-principles` tab view |
| `Accessibility` | Roles, labels, keyboard support, contrast and motion notes |
| `Sources` | Last, when the page relies on guidelines: a list of links written as `Publisher: Title` |

In `specs`, start with `Element` and `Base class` (or `Base classes`), then the component's own facts, then `JavaScript` (`None` or `file.js (what it does)`), `Hook` (or `Hooks`), `Keyboard` and `Reduced motion`. Palettes and themes get `Colours`, `Gradient` and `Applies with` from the build, so their frontmatter lists only what is particular to them (`Mood`, `Use for`, `Changes` …).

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

- **Tokens, not values.** Use the custom properties in `content/_tokens.css` (`var(--ui-color-accent)`, `var(--ui-space-4)`, `var(--ui-radius)` …), demos included. Decorative colour comes from the palette (`--ui-color-accent`, `-electric`, `-orchid`), status colours only mean status, text on a solid status colour uses `--ui-color-on-status`, text over imagery `--ui-color-on-media`, and shadows and scrims mix `--ui-color-shadow`. Add a token there before hard-coding a new colour.
- **Class names** start with `ui-` and use BEM: `ui-card`, `ui-card__title`, `ui-card--flat`. Private custom properties inside a component start with `--_`. Hide text visually with `ui-visually-hidden`, which lives in the tokens file so no component redefines it.
- **JavaScript** is optional, framework-free, and hooks onto `data-ui-*` attributes (`data-ui-cmdk-open`, `data-ui-sidenav`). Wrap it in an IIFE, make it safe to load twice, and make the HTML correct before it runs (for example `hidden` on a closed panel).
- **Accessibility first.** Native elements over ARIA, visible labels, `:focus-visible` rings with `--ui-focus-ring`, targets of at least 24 px (44 px for primary actions), and `prefers-reduced-motion` respected in every file that animates.
- **Component files hold only the component.** Mock content, backdrops and layout that exist for the preview go in `<id>.demo.css` / `<id>.demo.js` or use the demo kit. They are loaded by the demos but left out of the code tabs and data files. Inline `style="…"` is for setting a documented custom property (`--i`, `--ui-demo-h` …), not for colours or layout.

### Demo kit

`static/demo.css` and `static/demo.js` are loaded by every demo and live example, so previews look the same on every page:

| Class | Use |
| --- | --- |
| `ui-demo-gallery` | Grid of equal-height examples. `--ui-demo-min` and `--ui-demo-max` set the column width |
| `ui-demo-group` | A titled group inside a gallery |
| `ui-demo-item` (+ `--wide`) | One example: a `<figure>` with `<figcaption><span>01</span>Name<small>hint</small></figcaption>` |
| `ui-demo-tile` | Sunken stage for one small example. `--ui-demo-h` sets its height |
| `ui-demo-screen` + `--phone`, `--window` or `--device` | The frame for app-like examples: always a phone, a desktop window of `--ui-demo-h` height, or a device that follows the preview width picked above the preview (desktop window in Full, tablet in Tablet, phone in Mobile). Pages that show several variants of a screen (navigation, scroll and motion) put each one in such a frame inside a gallery, with a numbered caption and no switcher |
| `ui-demo-room` | Space for something that opens (menus, popovers). `--ui-demo-w`, `--ui-demo-h`, `--ui-demo-x`, `--ui-demo-y` |
| `ui-demo-box` | Dashed placeholder block |
| `ui-demo-compare` | Before and after, side by side, with `__side`, `__tag --before / --after` and `__note` |
| `ui-principles` | Tab view for principles pages (All plus one tab per principle) |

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

The build draws the swatches, shows each colour's contrast with white or black text (AA / AAA), fills in the `Colours`, `Gradient` and `Applies with` specs, and generates the CSS tab: plain custom properties (`--color-navy` …) and the palette layer for the components (`--ui-palette-*` inside `[data-palette="<id>"]`, with light and dark values). Name colours for jobs with `roles` (accent, electric, orchid, glow, bg, text, muted) when the build's own pick is not the one you want. Add `<id>.css` or `<id>.html` yourself only to override those.

### Adding a theme

Three layers combine and never fight: a **palette** sets the colours (`data-palette`), a **theme** sets the style (`data-theme`) and the **mode** is light or dark (`data-mode="dark"`).

A theme is `content/themes/<id>.md` plus `<id>.css` that restyles the `--ui-*` tokens inside `[data-theme="<id>"]`. Build its colours from the palette tokens so it works with every palette:

```css
[data-theme="soft"] {
  --ui-radius: 16px;
  --ui-color-surface: color-mix(in srgb, var(--ui-palette-accent) 4%, var(--ui-palette-surface));
}
```

Apply it with `<html data-theme="soft">`. Its preview renders `content/_theme-showcase.html` (card, text field, alert, buttons) in the theme; give the theme its own `<id>.html` to show something else.

### Adding a resource found elsewhere

When a component comes from a site, a CodePen, a library or a screenshot:

1. Pick the category, then run `npm run new -- <section> <id>`.
2. Rewrite the markup and styles to the conventions above: `ui-` classes, tokens instead of the original colours and sizes, no framework or external dependencies.
3. Put the original URL in `source`, the author in `credit` and its `license`. Only adapt code whose license allows it; otherwise rebuild the idea from scratch.
4. Fill in Usage, Variants, Accessibility and Sources, set `status` (start with `draft` or `beta`), then `npm run build && npm test`.

The build fails on a missing `.html` for a component, an unknown `status` or `layout`, a link or `requires` to an unknown id, and duplicate ids.

## What the build publishes

| Path | Contents |
| --- | --- |
| `/<section>/<id>/` | Component page: live preview with mobile/tablet/full widths, HTML/CSS/JS tabs with copy buttons, docs, specs, links |
| `/<section>/<id>/demo.html` | Standalone live demo |
| `/id/<id>/` | Permanent link that survives moving the component to another category |
| `data/components/<id>.html\|css\|js` | Raw component files. The HTML has the preview frames (`ui-demo-*`) removed; with several variants, each sits under a comment with its name |
| `data/components/<id>.sample.css\|js` | The examples' sample content styles and behaviour (`<id>.demo.css` / `.demo.js`), when there are any |
| `data/bundles/<id>.css\|js\|html` | One-file bundles: tokens, required components and the component in load order, plus a standalone page with everything inlined |
| `data/tokens.css` (and `assets/tokens.css`) | Shared design tokens |
| `data/tokens.json` | The same tokens as data: group, value, dark value, what a colour token points to, notes |
| `assets/looks/<id>.css` | One palette or theme re-scoped for the site itself; a page loads only the one that is switched on |
| `data/index.json` | All categories and components: ids, status, summaries, URLs, files, links |
| `data/resources/<id>.json` | One component with specs, docs, its source code, `variants` (one snippet per numbered example), `install` (files in load order), `bundle` and `license` |
| `data/resources/<id>.md` | The original docs file |
| `data/schema.json` | JSON Schema for a component |
| `llms.txt`, `llms-full.txt` | Entry points for language models. The full file has every page's docs and specs with short snippets inline; long demo markup and the CSS/JS are linked, so it stays around 100 KB |
| `robots.txt` | Tells AI crawlers to read `data/` and `llms.txt` rather than the HTML |

Set `baseUrl` in `content/_site.md` to the public URL to get absolute URLs, canonical links and a `sitemap.xml`.

## Using a component in a project

1. Include `tokens.css` once.
2. Add the component's CSS (and the CSS of anything in its `requires`). `install.css` in its JSON lists them in order.
3. Paste its HTML, or one snippet from `variants`.
4. Add its JS, if it has any, at the end of `<body>`.

Or take `data/bundles/<id>.css` and `.js`, which hold all of that in one file each, and `data/bundles/<id>.html` to see it working on its own.

## For tools and AI

`llms.txt`, the JSON and the bundles are built so a coding agent can copy a component without reading the site. `scripts/llm-data.mjs` does the work, and a few authoring habits keep its output clean:

- **Each numbered example is a variant.** Every `<figure class="ui-demo-item">` in `<id>.html` becomes one entry in `variants`, named from its caption (`<span>01</span>Name<small>hint</small>`) and grouped under the `ui-demo-group` heading before it.
- **Frames go around the component, never inside it.** The build unwraps elements whose only classes are `ui-demo-*` and removes `ui-demo-*` classes and `--ui-demo-*` properties elsewhere; the build fails if a demo-kit class is left in the published HTML.
- **Screen-sized components** (an app shell, a phone screen, a scroll area) sit in `ui-demo-screen--phone`, `--window` or `--device`. Their variants get `fillsContainer: true`, which tells tools to give the wrapper a size.
- **Sample content** (product rows, mock cards) can keep its own `ui-<id>-demo…` classes in `<id>.demo.css`. It is published as `<id>.sample.css` and included in the bundles, labelled as not part of the component.
- **`useWhen` and `avoidWhen`** in a component's frontmatter (one sentence each, required by the tests) become the "Choosing a component" list in `llms.txt`, fields in the JSON and the "When to use" panel on the page. Name the better choice in `avoidWhen` where there is one.
- **Tokens and rules.** `data/tokens.json` is generated from `content/_tokens.css` (the comment above a group names it, a comment beside a token becomes its note) and `content/themes/dark.css`. The "Rules for building new UI" in `llms.txt` are `RULES` in `scripts/llm-data.mjs`; keep them in step with "Code conventions" above.
- `llms-full.txt` keeps a live example's markup inline up to 1,200 characters and links longer ones. It uses the engine's `llmsFullBody` hook; an engine without it falls back to the raw Markdown.

## Licence

The code is MIT-licensed (see `LICENSE`), and every component's JSON says so in `license`. A component adapted from somewhere else gives the original in `source` and `credit`, and a different `license` in its frontmatter if the original's licence applies.

## Branches and deploying

`main` is the default branch and `development` collects merged work; open pull requests against `development`. `.github/workflows/pages.yml` runs the tests on every pull request and publishes `dist/` to GitHub Pages on pushes to `main` (turn on Pages with "GitHub Actions" as the source in the repository settings). Any static host works: upload `dist/`.

## Performance

- **Card previews** are live demos in iframes. They start without a `src` and `static/custom.js` loads each one when its card comes within 300 px of the viewport.
- **Demos pause off screen.** `static/demo.js` sets `data-ui-offscreen` on a demo's `<html>` while it is out of view and `static/demo.css` pauses its CSS animations. A component whose script runs a timer or `requestAnimationFrame` loop should stop it while that attribute is set.
- **Palettes and themes for the site** are one file each under `assets/looks/`. The inline head script loads only the saved ones before first paint (engine hook `headLinks`; without it they load when `custom.js` runs), and a preview frame gets only the dark values, palette and theme it needs.

## Styling the site itself

The site's base look comes from the engine. `static/custom.css` overrides its colour variables (light and dark) and styles the component pages (playground, code panels, status badges); the demo frame and demo kit are `static/demo.css` and `static/demo.js`. None of them affects the components, which only read `content/_tokens.css`.
