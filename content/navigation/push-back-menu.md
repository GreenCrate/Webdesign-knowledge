---
title: Push back menu
type: component
status: beta
summary: The page shrinks back and slides right, revealing a full-screen menu behind it whose links slide in one after another.
tags: [menu, navigation, animation, mobile, off-canvas]
related: [side-navigation, fold-down-menu]
specs:
  Element: <nav> behind a page container
  Base class: ui-pushback
  JavaScript: Required (push-back-menu.js)
  Hooks: data-ui-pushback, data-ui-pushback-toggle
  Keyboard: Escape closes; focus moves to the first link
layout: fullscreen
previewHeight: 520
source: https://www.instagram.com/ui_motion_prompts/
credit: Idea from "Menu part 2: menu open & close animations" by ui_motion_prompts; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Put the menu (`ui-pushback__menu`) and the page (`ui-pushback__page`) side by side inside `ui-pushback`. Any button with `data-ui-pushback-toggle` opens and closes it. When open, the page scales down and moves right with rounded corners, and the menu links slide in with a short stagger. Clicking the visible edge of the page closes the menu.

It suits mobile apps and portfolio sites with a handful of top-level links. The same open style is available in [[side-navigation]] as `data-mode="push-back"`, for full app sidebars.

## Accessibility {#accessibility}

- The toggle has `aria-expanded` and `aria-controls`. While open, the page is `inert` and the menu takes focus; while closed, the menu is `inert`.
- <kbd>Escape</kbd> closes the menu and returns focus to the toggle.
- Under `prefers-reduced-motion` the page only fades and moves, without scaling, and links appear without the stagger.
