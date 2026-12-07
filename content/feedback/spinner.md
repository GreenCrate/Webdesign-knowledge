---
title: Spinner
type: component
status: beta
summary: Ring, dots, bars and pulse loading indicators in four sizes, plus a loading state for buttons.
useWhen: "A short wait of unknown shape: saving, sending, searching, a busy button."
avoidWhen: "Page content with a known layout (use a skeleton) or long work with measurable progress (use loading screens)."
tags: [spinner, loader, loading, progress, busy]
related: [skeleton, button, alert]
requires: [button]
specs:
  Element: <span class="ui-spinner" role="status"> with hidden text
  Base class: ui-spinner
  Styles: --ring, --dots, --bars, --pulse
  Sizes: --sm 16 px, default 24 px, --lg 40 px, --xl 56 px
  Colour: currentColor (accent by default, --current to inherit)
  Button state: aria-busy="true" on .ui-button (built-in ring, or any spinner inside)
  JavaScript: None
  Keyboard: None (not focusable)
  Reduced motion: Slow spin or a gentle fade
layout: padded
previewHeight: 420
updated: 2026-12-06
---
## Usage {#usage}

Use a spinner for a short wait where the shape of the result is unknown: saving, sending or searching. If the wait has a known layout, a [[skeleton]] feels faster. If you know how far along the work is, show real progress instead. Show the spinner only after about 300 ms, so quick responses do not flash it.

Pick a style and add a size. Dots and bars need their `<i>` children (three for dots, four for bars). The spinner draws in `currentColor`, which is the palette's accent by default. Add `ui-spinner--current` to inherit the text colour instead.

**Loading buttons.** A [[button]] with `aria-busy="true"` already shows a small ring. To use another style, put a spinner before the label: it replaces the built-in ring, sizes itself to the text and takes the button's text colour. Change the label to say what is happening, such as "Saving…", and keep the button's width steady so the layout does not jump.

```js
button.setAttribute('aria-busy', 'true');
button.setAttribute('aria-disabled', 'true');
button.insertAdjacentHTML('afterbegin', '<span class="ui-spinner ui-spinner--dots" aria-hidden="true"><i></i><i></i><i></i></span>');
```

## Variants {#variants}

```html preview height=110 "On an accent panel"
<div style="display:flex;align-items:center;gap:24px;padding:20px 24px;border-radius:16px;background:var(--ui-color-accent);color:var(--ui-color-accent-contrast)">
  <span class="ui-spinner ui-spinner--ring ui-spinner--current ui-spinner--lg" role="status"><span class="ui-visually-hidden">Uploading</span></span>
  <span class="ui-spinner ui-spinner--bars ui-spinner--current" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
  <span>Uploading 3 files…</span>
</div>
```

## Accessibility {#accessibility}

- A standalone spinner has `role="status"` and hidden text (`ui-visually-hidden`), such as "Loading results". Use one per region, not one per item.
- Inside a button the spinner is `aria-hidden="true"`. The button carries `aria-busy="true"` and `aria-disabled="true"` and its label changes, so screen readers get the new state. `aria-disabled` keeps the button focusable, unlike `disabled`.
- Mark the region that is updating with `aria-busy="true"` too, and remove it when the work is done.
- With `prefers-reduced-motion`, the ring spins slowly and dots, bars and pulse switch to a gentle fade, so the wait is still visible without movement. In forced-colours mode the spinner uses the system text colour.

## Sources {#sources}

- [WAI-ARIA 1.2: status role](https://www.w3.org/TR/wai-aria-1.2/#status)
- [WCAG 2.2: Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [Nielsen Norman Group: Progress indicators](https://www.nngroup.com/articles/progress-indicators/)
