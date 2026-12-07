---
title: Input fields
type: component
status: beta
summary: Eight input patterns that ask for data nicely: floating label, password with strength, search suggestions, inline validation, one-time code, stepper, tags and date mask.
useWhen: "A field that needs more than a plain box: password strength, suggestions, inline validation, one-time code, quantity, tags or a date mask."
avoidWhen: "Simple text entry (use the text field), or dates that are easier to pick from a calendar (use a native date input)."
tags: [input, form, password, combobox, otp, stepper, tags, mask, validation]
related: [text-field, button, spinner]
requires: [text-field, button]
specs:
  Element: <div class="ui-input"> around a real <input>
  Base class: ui-input (box), plus ui-otp, ui-stepper, ui-tags
  Variants: float label, password, search, validation, code, stepper, tags, date mask
  JavaScript: input-fields.js (floating label is CSS only)
  Hook: data-ui-password, data-ui-combo, data-ui-validate, data-ui-otp, data-ui-stepper, data-ui-tags, data-ui-mask="date"
  Keyboard: Arrow keys in suggestions, code boxes and stepper; Enter/comma and Backspace in tags
  Reduced motion: No pops or slides; state changes stay instant
layout: padded
previewHeight: 760
source: https://www.instagram.com/ale.uiux/
credit: Idea from the "Input Fields, 8 ways to ask for data, nicely" post by ale.uiux; original implementation
updated: 2026-12-06
---
## Usage {#usage}

These patterns build on the [[text-field]]: they use its `ui-field` wrapper, `ui-field__label` and `ui-field__hint`, so include `text-field.css` first. The box, `ui-input`, has the same size, border and focus ring as the text field's input, with room for icons, buttons and status marks inside, and a soft accent glow on focus. Colours come from the theme tokens, so they follow the palette, theme and mode. Add the hook for the behaviour you need. Each one is independent.

Keep the real `<input>` in every pattern, so autofill, password managers and form submits keep working. For the code, `autocomplete="one-time-code"` lets phones fill it from the SMS. The masked date uses `inputmode="numeric"` for a number keypad. Use a native `type="date"` instead when a calendar picker suits the task better.

## Variants {#variants}

| Variant | What it solves | How |
| --- | --- | --- |
| Float label | The hint disappears once you type | `ui-input--float`, input with `placeholder=" "`, then the `<label>`. The label floats up and stays visible. No script. |
| Password | Typos and weak passwords | `data-ui-password` adds show/hide (`aria-pressed`) and a four-step strength meter with a text label |
| Search | Typing the whole word | `data-ui-combo="a, b, c"` makes an ARIA combobox. Suggestions appear as you type, with the match in accent |
| Validation | Errors found only on submit | `data-ui-validate` checks with the browser's own rules after a few characters and on blur, with a tick or a mark and a message |
| Code | Fiddly one-time codes | `data-ui-otp` on a fieldset of boxes. Typing moves on, Backspace moves back, and pasting fills every box |
| Stepper | Typing small numbers on a phone | `data-ui-stepper="<output id>"`: − and + buttons within `min`/`max`, arrow keys, and an optional live total |
| Tags | Lists typed as one long string | `data-ui-tags`: Enter or comma makes a chip inside the field, before the cursor. × or Backspace removes one, and duplicates are refused. Changes are announced in a hidden live region |
| Date mask | Remembering the format | `data-ui-mask="date"` keeps digits only, adds the slashes, then checks the date really exists |

## Accessibility {#accessibility}

- Every field has a visible label or an `aria-label`. A placeholder is never the only label. That is why the floating label stays visible after typing.
- Messages (strength, validation, tags, totals) are in `aria-live="polite"` regions linked with `aria-describedby`, and colour is never the only signal: there is always text and an icon.
- Search follows the ARIA combobox pattern: `aria-expanded`, `aria-controls`, `aria-activedescendant`, Up and Down to move, Enter to pick and Esc to close.
- The code boxes sit in a `<fieldset>` with a legend, and each box is labelled "Digit 1" and so on. The stepper input is a `spinbutton` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`.
- Validation waits until people have typed a little, so they are not scolded at the first character. It checks again when they leave the field.
- With `prefers-reduced-motion`, the pops, bumps and slide-ins are off. Focus rings and colours still change, just without movement.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
- [WAI-ARIA Authoring Practices: Spinbutton pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/)
- [WCAG 2.2: Understanding Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)
- [Nielsen Norman Group: Placeholders in form fields are harmful](https://www.nngroup.com/articles/form-design-placeholders/)
