---
title: Kebab popover
type: component
status: beta
summary: A three-dot "more" button whose dots fly out and land as the icons of a small popover menu.
tags: [menu, popover, kebab, more, animation, actions]
related: [fold-down-menu, button-to-panel, dialog]
specs:
  Element: <button aria-haspopup="menu"> + role="menu"
  Base class: ui-kebab
  JavaScript: Required (kebab-popover.js)
  Hook: data-ui-kebab
  Keyboard: Enter, Space or ↓ opens; ↑ ↓ Home End move; Escape closes
  ARIA pattern: Menu button
previewHeight: 300
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it for secondary actions on a row or card (Edit, Share, Delete). Each `role="menuitem"` starts with a `ui-kebab__icon` dot; when the menu opens, the three dots of the button travel to those icons and become them. Give an item `ui-kebab__item--danger` for destructive actions. The menu fires `ui-kebab:select` with the chosen item in `event.detail.item`.

The flight works with up to three items, one per dot; extra items simply fade in.

## Accessibility {#accessibility}

- Follows the WAI-ARIA menu button pattern: `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, and roving focus inside the menu.
- The button needs an accessible name such as `aria-label="More actions for Spring launch"`.
- <kbd>Escape</kbd> or a click outside closes the menu and returns focus to the button; choosing an item closes it too.
- With `prefers-reduced-motion` the dots do not fly; the menu just fades in.
