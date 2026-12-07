---
title: Modals
type: component
status: beta
summary: Eight ways to open a dialog: scale and fade, bottom sheet, spring pop, zoom from tap, blur in, top banner, 3D flip and morph, each with its own close animation.
useWhen: "A short task or decision that needs full attention before going on: confirm, a small form, a preview."
avoidWhen: "Messages that do not need an answer (use an alert), long or multi-step flows (use a page), or stacking one dialog on another."
tags: [modal, dialog, popup, sheet, banner, toast, animation, overlay]
related: [command-palette, kebab-popover, button-to-panel, button]
requires: [button]
specs:
  Element: <dialog class="ui-modal" data-ui-modal="<style>"> (a <div role="status"> for the banner)
  Base class: ui-modal
  Variants: scale, sheet, spring, zoom, blur, banner, flip, morph
  Parts: __panel, __title, __text, __actions, __icon, __handle, __item, __fab, __badge, __list
  State: data-state="open" while open; the panel animates out before the dialog closes
  Containing box: .ui-modal-host (opens inside that box, the rest of it inert)
  JavaScript: modals.js (open and close, focus, exit timing, zoom origin, morph clip, banner timer)
  Hook: data-ui-modal-open="<id>" on the button, data-ui-modal-close inside
  Keyboard: Escape closes; Tab stays inside a blocking dialog; focus returns to the button
  Reduced motion: Every style becomes a short fade
layout: padded
previewHeight: 900
source: https://www.instagram.com/ale.uiux/
credit: Idea from the "Pop-up Animations, 8 ways to open a dialog" post by ale.uiux; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Put the content in a `<dialog class="ui-modal">` with one `ui-modal__panel`, choose a style with `data-ui-modal`, and point a button at it with `data-ui-modal-open="<id>"`. Buttons inside with `data-ui-modal-close` close it, and so do <kbd>Esc</kbd> and a click on the scrim. The script opens the dialog with `showModal()`, moves focus into it (to the `autofocus` element or the first button), and on close plays the exit animation before calling `close()` and returning focus to the button.

The dialog fills its layer and draws the scrim itself, and only the panel moves, so every style is a few lines of CSS on the same markup. Opening takes about 300 ms and closing about 200 ms: things should arrive gently and leave quickly.

To open a dialog inside a box instead of the whole page (an app frame, a phone mock-up, the previews here), put it in a `.ui-modal-host`. It then opens with `show()`, covers only the host, and the host's other children become `inert`.

## Variants {#variants}

| Variant | How it opens | Use it for |
| --- | --- | --- |
| Scale and fade | Grows from 94% while it fades in | The calm default: confirmations like "Discard draft?" |
| Bottom sheet | Slides up from the bottom edge | Share sheets, filters and pickers on phones, in thumb reach |
| Spring pop | Overshoots a little and settles | Success moments: added to cart, saved, sent |
| Zoom from tap | Grows out of the button that opened it | Menus from a floating action button; the button turns into a close button |
| Blur in | The page blurs while the panel comes into focus | A question that needs an answer, like a permission request |
| Top banner | Drops in from the top, leaves after 4 seconds | Confirming without blocking: message sent, copied |
| 3D flip | Turns to face you | Rewards and unlocks, used sparingly |
| Morph | The button grows into the panel | Upsells and expanding a summary into its details |

**Zoom from tap** and **morph** measure the button: the script sets `--ui-modal-x` and `--ui-modal-y` (the zoom origin) or the `--ui-modal-t`, `-r`, `-b` and `-l` insets of the panel's `clip-path`, so the panel starts as the button and opens up. The button is hidden while its morph is open.

**Top banner** is not a dialog. It is a `role="status"` region, so screen readers announce it without moving focus, and it never blocks the page. Set `data-ui-modal-timeout` to change the 4 second timer; it waits while the banner is hovered or focused.

## Accessibility {#accessibility}

- Use the native `<dialog>` with `showModal()`: it keeps <kbd>Tab</kbd> inside, makes the page behind inert and closes on <kbd>Esc</kbd>. The script catches the `cancel` event so the exit animation still plays.
- Name every dialog with `aria-labelledby` (its title) and, for a question, `aria-describedby` (its text). The zoom menu, which has no title, uses `aria-label`.
- Focus moves into the dialog when it opens and returns to the button when it closes. Put `autofocus` on the safe choice ("Keep editing"), not on a destructive one.
- Triggers get `aria-haspopup="dialog"`. Icon-only buttons (the floating button, Send) have an `aria-label`.
- A banner that disappears on a timer must not hold anything people need to act on in time. Keep "Undo" elsewhere too, and pause the timer on hover and focus, as here (WCAG 2.2.1, Timing Adjustable).
- With `prefers-reduced-motion`, every style becomes a short fade: no movement, blur, flip or clipping.

## Sources {#sources}

- [MDN: The dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)
- [WAI-ARIA Authoring Practices: Dialog (modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [WCAG 2.2: Understanding Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- [Material Design: Dialogs](https://m3.material.io/components/dialogs/overview)
