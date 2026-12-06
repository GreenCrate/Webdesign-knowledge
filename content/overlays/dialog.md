---
title: Dialog
type: component
status: beta
summary: A modal dialog built on the native dialog element, with focus trapping, Escape to close, backdrop click and a return of focus to the trigger.
tags: [dialog, modal, overlay, focus]
related: [button, alert]
requires: [button]
specs:
  Element: <dialog>
  Base class: gc-dialog
  Parts: __header, __title, __body, __footer, __close
  Sizes: --sm, --lg
  JavaScript: Required (dialog.js, 1 KB)
  Hooks: data-gc-dialog-open="<id>", data-gc-dialog-close
  Keyboard: Escape closes; Tab stays inside
previewHeight: 380
updated: 2026-12-06
---
## Usage {#usage}

Give the `<dialog>` an `id` and `aria-labelledby` pointing at its title. A [[button]] with `data-gc-dialog-open="that-id"` opens it with `showModal()`. Buttons inside with `data-gc-dialog-close` close it, and so do <kbd>Escape</kbd> and a click on the backdrop.

For forms, put `<form method="dialog">` inside: submitting closes the dialog and sets `dialog.returnValue` to the value of the button that was pressed. Listen for the native `close` event to read it.

Use a dialog only when people must deal with something before going on, like confirming a delete. For passive messages use an [[alert]].

## Variants {#variants}

```html preview height=300 "Confirm a destructive action"
<button class="gc-button gc-button--danger" type="button" data-gc-dialog-open="ex-confirm">Delete project</button>
<dialog class="gc-dialog gc-dialog--sm" id="ex-confirm" aria-labelledby="ex-confirm-title">
  <form method="dialog">
    <div class="gc-dialog__body">
      <h2 class="gc-dialog__title" id="ex-confirm-title">Delete this project?</h2>
      <p>All 14 components in it will be removed. This can't be undone.</p>
    </div>
    <div class="gc-dialog__footer">
      <button class="gc-button gc-button--secondary" value="cancel" autofocus>Cancel</button>
      <button class="gc-button gc-button--danger" value="delete">Delete</button>
    </div>
  </form>
</dialog>
```

## Accessibility {#accessibility}

- `showModal()` makes the rest of the page inert, traps <kbd>Tab</kbd> inside the dialog and closes on <kbd>Escape</kbd>; the script adds backdrop click and returns focus to the button that opened it.
- Name the dialog with `aria-labelledby`. Put `autofocus` on the safest control (for example "Cancel" in a delete confirmation).
- The close button is a real button with `aria-label="Close"`.
- The page behind does not scroll while the dialog is open.
