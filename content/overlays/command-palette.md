---
title: Command palette
type: component
status: beta
summary: A search bar that drops in with Cmd or Ctrl + K, filters commands as you type, highlights matches and staggers results in.
useWhen: "Apps with many commands or pages, where keyboard users want to search and run things quickly."
avoidWhen: "Being the only way to reach a feature, or small sites with a few pages."
tags: [command, search, palette, combobox, keyboard, shortcut]
related: [kebab-popover, neon-nighttime]
requires: [button]
specs:
  Element: <dialog> with a combobox and listbox
  Base class: ui-cmdk
  Shortcut: ⌘K / Ctrl+K toggles; data-shortcut to change
  ARIA pattern: Combobox with listbox popup
  JavaScript: command-palette.js (open, filter, keyboard, close animation)
  Hooks: data-ui-cmdk, data-ui-cmdk-open="<id>"
  Keyboard: ↑ ↓ move, Enter runs, Escape closes
  Reduced motion: No drop-in, stagger or closing lift
previewHeight: 460
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Put the options in the listbox as `role="option"` items, each with a coloured `ui-cmdk__dot` and its text. Typing filters them and bolds the matching part; the first match is active, so <kbd>Enter</kbd> runs it right away. The palette fires `ui-cmdk:select` on the dialog with the option in `event.detail.option`, then lifts away and closes. <kbd>Escape</kbd>, a click on the backdrop and the shortcut play the same closing animation.

Open it with <kbd>⌘</kbd> <kbd>K</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd>, or with any button that has `data-ui-cmdk-open="<dialog id>"`. Set `data-shortcut="j"` on the dialog for another letter. A `ui-cmdk__kbd` hint shows the shortcut the way the visitor's platform writes it. For a showcase, `data-demo-query="set"` types that query by itself when the palette opens, as in the preview.

## Variants {#variants}

```html preview height=420 "Another shortcut, no typing demo"
<button class="ui-button ui-button--ghost" type="button" data-ui-cmdk-open="cmdk-go">Go to… <kbd class="ui-cmdk__kbd">⌘J</kbd></button>

<dialog class="ui-cmdk" id="cmdk-go" data-ui-cmdk data-shortcut="j" aria-label="Go to">
  <div class="ui-cmdk__search">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>
    <input class="ui-cmdk__input" type="text" role="combobox" aria-expanded="true" aria-controls="cmdk-go-list" aria-autocomplete="list" placeholder="Go to a page…" autocomplete="off" spellcheck="false">
    <kbd class="ui-cmdk__kbd">⌘J</kbd>
  </div>
  <ul class="ui-cmdk__list" id="cmdk-go-list" role="listbox" aria-label="Pages">
    <li class="ui-cmdk__option" role="option" id="cmdk-go-1"><span class="ui-cmdk__dot" style="--c:var(--ui-color-accent)"></span><span class="ui-cmdk__label">Dashboard</span></li>
    <li class="ui-cmdk__option" role="option" id="cmdk-go-2"><span class="ui-cmdk__dot" style="--c:var(--ui-color-electric)"></span><span class="ui-cmdk__label">Projects</span></li>
    <li class="ui-cmdk__option" role="option" id="cmdk-go-3"><span class="ui-cmdk__dot" style="--c:var(--ui-color-orchid)"></span><span class="ui-cmdk__label">Team</span></li>
  </ul>
  <p class="ui-cmdk__empty" hidden>No matching pages.</p>
  <p class="ui-visually-hidden ui-cmdk__status" role="status"></p>
</dialog>
```

## Accessibility {#accessibility}

- Built on `<dialog>` opened with `showModal()`, so the page behind is inert and focus stays inside; <kbd>Escape</kbd> closes it and focus returns to what was focused before.
- The input is a `role="combobox"` with `aria-controls` and `aria-activedescendant`, so screen readers announce the active option while focus stays in the field.
- The number of results is announced through a polite live region ("3 results").
- With `prefers-reduced-motion` the drop-in, the stagger and the closing lift are removed.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
- [WAI-ARIA Authoring Practices: Dialog (modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [MDN: The dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)
