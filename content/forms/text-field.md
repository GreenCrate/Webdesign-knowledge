---
title: Text field
type: component
status: stable
summary: A labelled single-line input with optional hint text, error message and leading icon.
tags: [input, form, text, validation]
related: [button]
specs:
  Element: <label> + <input>
  Base class: gc-field
  States: hint, error (aria-invalid), disabled, required
  JavaScript: None
  Keyboard: Native
previewHeight: 240
updated: 2026-12-06
---
## Usage {#usage}

Wrap a label, the input and optional help text in `gc-field`. The `for` of the label must match the input's `id`, and every hint or error is listed in the input's `aria-describedby`.

Use the right `type` and `autocomplete` (`email`, `tel`, `name`, `new-password` …) so phones show the right keyboard and browsers can autofill.

## Variants {#variants}

```html preview "Error state"
<div class="gc-field" style="max-width:340px">
  <label class="gc-field__label" for="ex-email">Email</label>
  <input class="gc-field__input" id="ex-email" type="email" value="lauri@" aria-invalid="true" aria-describedby="ex-email-error">
  <p class="gc-field__error" id="ex-email-error">Enter a full email address, like name@example.com.</p>
</div>
```

```html preview "Required, optional and disabled"
<div style="display:grid;gap:16px;max-width:340px">
  <div class="gc-field">
    <label class="gc-field__label" for="ex-name">Full name <span class="gc-field__required" aria-hidden="true">*</span></label>
    <input class="gc-field__input" id="ex-name" type="text" autocomplete="name" required>
  </div>
  <div class="gc-field">
    <label class="gc-field__label" for="ex-co">Company <span class="gc-field__optional">(optional)</span></label>
    <input class="gc-field__input" id="ex-co" type="text" autocomplete="organization" disabled value="GreenCrate">
  </div>
</div>
```

```html preview "With leading icon"
<div class="gc-field" style="max-width:340px">
  <label class="gc-field__label" for="ex-search">Search</label>
  <div class="gc-field__control">
    <svg class="gc-field__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>
    <input class="gc-field__input" id="ex-search" type="search" placeholder="Components, tokens…">
  </div>
</div>
```

## Accessibility {#accessibility}

- Always show a visible `<label>`; a placeholder is not a label and disappears while typing.
- Link hint and error text with `aria-describedby`, and set `aria-invalid="true"` on the input when it has an error.
- Write errors that say how to fix the problem. Do not rely on red alone: the error text and border width change too.
- Mark required fields with the `required` attribute; the visual asterisk is `aria-hidden` because `required` is already announced.
