---
title: Kebab popover
type: component
status: beta
summary: A three-dot "more" button whose dots fly out and land as the icons of a small popover menu, and fly back when it closes.
useWhen: "Up to about three secondary actions on a row or card: edit, share, delete."
avoidWhen: "The main action of the item, which should be a visible button, or long menus."
tags: [menu, popover, kebab, more, animation, actions]
related: [fold-down-menu, button-to-panel]
specs:
  Element: <button aria-haspopup="menu"> + role="menu"
  Base class: ui-kebab
  ARIA pattern: Menu button
  JavaScript: kebab-popover.js (menu button and dot flight)
  Hook: data-ui-kebab
  Keyboard: Enter, Space or ↓ opens; ↑ ↓ Home End move; Escape closes
  Reduced motion: Dots do not fly; the menu fades
previewHeight: 280
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it for secondary actions on a row or card (Edit, Share, Delete). Each `role="menuitem"` starts with a `ui-kebab__icon` dot; when the menu opens, the three dots of the button travel to those icons and become them. Give an item `ui-kebab__item--danger` for destructive actions. The menu fires `ui-kebab:select` with the chosen item in `event.detail.item`.

The flight works with up to three items, one per dot; extra items simply fade in.

## Variants {#variants}

```html preview height=330 "One menu per row"
<ul style="display:grid;gap:8px;width:min(420px,100%);margin:0 0 150px;padding:0;list-style:none;font-family:var(--ui-font)">
  <li style="display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border:1px solid var(--ui-color-border);border-radius:var(--ui-radius-lg);background:var(--ui-color-surface)">
    <span style="flex:1"><strong style="display:block;font-size:var(--ui-text-sm)">Spring launch</strong><span style="font-size:var(--ui-text-xs);color:var(--ui-color-text-muted)">Edited today</span></span>
    <div class="ui-kebab" data-ui-kebab>
      <button class="ui-kebab__button" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="kb-row-1" aria-label="More actions for Spring launch"><span class="ui-kebab__dot"></span><span class="ui-kebab__dot"></span><span class="ui-kebab__dot"></span></button>
      <ul class="ui-kebab__menu" id="kb-row-1" role="menu" aria-label="Spring launch" hidden>
        <li role="none"><button class="ui-kebab__item" role="menuitem" type="button" tabindex="-1"><span class="ui-kebab__icon" style="--c:var(--ui-color-electric)"></span>Rename</button></li>
        <li role="none"><button class="ui-kebab__item" role="menuitem" type="button" tabindex="-1"><span class="ui-kebab__icon" style="--c:var(--ui-color-accent)"></span>Duplicate</button></li>
        <li role="none"><button class="ui-kebab__item ui-kebab__item--danger" role="menuitem" type="button" tabindex="-1"><span class="ui-kebab__icon" style="--c:var(--ui-color-danger)"></span>Archive</button></li>
      </ul>
    </div>
  </li>
  <li style="display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border:1px solid var(--ui-color-border);border-radius:var(--ui-radius-lg);background:var(--ui-color-surface)">
    <span style="flex:1"><strong style="display:block;font-size:var(--ui-text-sm)">Autumn catalogue</strong><span style="font-size:var(--ui-text-xs);color:var(--ui-color-text-muted)">Edited last week</span></span>
    <div class="ui-kebab" data-ui-kebab>
      <button class="ui-kebab__button" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="kb-row-2" aria-label="More actions for Autumn catalogue"><span class="ui-kebab__dot"></span><span class="ui-kebab__dot"></span><span class="ui-kebab__dot"></span></button>
      <ul class="ui-kebab__menu" id="kb-row-2" role="menu" aria-label="Autumn catalogue" hidden>
        <li role="none"><button class="ui-kebab__item" role="menuitem" type="button" tabindex="-1"><span class="ui-kebab__icon" style="--c:var(--ui-color-electric)"></span>Rename</button></li>
        <li role="none"><button class="ui-kebab__item" role="menuitem" type="button" tabindex="-1"><span class="ui-kebab__icon" style="--c:var(--ui-color-accent)"></span>Duplicate</button></li>
        <li role="none"><button class="ui-kebab__item ui-kebab__item--danger" role="menuitem" type="button" tabindex="-1"><span class="ui-kebab__icon" style="--c:var(--ui-color-danger)"></span>Archive</button></li>
      </ul>
    </div>
  </li>
</ul>
```

## Accessibility {#accessibility}

- Follows the WAI-ARIA menu button pattern: `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, and roving focus inside the menu.
- The button needs an accessible name such as `aria-label="More actions for Spring launch"`.
- <kbd>Escape</kbd> or a click outside closes the menu and returns focus to the button; choosing an item closes it too.
- With `prefers-reduced-motion` the dots do not fly; the menu just fades in.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
