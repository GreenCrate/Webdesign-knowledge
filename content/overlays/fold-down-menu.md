---
title: Fold down menu
type: component
status: beta
summary: A disclosure list whose rows unfold one by one like folded paper, each pushing the next one down.
useWhen: "A short list of categories or filters that people open now and then."
avoidWhen: "Primary navigation, long lists, or content people need to see at all times."
tags: [menu, disclosure, dropdown, accordion, animation, 3d]
related: [kebab-popover, side-navigation]
specs:
  Element: <button aria-expanded> + list
  Base class: ui-fold
  JavaScript: fold-down-menu.js (toggle)
  Hook: data-ui-fold
  Keyboard: Enter or Space toggles
  Reduced motion: Rows open without fold or delay
previewHeight: 320
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it for a short category list or filter group that people open now and then. The header is a disclosure button; each row has `--i` (0, 1, 2 …) for its place, which sets the delay so the rows fold open from the top one after another and close in reverse. Rows can hold links, buttons or checkboxes.

Rows grow from zero height while rotating in from `-90deg` around their top edge, so the content below moves down with them.

## Variants {#variants}

```html preview height=330 "Filter group with checkboxes"
<div class="ui-fold" data-ui-fold style="width:min(300px, 100%)">
  <button class="ui-fold__header" type="button" aria-expanded="true" aria-controls="fd-filter">
    Filter by status
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
  </button>
  <ul class="ui-fold__list" id="fd-filter">
    <li class="ui-fold__row" style="--i:0"><label><input type="checkbox" checked>Stable<span class="ui-fold__count">14</span></label></li>
    <li class="ui-fold__row" style="--i:1"><label><input type="checkbox" checked>Beta<span class="ui-fold__count">17</span></label></li>
    <li class="ui-fold__row" style="--i:2"><label><input type="checkbox">Draft<span class="ui-fold__count">1</span></label></li>
    <li class="ui-fold__row" style="--i:3"><label><input type="checkbox">Deprecated<span class="ui-fold__count">0</span></label></li>
  </ul>
</div>
```

## Accessibility {#accessibility}

- The header is a `<button>` with `aria-expanded` and `aria-controls`, following the disclosure pattern.
- Closed rows are hidden from assistive technology and the tab order (`inert`).
- Colour squares are decorative; the row text carries the meaning.
- With `prefers-reduced-motion` rows open without the 3D fold or delay.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
