---
title: Side navigation
type: component
status: beta
summary: An app sidebar with eight ways to open it (overlay, push, push back, icon rail, expanding, floating) plus accordion and two-level menus.
tags: [sidebar, navigation, drawer, menu, accordion, responsive]
related: [glass-sidebar, push-back-menu, tabs]
specs:
  Element: <nav> inside a .ui-sidenav-shell
  Base classes: ui-sidenav-shell, ui-sidenav
  Open styles: data-mode = overlay, push, push-back, rail, expanding, floating, two-level
  Accordion: button[aria-expanded] + .ui-sidenav__sub
  JavaScript: Required (side-navigation.js, 2 KB)
  Hook: data-ui-sidenav
  Keyboard: Escape closes; focus moves into the menu and back to the toggle
layout: centered
previewHeight: 560
source: https://www.instagram.com/ale.uiux/
credit: Idea from "Side navigation: 8 ways to open a menu" by ale.uiux; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Wrap the `<nav class="ui-sidenav">` and the page content (`ui-sidenav-shell__main`) in a `ui-sidenav-shell`, and pick how the menu opens with `data-mode`. The hamburger button toggles `data-open` on the shell. Use the switcher in the preview to compare the styles:

| `data-mode` | What happens when it opens | Good for |
| --- | --- | --- |
| `overlay` | The menu slides in over the page, with a dimmed scrim | Mobile, occasional navigation |
| `push` | The menu slides in and pushes the page aside | Tablets, keeping context |
| `push-back` | The page shrinks back and slides right, revealing the menu behind it; links slide in one by one (the [[push-back-menu]] style) | Playful mobile apps |
| `rail` | Always shows an icon rail; opening slides the full menu over the page, and a click on the page or <kbd>Escape</kbd> folds it back | Dense apps on desktop |
| `expanding` | The rail widens in place to show labels, narrowing the page | Desktop apps |
| `floating` | A rounded panel pops in, detached from the edges | Compact tools, dashboards |
| `two-level` | An icon rail picks a section and a second panel lists its pages | Large apps with many sections |

Any mode can hold an **accordion** group: a `button` with `aria-expanded` and `aria-controls` pointing at a nested `ul.ui-sidenav__sub`. The [[glass-sidebar]] is a stylised take on the icon rail.

Set the shell's height (it fills its parent), and add `data-open` in the markup for a menu that starts open. Listen for `ui-sidenav:toggle` on the shell to react to opening and closing.

## Variants {#variants}

```html preview height=440 "Accordion (expanding mode, open)"
<div class="ui-sidenav-shell" data-ui-sidenav data-mode="expanding" data-open style="height:420px">
    <nav class="ui-sidenav" id="ac-nav" aria-label="Main">
      <div class="ui-sidenav__brand"><span class="ui-sidenav__logo" aria-hidden="true"></span><span class="ui-sidenav__text"><strong>Studio</strong><small>Pro plan</small></span></div>
      <ul class="ui-sidenav__list">
        <li><a class="ui-sidenav__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/></svg><span class="ui-sidenav__text">Home</span></a></li>
        <li><a class="ui-sidenav__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18V9M10 18V5M15 18v-6M20 18v-9"/></svg><span class="ui-sidenav__text">Dashboard</span></a></li>
        <li class="ui-sidenav__group">
          <button class="ui-sidenav__link" type="button" aria-expanded="true" aria-controls="ac-projects"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a1 1 0 0 1 1-1h4.5l2 2H19a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z"/></svg><span class="ui-sidenav__text">Projects</span><svg class="ui-sidenav__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>
          <ul class="ui-sidenav__sub" id="ac-projects">
            <li><a class="ui-sidenav__link" href="#" aria-current="page"><span class="ui-sidenav__text">Mobile app</span></a></li>
            <li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Website</span></a></li>
            <li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Brand kit</span></a></li>
          </ul>
        </li>
        <li><a class="ui-sidenav__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 2h-14l1.5-2Z"/><path d="M10 20.5h4"/></svg><span class="ui-sidenav__text">Inbox</span></a></li>
        <li><a class="ui-sidenav__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/></svg><span class="ui-sidenav__text">Team</span></a></li>
        <li><a class="ui-sidenav__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg><span class="ui-sidenav__text">Settings</span></a></li>
      </ul>
    </nav>
    <div class="ui-sidenav-shell__main">
      <header class="ui-sidenav-shell__bar">
        <button class="ui-sidenav-shell__toggle" type="button" aria-controls="ac-nav" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
        <span>Projects</span>
      </header>
      <div class="ui-sidenav-shell__content"><div></div><div></div><div></div><div></div></div>
      <div class="ui-sidenav-shell__scrim" hidden></div>
    </div>
  </div>
```

