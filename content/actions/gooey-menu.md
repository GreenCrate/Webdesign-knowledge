---
title: Gooey menu
type: component
status: beta
summary: A round action button whose options split off like liquid drops and snap back when it closes.
useWhen: "A floating speed dial of three to five quick icon actions in a playful product."
avoidWhen: "Actions that need text labels, more than five actions, or sober business interfaces."
tags: [menu, fab, speed-dial, animation, gooey, actions]
related: [button-to-panel, button, neon-nighttime]
specs:
  Element: <button aria-expanded> + group of buttons
  Base class: ui-gooey
  Direction: right (default), --up
  Effect: SVG goo filter on a background layer; icons stay sharp
  JavaScript: gooey-menu.js (toggle and focus)
  Hook: data-ui-gooey
  Keyboard: Enter or Space opens; arrow keys move between options; Escape closes
  Reduced motion: Options appear without stretch or overshoot
previewHeight: 200
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

A speed dial for 3 to 5 quick actions: camera, upload, favourite, schedule. Each option is a real `<button>` with an `aria-label`; set `--i` (1, 2, 3 …) on it for its place in the row. The liquid look comes from an SVG filter (`#ui-goo`, included in the markup once per page) applied to a separate layer of blobs, so icons and focus rings stay crisp. A second menu on the same page can point at its own filter with `--ui-gooey-filter: url(#my-goo)`.

Add `ui-gooey--up` to open upwards, as a floating action button in a corner. Choosing an option fires `ui-gooey:select` on the menu with the button in `event.detail.item`, then closes it.

## Variants {#variants}

```html preview height=320 "Opens upwards"
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ui-goo-up"><feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg>
<div class="ui-demo-room" style="--ui-demo-w:56px;--ui-demo-h:270px;--ui-demo-y:end">
<div class="ui-gooey ui-gooey--up" data-ui-gooey style="--ui-gooey-filter:url(#ui-goo-up)">
  <div class="ui-gooey__blobs" aria-hidden="true"><span></span><span style="--i:1"></span><span style="--i:2"></span><span style="--i:3"></span></div>
  <button class="ui-gooey__main" type="button" aria-expanded="false" aria-label="Quick actions"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
  <div class="ui-gooey__items">
    <button class="ui-gooey__item" type="button" style="--i:1" aria-label="Take photo"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="2"/><circle cx="12" cy="13" r="3"/></svg></button>
    <button class="ui-gooey__item" type="button" style="--i:2" aria-label="Upload image"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4.5 17 4.5-4.5 3.5 3.5 2.5-2.5 4.5 4"/></svg></button>
    <button class="ui-gooey__item" type="button" style="--i:3" aria-label="Add to favourites"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 4 2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9 12 4Z"/></svg></button>
  </div>
</div>
</div>
```

## Accessibility {#accessibility}

- The main button has `aria-expanded` and a label ("Quick actions"); its plus turns into a close cross.
- Closed options are `inert`, so they are skipped by <kbd>Tab</kbd> and screen readers; opening moves focus to the first option, and <kbd>Escape</kbd> closes and returns focus. A click outside closes it too.
- Every option needs an `aria-label` because it shows only an icon.
- The arrow keys move between the options, wrapping at the ends.
- With `prefers-reduced-motion` the options appear without the stretch and overshoot.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
- [MDN: feGaussianBlur](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feGaussianBlur)
