---
title: Command palette
type: component
status: beta
summary: A search bar that drops in with Cmd or Ctrl + K, filters commands as you type, highlights matches and staggers results in.
tags: [command, search, palette, combobox, keyboard, shortcut]
related: [dialog, kebab-popover, neon-nighttime]
requires: [button]
specs:
  Element: <dialog> with a combobox and listbox
  Base class: ui-cmdk
  JavaScript: Required (command-palette.js, 2 KB)
  Hooks: data-ui-cmdk, data-ui-cmdk-open="<id>"
  Shortcut: ⌘K / Ctrl+K toggles; data-shortcut to change
  Keyboard: ↑ ↓ move, Enter runs, Escape closes
  ARIA pattern: Combobox with listbox popup
previewHeight: 460
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Put the options in the listbox as `role="option"` items, each with a coloured `ui-cmdk__dot` and its text. Typing filters them and bolds the matching part; the first match is active, so <kbd>Enter</kbd> runs it right away. The palette fires `ui-cmdk:select` on the dialog with the option in `event.detail.option`, then closes.

Open it with <kbd>⌘</kbd> <kbd>K</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd>, or with any button that has `data-ui-cmdk-open="<dialog id>"`. For a showcase, `data-demo-query="set"` types that query by itself when the palette opens, as in the preview.

## Accessibility {#accessibility}

- Built on `<dialog>` opened with `showModal()`, so the page behind is inert and focus stays inside; <kbd>Escape</kbd> closes it and focus returns to what was focused before.
- The input is a `role="combobox"` with `aria-controls` and `aria-activedescendant`, so screen readers announce the active option while focus stays in the field.
- The number of results is announced through a polite live region ("3 results").
- With `prefers-reduced-motion` the drop-in and stagger are removed.
