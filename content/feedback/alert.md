---
title: Alert
type: component
status: stable
summary: An inline message box for information, success, warnings and errors, with optional title, actions and a dismiss button.
tags: [alert, banner, message, status]
related: [dialog, text-field]
specs:
  Element: <div role="status"> or role="alert"
  Base class: gc-alert
  Variants: --info, --success, --warning, --danger
  JavaScript: Optional (alert.js, only for dismiss)
  Hook: data-gc-dismiss
layout: padded
previewHeight: 200
updated: 2026-12-06
---
## Usage {#usage}

Show an alert near the content it is about, for example above a form after a failed submit. Pick the variant by meaning, not by colour. Keep the text short and say what to do next.

Add a button with `data-gc-dismiss` to let people close it; the script removes the closest `.gc-alert` and fires a `gc-alert:dismiss` event on it first.

## Variants {#variants}

```html preview "All variants"
<div style="display:grid;gap:12px">
  <div class="gc-alert gc-alert--info" role="status"><p class="gc-alert__text">A new version of the library is available.</p></div>
  <div class="gc-alert gc-alert--success" role="status"><p class="gc-alert__text">Your changes were saved.</p></div>
  <div class="gc-alert gc-alert--warning" role="status"><p class="gc-alert__text">Your trial ends in 3 days.</p></div>
  <div class="gc-alert gc-alert--danger" role="alert"><p class="gc-alert__text">We couldn't reach the server. Check your connection and try again.</p></div>
</div>
```

## Accessibility {#accessibility}

- Use `role="status"` for messages that can wait (announced politely) and `role="alert"` only for errors that need attention right away.
- A live region only announces content inserted after the page loads. For messages present on load, move focus to the alert or put it near the top of the form.
- The icon is decorative; the variant's meaning is in the text, so colour is never the only signal.
- The dismiss button has an `aria-label`. After dismissing, move focus to a sensible place if the alert had focus.
