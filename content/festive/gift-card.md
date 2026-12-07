---
title: Gift card
type: component
status: beta
summary: A gift card that slides up out of its row, wrapped in a ribbon and bow, when someone adds it to an order.
useWhen: "An optional add-on in a checkout or order summary that deserves a small moment of delight."
avoidWhen: "Required choices, or lists with many add-ons (use plain checkboxes)."
tags: [gift, card, reveal, checkout, seasonal, holiday]
related: [snow-mode, festive-lights, cards]
specs:
  Element: <button aria-pressed> with a decorative card above it
  Base class: ui-gift
  Parts: __slot, __card, __bow, __brand, __kind, __amount, __toggle, __plus, __check, __status
  State: aria-pressed="true" on the button
  JavaScript: gift-card.js (toggle and status text)
  Hook: data-ui-gift
  Keyboard: Enter or Space toggles (native button)
  Reduced motion: The card appears without the slide
previewHeight: 320
credit: Idea from a "4 Festive UI Interactions" post; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it as a checkout add-on. The row is a toggle button: pressing it sets `aria-pressed="true"`, and the card rises out from behind the row with a little overshoot, the amount fades in and the plus becomes a check. The status line below reads its text from `data-on` and `data-off`. The ribbon and bow are drawn with CSS, so they follow the palette.

Put the amount and what it is in the button's label ("Add a €50 gift card"), because the card itself is decoration.

## Variants {#variants}

| Variant | How | Use it for |
| --- | --- | --- |
| Add-on toggle | As shown: the row adds or removes the card | Checkout extras |
| Reveal only | Start with `aria-pressed="true"` | Confirmation pages and emails |
| Amount picker | Several toggles, one per amount, in a group | Choosing a value before sending |

## Accessibility {#accessibility}

- The row is a native `<button>` with `aria-pressed`, so its state is announced, and the status line is a `role="status"` region that says "Ready to send".
- The card is `aria-hidden`: everything it shows is in the button's label.
- With `prefers-reduced-motion`, the card appears without sliding.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Button pattern (toggle buttons)](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- [MDN: ARIA status role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)
