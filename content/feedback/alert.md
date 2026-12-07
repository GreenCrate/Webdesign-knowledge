---
title: Alert
type: component
status: stable
summary: An inline message box for information, success, warnings and errors, with optional title, actions and a dismiss button.
useWhen: "A message tied to nearby content that should stay visible: a failed submit, a saved change, a warning."
avoidWhen: "A brief confirmation that should disappear by itself, or a decision that must block the page (use a modal)."
tags: [alert, banner, message, status]
related: [skeleton, spinner, text-field]
specs:
  Element: <div role="status"> or role="alert"
  Base class: ui-alert
  Variants: --info, --success, --warning, --danger
  JavaScript: alert.js (optional, for dismiss)
  Hook: data-ui-dismiss
  Keyboard: Dismiss button: Enter and Space
  Reduced motion: Dismiss removes at once
layout: padded
previewHeight: 200
updated: 2026-12-06
---
## Usage {#usage}

Show an alert near the content it is about, for example above a form after a failed submit. Pick the variant by meaning, not by colour. Keep the text short and say what to do next.

Add a button with `data-ui-dismiss` to let people close it. The script fires a cancelable `ui-alert:dismiss` event on the closest `.ui-alert`, then fades it out, folds the space shut and removes it, so the content below slides up instead of jumping.

## Variants {#variants}

```html preview "All variants"
<div style="display:grid;gap:var(--ui-space-3)">
  <div class="ui-alert ui-alert--info" role="status"><p class="ui-alert__text">A new version of the library is available.</p></div>
  <div class="ui-alert ui-alert--success" role="status"><p class="ui-alert__text">Your changes were saved.</p></div>
  <div class="ui-alert ui-alert--warning" role="status"><p class="ui-alert__text">Your trial ends in 3 days.</p></div>
  <div class="ui-alert ui-alert--danger" role="alert"><p class="ui-alert__text">We couldn't reach the server. Check your connection and try again.</p></div>
</div>
```

## Accessibility {#accessibility}

- Use `role="status"` for messages that can wait (announced politely) and `role="alert"` only for errors that need attention right away.
- A live region only announces content inserted after the page loads. For messages present on load, move focus to the alert or put it near the top of the form.
- The icon is decorative; the variant's meaning is in the text, so colour is never the only signal.
- The dismiss button has an `aria-label`. After dismissing, move focus to a sensible place if the alert had focus.
- With `prefers-reduced-motion` the alert is removed at once, without the fade and fold.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Alert pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/)
- [MDN: ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)
- [WCAG 2.2: Understanding Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
