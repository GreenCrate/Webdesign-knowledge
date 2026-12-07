---
title: Swipe actions
type: component
status: beta
summary: List rows and cards that react to a sideways swipe in six ways: card swipe, swipe to pin, peek hint, liquid delete, snooze clock and inline undo. Every action is also a button.
useWhen: "Quick, repeated actions on list rows or cards on touch screens: pin, delete, snooze, like or pass."
avoidWhen: "Actions people must find without knowing the gesture, or lists inside a sideways-scrolling area; show a visible button or a menu instead (see kebab-popover)."
tags: [swipe, gesture, list, delete, pin, snooze, undo, card-stack, touch]
related: [kebab-popover, button, alert, gooey-menu]
specs:
  Element: <ul> of <li> rows, each with a content layer and action buttons behind it; <ul> card stack
  Base class: ui-swipe, ui-swipe-deck
  Variants: data-ui-swipe = pin, delete, snooze; data-style="liquid"; data-side="start"; data-ui-swipe-hint; an undo strip
  Parts: __row, __content, __more, __actions, __action, __pin, __hint, __badge, __undo; deck __stack, __card, __stamp, __button
  Event: ui-swipe on the row or card, with detail.action and detail.value
  Tokens set by the script: --ui-swipe-x (drag distance), --ui-swipe-p (0 to 1, progress to running the action)
  JavaScript: swipe-actions.js (drag, open and close, run actions, undo timer, card deck)
  Hooks: data-ui-swipe-list, data-ui-swipe, data-ui-swipe-action, data-ui-swipe-commit, data-ui-swipe-timeout, data-ui-swipe-deck
  Keyboard: Tab reaches each row's more button; Enter or Space opens the row and moves to its actions; Escape closes
  Reduced motion: Rows and cards change place without sliding; no peek, pop or spinning clock; the hint shows as a label
layout: padded
previewHeight: 760
credit: Ideas from a "swipe actions" reel showing six swipe patterns; original implementation
updated: 2026-12-07
---
## Usage {#usage}

A row has two layers: `ui-swipe__content` on top and `ui-swipe__actions` behind it, with real buttons. Dragging the content sideways uncovers the buttons. Let go past halfway and the row stays open; drag it most of the way and the button marked `data-ui-swipe-commit` runs at once. The row's `ui-swipe__more` button opens and closes it without a drag, so a mouse, a keyboard or a switch does everything a swipe does.

The script does the visible part (pin and move, hide, set the snooze badge, show the undo strip) and fires a `ui-swipe` event on the row. Listen for it to change your data:

```js
list.addEventListener('ui-swipe', (e) => {
  // e.target is the row; e.detail.action is pin, unpin, delete, snooze, undo or removed
  if (e.detail.action === 'removed') e.target.remove();
});
```

Swipe actions are shortcuts. Keep the same action reachable somewhere visible too, and keep to one action per direction where you can.

## Variants {#variants}

| Variant | Markup | What happens |
| --- | --- | --- |
| Card swipe | `ui-swipe-deck` with `data-ui-swipe-deck` | The top card follows the drag and tilts; a Like or Pass stamp fades in; past the threshold it flies off and the next card rises. Two round buttons do the same |
| Swipe to pin | `data-ui-swipe="pin" data-side="start"` | Swipe right: the pin pops onto the row and the row moves to the top. Again to unpin |
| Peek hint | `data-ui-swipe-hint` on one row | The first time the row is seen it slides open a little, twice, with a short label |
| Liquid delete | `data-ui-swipe="delete" data-style="liquid"` | A red drop stretches out of the edge with the drag, snaps off, pops, and the row closes up |
| Snooze clock | `data-ui-swipe="snooze"` with three buttons | The further the drag, the later the time; the clock hands turn; letting go sets the highlighted time |
| Inline undo | a `ui-swipe__undo` strip in the row | Deleting leaves "Conversation deleted" with Undo and a bar that runs out (`data-ui-swipe-timeout`, 5 s). The countdown waits while the strip is hovered or focused |

## Accessibility {#accessibility}

- Nothing depends on a drag (WCAG 2.5.7). Each row has a more button with `aria-expanded`, and each action is a `<button>` with a name that includes the row ("Delete Support"). Opening a row moves focus to its first action, closed rows keep their actions out of the tab order, and <kbd>Esc</kbd> closes the row and returns focus to the more button.
- The card deck has Pass and Like buttons, and a polite status says what happened ("Liked Lake day"). Only the top card is exposed to assistive technology.
- Prefer undo to a confirmation for swipe deletes: the undo strip is a `role="status"`, focus moves to Undo if it was in the row, and the timer pauses on hover and focus so there is time to react (WCAG 2.2.1).
- Rows only take sideways drags (`touch-action: pan-y`), so the page still scrolls. Avoid swipe rows inside carousels or other sideways scrollers.
- The peek hint plays once. With `prefers-reduced-motion` the row stays still and only the short label shows. Reduced motion also removes the slide, pop and spinning clock.

## Sources {#sources}

- [W3C: Understanding SC 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- [W3C: Understanding SC 2.5.1 Pointer Gestures](https://www.w3.org/WAI/WCAG21/Understanding/pointer-gestures.html)
- [Apple Human Interface Guidelines: Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)
- [Material Design: Gestures](https://m3.material.io/foundations/interaction/gestures)
- [NN/g: Contextual swipe: accessing hidden actions on mobile](https://www.nngroup.com/articles/contextual-swipe/)