```html preview height=400 "Two-level"
<div class="ui-sidenav-shell" data-ui-sidenav data-mode="two-level" data-open style="height:380px">
  <nav class="ui-sidenav" id="tl-nav" aria-label="Main">
    <div class="ui-sidenav__rail" role="tablist" aria-label="Sections" aria-orientation="vertical">
      <span class="ui-sidenav__logo" aria-hidden="true"></span>
      <button class="ui-sidenav__rail-btn" type="button" role="tab" aria-selected="false" aria-controls="tl-home" tabindex="-1" aria-label="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/></svg></button>
      <button class="ui-sidenav__rail-btn" type="button" role="tab" aria-selected="false" aria-controls="tl-stats" tabindex="-1" aria-label="Dashboard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18V9M10 18V5M15 18v-6M20 18v-9"/></svg></button>
      <button class="ui-sidenav__rail-btn" type="button" role="tab" aria-selected="true" aria-controls="tl-projects" aria-label="Projects"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a1 1 0 0 1 1-1h4.5l2 2H19a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z"/></svg></button>
      <button class="ui-sidenav__rail-btn" type="button" role="tab" aria-selected="false" aria-controls="tl-team" tabindex="-1" aria-label="Team"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/></svg></button>
    </div>
    <div class="ui-sidenav__panel" role="tabpanel" id="tl-home" hidden><p class="ui-sidenav__heading">Home</p><ul class="ui-sidenav__list"><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Overview</span></a></li><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Recent</span></a></li></ul></div>
    <div class="ui-sidenav__panel" role="tabpanel" id="tl-stats" hidden><p class="ui-sidenav__heading">Dashboard</p><ul class="ui-sidenav__list"><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Traffic</span></a></li><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Revenue</span></a></li></ul></div>
    <div class="ui-sidenav__panel" role="tabpanel" id="tl-projects"><p class="ui-sidenav__heading">Projects</p><ul class="ui-sidenav__list"><li><a class="ui-sidenav__link" href="#" aria-current="page"><span class="ui-sidenav__text">Mobile app</span></a></li><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Website</span></a></li><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Brand kit</span></a></li><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Archive</span></a></li></ul></div>
    <div class="ui-sidenav__panel" role="tabpanel" id="tl-team" hidden><p class="ui-sidenav__heading">Team</p><ul class="ui-sidenav__list"><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Members</span></a></li><li><a class="ui-sidenav__link" href="#"><span class="ui-sidenav__text">Roles</span></a></li></ul></div>
  </nav>
  <div class="ui-sidenav-shell__main">
      <header class="ui-sidenav-shell__bar">
        <button class="ui-sidenav-shell__toggle" type="button" aria-controls="tl-nav" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
        <span>Mobile app</span>
      </header>
      <div class="ui-sidenav-shell__content"><div></div><div></div><div></div><div></div></div>
      <div class="ui-sidenav-shell__scrim" hidden></div>
    </div>
</div>
```

## Accessibility {#accessibility}

- The toggle has `aria-controls` and `aria-expanded`, and its label switches between "Open menu" and "Close menu".
- On open, focus moves to the current link (or the first one); <kbd>Escape</kbd> or a click on the page closes the menu and returns focus to the toggle.
- While a covering menu (overlay, push, push back, floating, or the opened icon rail) is open, the page behind is `inert`, so keyboard and screen-reader users stay in the menu.
- In the icon rail, labels are visually hidden but still read out; in two-level mode the rail is an ARIA tab list with arrow-key navigation.
- Accordion buttons expose their state with `aria-expanded`; the current page uses `aria-current="page"`.
- All slide and scale motion uses `--ui-duration`, so it is removed with `prefers-reduced-motion`.
