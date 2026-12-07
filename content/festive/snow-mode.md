---
title: Snow mode
type: component
status: beta
summary: A switch that lets snow fall across its card, for an opt-in seasonal look.
useWhen: "An opt-in seasonal look that people can switch on for a card or the whole page."
avoidWhen: "Snow that is on by default or cannot be switched off, and pages where people read or work for long."
tags: [snow, toggle, switch, seasonal, holiday, winter]
related: [snow-cap, festive-lights, gift-card]
specs:
  Element: <input type="checkbox" role="switch"> in a <label class="ui-snow__switch">
  Base class: ui-snow
  Parts: __flakes, __switch, __label, __state, __input, __track
  State: :checked on the input (read with :has)
  JavaScript: None
  Keyboard: Space toggles (native checkbox)
  Reduced motion: The snow appears and stays still
previewHeight: 320
credit: Idea from a "4 Festive UI Interactions" post; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Put the switch inside a `.ui-snow` box. When the checkbox is checked, `.ui-snow:has(.ui-snow__input:checked)` fades in the snow: two layers of dots, as CSS backgrounds, falling at slightly different speeds. It needs no script and no images. To snow over a whole page, put `.ui-snow__flakes` in a fixed layer and drive it from the same switch.

Make snow opt-in and remember the choice (in `localStorage`, for example). It is a delight for some people and a distraction for others.

## Variants {#variants}

| Variant | How | Use it for |
| --- | --- | --- |
| Card snow | Flakes inside the `.ui-snow` box | A seasonal settings card or banner |
| Page snow | `.ui-snow__flakes` in a `position: fixed` layer with `pointer-events: none` | A site-wide holiday mode |
| Lighter fall | Fewer background layers or a lower opacity | Behind text, where snow must stay quiet |

## Accessibility {#accessibility}

- The control is a real checkbox with `role="switch"`, so screen readers say "Snowfall, switch, on". The visible Enabled or Disabled text is `aria-hidden`, because the switch already says its state.
- The snow layer is `aria-hidden` and ignores the pointer.
- With `prefers-reduced-motion`, the snow appears but does not fall.
- Keep text over the snow readable: the switch sits on a solid surface.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
- [MDN: :has() pseudo-class](https://developer.mozilla.org/en-US/docs/Web/CSS/:has)
