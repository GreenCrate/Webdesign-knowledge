---
title: Snow cap
type: component
status: beta
summary: A button that gathers a cap of snow along its top edge while it is hovered or focused.
useWhen: "One seasonal call to action during a winter campaign."
avoidWhen: "Every button on the page, or products where decoration would feel out of place."
tags: [snow, button, hover, seasonal, holiday, winter]
related: [festive-lights, snow-mode, button-effects]
requires: [button]
specs:
  Element: <button class="ui-button ui-snowcap">
  Base class: ui-snowcap
  Parts: __cap, __flakes
  State: :hover and :focus-visible
  JavaScript: None
  Keyboard: Enter and Space (native); focus shows the snow
  Reduced motion: The cap appears without growing; flakes stay still
previewHeight: 320
credit: Idea from a "4 Festive UI Interactions" post; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Add `ui-snowcap` to a `.ui-button` and put the two decorative spans inside. On hover or keyboard focus, flakes fall behind the button and the cap grows upwards from its top edge over about a second, like snow settling. When the pointer leaves, the cap melts faster than it came.

Use it for one seasonal call to action, not for every button.

## Variants {#variants}

| Variant | How | Use it for |
| --- | --- | --- |
| Hover cap | As shown | A seasonal call to action |
| Always capped | Set the cap's `transform: none` without hover | A holiday banner where the button should look wintry at rest |
| No flakes | Leave out `.ui-snowcap__flakes` | Small buttons and busy backgrounds |

## Accessibility {#accessibility}

- It stays a normal button: the snow is two `aria-hidden` spans and ignores the pointer.
- Keyboard focus shows the same effect as hover, so it is not pointer-only.
- With `prefers-reduced-motion`, the cap appears without growing and the flakes do not fall.

## Sources {#sources}

- [MDN: :focus-visible](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible)
- [WCAG 2.2: Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
