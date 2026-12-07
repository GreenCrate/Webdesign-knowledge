---
title: Festive lights
type: component
status: beta
summary: A button with a string of lights that switch on and twinkle when it is hovered or focused.
useWhen: "One seasonal call to action that should feel festive on hover or focus."
avoidWhen: "Everyday buttons, several buttons at once, or outside a seasonal campaign."
tags: [lights, button, hover, glow, seasonal, holiday]
related: [snow-cap, snow-mode, button-effects]
requires: [button]
specs:
  Element: <button class="ui-button ui-lights">
  Base class: ui-lights
  Parts: __wire (bulbs are <i> with --x, --y, --c, --i), __arrow
  State: :hover and :focus-visible
  JavaScript: None
  Keyboard: Enter and Space (native); focus lights the bulbs
  Reduced motion: The bulbs light up and stay steady
previewHeight: 320
credit: Idea from a "4 Festive UI Interactions" post; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Add `ui-lights` to a `.ui-button` and put a `.ui-lights__wire` inside with one `<i>` per bulb. Each bulb sets its place along the wire (`--x` as a percentage, `--y` as the sag in pixels), its colour (`--c`, from the palette) and its index (`--i`, which staggers the twinkle). The bulbs are dim at rest; on hover or focus they light up one after another, glow and twinkle.

Seven bulbs suit a medium button. Space them evenly and let the middle ones hang lowest.

## Variants {#variants}

| Variant | How | Use it for |
| --- | --- | --- |
| Hover lights | As shown | A seasonal call to action |
| Always on | Apply the lit styles without hover, no twinkle | Holiday headers and banners |
| Single colour | Give every bulb the same `--c` | A calmer, brand-coloured string |

## Accessibility {#accessibility}

- It stays a normal button. The wire and bulbs are `aria-hidden`.
- Keyboard focus lights the bulbs too.
- The twinkle only dims the bulbs a little and never flashes (WCAG 2.3.1). With `prefers-reduced-motion`, the bulbs light up and stay steady.

## Sources {#sources}

- [WCAG 2.2: Understanding Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)
- [MDN: box-shadow](https://developer.mozilla.org/en-US/docs/Web/CSS/box-shadow)
