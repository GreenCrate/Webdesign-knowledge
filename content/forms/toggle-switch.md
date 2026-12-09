---
title: Toggle switch
type: component
status: beta
summary: An on/off switch built on a native checkbox, with six ways for the knob to move: none, linear, ease out, ease in-out, spring and bounce.
useWhen: "A setting that takes effect the moment it is flipped, such as notifications, dark mode or Wi-Fi."
avoidWhen: "Choices that only apply after a Save or Submit button (use a checkbox), or more than two options (use radio buttons or a segmented control)."
tags: [switch, toggle, checkbox, animation, easing, spring, bounce, micro-interaction]
related: [text-field, input-fields, snow-mode, button-effects]
specs:
  Element: <label class="ui-switch"> around <input type="checkbox" role="switch"> and a track
  Base class: ui-switch
  Variants: --none, --linear, --ease-out, --ease-in-out, --spring, --bounce
  Parts: __input, __track (the knob is its ::after)
  State: :checked on the input
  Custom properties: --ui-switch-duration, --ui-switch-ease
  JavaScript: None
  Keyboard: Space toggles (native checkbox)
  Reduced motion: Every variant switches instantly
layout: padded
previewHeight: 420
updated: 2026-12-09
---
## Usage {#usage}

Wrap a real checkbox with `role="switch"` and a `ui-switch__track` span in a `<label class="ui-switch">`, then add one animation modifier. The knob is drawn by the track, so there is nothing else to add. The track turns the accent colour when on, so it follows every palette, theme and mode.

```html
<label class="ui-switch ui-switch--ease-out">
  <input class="ui-switch__input" type="checkbox" role="switch">
  <span class="ui-switch__track" aria-hidden="true"></span>
  Notifications
</label>
```

Every modifier only sets two custom properties, `--ui-switch-duration` and `--ui-switch-ease`, so you can tune one in place or make your own. Pick one motion and use it for every switch in the product. Ease out is the safe default. Spring and bounce suit playful products and should stay rare.

## Variants {#variants}

| Variant | Class | Duration | Feels like |
| --- | --- | --- | --- |
| None | `ui-switch--none` | 0 ms | Instant. Dense settings lists and tools where speed is everything |
| Linear | `ui-switch--linear` | 300 ms | Mechanical and even. Mostly useful as a reference: real objects do not move like this |
| Ease out | `ui-switch--ease-out` | 300 ms | Quick start, soft landing. The most natural response to a tap, and the default to reach for |
| Ease in-out | `ui-switch--ease-in-out` | 400 ms | Smooth and deliberate, slow at both ends. Calm, premium interfaces |
| Spring | `ui-switch--spring` | 600 ms | Overshoots the end and settles, like a real spring. Friendly, tactile products |
| Bounce | `ui-switch--bounce` | 700 ms | Hits the end and bounces back twice. Playful moments, used sparingly |

Spring and bounce use the CSS `linear()` easing function, which can draw any curve as a list of points. Browsers without it fall back to a single overshoot curve.

## Accessibility {#accessibility}

- The control is a real `<input type="checkbox">` with `role="switch"`, so screen readers say "Notifications, switch, on" and <kbd>Space</kbd> toggles it. The whole label is the click target.
- Give every switch a name: visible text inside the label, or `aria-label` when the text sits elsewhere.
- A switch should act at once. If a change needs a Save button, use a checkbox instead.
- The on state is more than colour: the knob also moves to the other end. In forced-colours mode the track gets a border and the on state uses the system highlight.
- With `prefers-reduced-motion`, every variant switches instantly, spring and bounce included.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
- [Nielsen Norman Group: Toggle-switch guidelines](https://www.nngroup.com/articles/toggle-switch-guidelines/)
- [MDN: linear() easing function](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear)
