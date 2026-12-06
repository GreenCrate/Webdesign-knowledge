---
title: Button
type: component
status: stable
summary: The basic action control, in primary, secondary, ghost and danger styles with three sizes, icons and a loading state.
tags: [button, action, cta]
related: [dialog, card]
specs:
  Element: <button> (or <a href> for navigation)
  Base class: gc-button
  Variants: --secondary, --ghost, --danger
  Sizes: --sm, --lg
  JavaScript: None
  Keyboard: Enter and Space (native)
previewHeight: 200
updated: 2026-12-06
---
## Usage {#usage}

Add `gc-button` to a `<button>`. The default style is the primary action; use one primary button per view and `gc-button--secondary` or `gc-button--ghost` for the rest.

- Use `<button type="button">` for actions and `<button type="submit">` in forms.
- Use `<a class="gc-button" href="…">` when the "button" takes you to another page.
- Write labels as verbs: "Save changes", not "OK".

## Variants {#variants}

```html preview "Styles"
<div style="display:flex;gap:12px;flex-wrap:wrap">
  <button class="gc-button" type="button">Primary</button>
  <button class="gc-button gc-button--secondary" type="button">Secondary</button>
  <button class="gc-button gc-button--ghost" type="button">Ghost</button>
  <button class="gc-button gc-button--danger" type="button">Delete</button>
</div>
```

```html preview "Sizes"
<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
  <button class="gc-button gc-button--sm" type="button">Small</button>
  <button class="gc-button" type="button">Medium</button>
  <button class="gc-button gc-button--lg" type="button">Large</button>
</div>
```

```html preview "With icon, loading and disabled"
<div style="display:flex;gap:12px;flex-wrap:wrap">
  <button class="gc-button gc-button--secondary" type="button">
    <svg class="gc-button__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
    New item
  </button>
  <button class="gc-button" type="button" aria-busy="true" disabled>Saving…</button>
  <button class="gc-button" type="button" disabled>Disabled</button>
</div>
```

## Accessibility {#accessibility}

- Native `<button>` elements are focusable and work with <kbd>Enter</kbd> and <kbd>Space</kbd>; do not use a `<div>` with a click handler.
- An icon-only button needs an accessible name: `aria-label="Close"`. Mark decorative icons `aria-hidden="true"`.
- While loading, set `aria-busy="true"` and change the label (for example "Saving…") so the state is announced.
- The focus ring uses `--gc-focus-ring` and shows only for keyboard focus (`:focus-visible`).
- Colour contrast of every variant meets WCAG AA for text.
