---
title: Text field
type: component
status: stable
summary: A labelled single-line input with optional hint text, error message and leading icon.
useWhen: "Any single-line text entry with a label: name, email, search, short answers."
avoidWhen: "Long text (use a textarea), a choice from a fixed set (use a select or radios), or richer behaviour (use input fields)."
tags: [input, form, text, validation]
related: [input-fields, button]
specs:
  Element: <label> + <input>
  Base class: ui-field
  States: hint, error (aria-invalid), disabled, required
  JavaScript: None
  Keyboard: Native
  Reduced motion: No motion
previewHeight: 240
updated: 2026-12-06
---
## Usage {#usage}

Wrap a label, the input and optional help text in `ui-field`. The `for` of the label must match the input's `id`, and every hint or error is listed in the input's `aria-describedby`.

For richer inputs (floating label, password strength, suggestions, one-time code, stepper, tags, date mask) see [[input-fields]], which builds on these classes.

Use the right `type` and `autocomplete` (`email`, `tel`, `name`, `new-password` …) so phones show the right keyboard and browsers can autofill.

## Variants {#variants}

```html preview "Error state"
<div class="ui-field" style="width:min(340px, 100%)">
  <label class="ui-field__label" for="ex-email">Email</label>
  <input class="ui-field__input" id="ex-email" type="email" value="name@" aria-invalid="true" aria-describedby="ex-email-error">
  <p class="ui-field__error" id="ex-email-error">Enter a full email address, like name@example.com.</p>
</div>
```

```html preview "Required, optional and disabled"
<div style="display:grid;gap:var(--ui-space-4);width:min(340px, 100%)">
  <div class="ui-field">
    <label class="ui-field__label" for="ex-name">Full name <span class="ui-field__required" aria-hidden="true">*</span></label>
    <input class="ui-field__input" id="ex-name" type="text" autocomplete="name" required>
  </div>
  <div class="ui-field">
    <label class="ui-field__label" for="ex-co">Company <span class="ui-field__optional">(optional)</span></label>
    <input class="ui-field__input" id="ex-co" type="text" autocomplete="organization" disabled value="Example Company">
  </div>
</div>
```

```html preview "With leading icon"
<div class="ui-field" style="width:min(340px, 100%)">
  <label class="ui-field__label" for="ex-search">Search</label>
  <div class="ui-field__control">
    <svg class="ui-field__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>
    <input class="ui-field__input" id="ex-search" type="search" placeholder="Components, tokens…">
  </div>
</div>
```

## Accessibility {#accessibility}

- Always show a visible `<label>`; a placeholder is not a label and disappears while typing.
- Link hint and error text with `aria-describedby`, and set `aria-invalid="true"` on the input when it has an error.
- Write errors that say how to fix the problem. Do not rely on red alone: the error text and border width change too.
- Mark required fields with the `required` attribute; the visual asterisk is `aria-hidden` because `required` is already announced.

## Sources {#sources}

- [WCAG 2.2: Understanding Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)
- [WCAG 2.2: Understanding Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)
- [WCAG 2.2: Understanding Identify Input Purpose](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html)
- [Nielsen Norman Group: Placeholders in form fields are harmful](https://www.nngroup.com/articles/form-design-placeholders/)
