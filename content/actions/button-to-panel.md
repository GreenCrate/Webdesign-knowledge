---
title: Button to panel
type: component
status: beta
summary: A "+ New" button that grows into a small panel of options, which fade in once it has opened.
tags: [button, morph, menu, create, animation, popover]
related: [gooey-menu, kebab-popover, button]
specs:
  Element: <button aria-expanded> that morphs into a panel
  Base class: ui-morph
  Open size: --ui-morph-w, --ui-morph-h
  JavaScript: Required (button-to-panel.js)
  Hook: data-ui-morph
  Keyboard: Escape closes; ↑ ↓ move between options
previewHeight: 320
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it where a single "create" button leads to a few choices (Note, Photo, Event). One element changes shape: the button stretches to the panel's size and corner radius, then the title and options fade in with a short stagger. Set the open size with `--ui-morph-w` and `--ui-morph-h` to fit your options.

The panel anchors to its top-left corner; place it where it has room to grow down and right.

## Accessibility {#accessibility}

- The trigger is a real button with `aria-expanded` and `aria-controls`; the panel is a labelled group.
- Opening moves focus to the first option; <kbd>Escape</kbd>, the close button or a click outside closes it and returns focus to the trigger.
- Options are inert until the panel has opened, so the keyboard never lands on invisible controls.
- With `prefers-reduced-motion` the panel appears without the stretch.
