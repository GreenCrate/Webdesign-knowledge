---
title: Button to panel
type: component
status: beta
summary: A "+ New" button that grows into a small panel of options, which fade in once it has opened.
useWhen: "A single create button that leads to two to five choices, with room below and to the right."
avoidWhen: "More than about five options or anything with form fields (use a modal), or a tight corner with no room to grow."
tags: [button, morph, menu, create, animation, popover]
related: [gooey-menu, kebab-popover, button]
specs:
  Element: <button aria-expanded> that morphs into a panel
  Base class: ui-morph
  Open size: --ui-morph-w, --ui-morph-h
  JavaScript: button-to-panel.js (open, close and focus)
  Hook: data-ui-morph
  Keyboard: Escape closes; ↑ ↓ move between options
  Reduced motion: Opens and closes without the stretch
previewHeight: 300
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it where a single "create" button leads to a few choices (Note, Photo, Event). One element changes shape: the button stretches to the panel's size and corner radius, then the title and options fade in with a short stagger. Closing runs it backwards: the options fade, the panel shrinks back into the pill and the label returns. Set the open size with `--ui-morph-w` and `--ui-morph-h` to fit your options.

The panel anchors to its top-left corner; place it where it has room to grow down and right.

## Variants {#variants}

```html preview height=290 "Bigger panel with four options"
<div class="ui-demo-room" style="--ui-demo-w:280px;--ui-demo-h:240px;--ui-demo-x:start">
<div class="ui-morph" data-ui-morph style="--ui-morph-w:280px;--ui-morph-h:240px">
  <button class="ui-morph__trigger" type="button" aria-expanded="false" aria-controls="mp-share">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5"/></svg>Share
  </button>
  <div class="ui-morph__panel" id="mp-share" role="group" aria-labelledby="mp-share-title">
    <div class="ui-morph__head">
      <strong id="mp-share-title">Share to</strong>
      <button class="ui-morph__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>
    </div>
    <button class="ui-morph__option" type="button" style="--i:1"><svg viewBox="0 0 24 24" aria-hidden="true" style="color:var(--ui-color-accent)"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>Copy link</button>
    <button class="ui-morph__option" type="button" style="--i:2"><svg viewBox="0 0 24 24" aria-hidden="true" style="color:var(--ui-color-electric)"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>Email</button>
    <button class="ui-morph__option" type="button" style="--i:3"><svg viewBox="0 0 24 24" aria-hidden="true" style="color:var(--ui-color-orchid)"><path d="M4 5h16v11H8l-4 4V5Z"/></svg>Message</button>
    <button class="ui-morph__option" type="button" style="--i:4"><svg viewBox="0 0 24 24" aria-hidden="true" style="color:var(--ui-color-accent)"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h3"/></svg>Export PDF</button>
  </div>
</div>
</div>
```

## Accessibility {#accessibility}

- The trigger is a real button with `aria-expanded` and `aria-controls`; the panel is a labelled group.
- Opening moves focus to the first option; <kbd>Escape</kbd>, the close button, a click on the panel header or a click outside closes it and returns focus to the trigger.
- Options are inert until the panel has opened, so the keyboard never lands on invisible controls.
- With `prefers-reduced-motion` the panel opens and closes without the stretch.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
