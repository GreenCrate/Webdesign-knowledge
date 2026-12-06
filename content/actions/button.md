---
title: Button
type: component
status: stable
summary: The basic action control, in primary, secondary, ghost and danger styles with three sizes, icons and a loading state.
tags: [button, action, cta]
related: [dialog, card]
specs:
  Element: <button> (or <a href> for navigation)
  Base class: ui-button
  Variants: --secondary, --ghost, --danger
  Sizes: --sm, --lg
  JavaScript: None
  Keyboard: Enter and Space (native)
previewHeight: 200
updated: 2026-12-06
---
## Usage {#usage}

Add `ui-button` to a `<button>`. The default style is the primary action; use one primary button per view and `ui-button--secondary` or `ui-button--ghost` for the rest.

- Use `<button type="button">` for actions and `<button type="submit">` in forms.
- Use `<a class="ui-button" href="…">` when the "button" takes you to another page.
- Write labels as verbs: "Save changes", not "OK".

## Variants {#variants}

```html preview "Styles"
<div style="display:flex;gap:12px;flex-wrap:wrap">
  <button class="ui-button" type="button">Primary</button>
  <button class="ui-button ui-button--secondary" type="button">Secondary</button>
  <button class="ui-button ui-button--ghost" type="button">Ghost</button>
  <button class="ui-button ui-button--danger" type="button">Delete</button>
</div>
```

```html preview "Sizes"
<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
  <button class="ui-button ui-button--sm" type="button">Small</button>
  <button class="ui-button" type="button">Medium</button>
  <button class="ui-button ui-button--lg" type="button">Large</button>
</div>
```

```html preview "With icon, loading and disabled"
<div style="display:flex;gap:12px;flex-wrap:wrap">
  <button class="ui-button ui-button--secondary" type="button">
    <svg class="ui-button__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
    New item
  </button>
  <button class="ui-button" type="button" aria-busy="true" disabled>Saving…</button>
  <button class="ui-button" type="button" disabled>Disabled</button>
</div>
```

## Accessibility {#accessibility}

- Native `<button>` elements are focusable and work with <kbd>Enter</kbd> and <kbd>Space</kbd>; do not use a `<div>` with a click handler.
- An icon-only button needs an accessible name: `aria-label="Close"`. Mark decorative icons `aria-hidden="true"`.
- While loading, set `aria-busy="true"` and change the label (for example "Saving…") so the state is announced.
- The focus ring uses `--ui-focus-ring` and shows only for keyboard focus (`:focus-visible`).
- Colour contrast of every variant meets WCAG AA for text.
