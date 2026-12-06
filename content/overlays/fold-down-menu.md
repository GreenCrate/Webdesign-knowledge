---
title: Fold down menu
type: component
status: beta
summary: A disclosure list whose rows unfold one by one like folded paper, each pushing the next one down.
tags: [menu, disclosure, dropdown, accordion, animation, 3d]
related: [kebab-popover, side-navigation]
specs:
  Element: <button aria-expanded> + list
  Base class: ui-fold
  JavaScript: Required (fold-down-menu.js, toggle only)
  Hook: data-ui-fold
  Keyboard: Enter or Space toggles
previewHeight: 360
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it for a short category list or filter group that people open now and then. The header is a disclosure button; each row has `--i` (0, 1, 2 …) for its place, which sets the delay so the rows fold open from the top one after another and close in reverse. Rows can hold links, buttons or checkboxes.

Rows grow from zero height while rotating in from `-90deg` around their top edge, so the content below moves down with them.

## Accessibility {#accessibility}

- The header is a `<button>` with `aria-expanded` and `aria-controls`, following the disclosure pattern.
- Closed rows are hidden from assistive technology and the tab order (`inert`).
- Colour squares are decorative; the row text carries the meaning.
- With `prefers-reduced-motion` rows open without the 3D fold or delay.
