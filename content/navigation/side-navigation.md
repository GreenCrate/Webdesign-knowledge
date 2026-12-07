---
title: Side navigation
type: component
status: beta
summary: An app sidebar with seven ways to open it (overlay, push, push back, icon rail, expanding, floating and two-level), options for drill-down levels, edge swipe, 3D depth, a right-hand drawer and search, plus a frosted glass rail and a liquid rail.
useWhen: "An app or dashboard with more than five destinations or grouped sections, on tablet and desktop widths."
avoidWhen: "Sites with a few top-level pages (use a top bar), or phones as the only navigation (use mobile navigation)."
tags: [sidebar, navigation, drawer, menu, accordion, drill-down, swipe, search, responsive, glass, frosted, icon-rail, tooltip]
related: [mobile-navigation, reef-glass, liquid-glass]
specs:
  Element: <nav> inside a .ui-sidenav-shell
  Base classes: ui-sidenav-shell, ui-sidenav
  Open styles: data-mode = overlay, push, push-back, rail, expanding, floating, two-level
  Accordion: button[aria-expanded] + .ui-sidenav__sub
  Options: data-swipe (edge swipe), data-depth="3d" (on push-back), data-side="end" (on overlay), .ui-sidenav__levels (drill-down), data-ui-sidenav-filter (search)
  Glass rail: nav.ui-sidenav-glass, expanded with data-expanded
  Liquid rail: nav.ui-sidenav-liquid
  JavaScript: side-navigation.js (open, close, focus, accordion, drill-down, search, edge swipe; glass rail toggle and indicator; liquid rail blob)
  Hooks: data-ui-sidenav, data-ui-sidenav-glass, data-ui-sidenav-liquid
  Keyboard: Escape closes; focus moves into the menu and back to the toggle; in a drill-down level, Left arrow or Back returns
  Reduced motion: Instant open and close; no 3D turn, pulse, stagger, stretch or hover lift
layout: padded
previewHeight: 1000
source: https://www.instagram.com/ale.uiux/
credit: Ideas from "Side navigation: 8 ways to open a menu" and a second side navigation reel by ale.uiux, and a "Frosted glass sidebar UI" reel by clevr_ai; original implementations
updated: 2026-12-06
---
## Usage {#usage}

Wrap the `<nav class="ui-sidenav">` and the page content (`ui-sidenav-shell__main`) in a `ui-sidenav-shell`, and pick how the menu opens with `data-mode`. The hamburger button toggles `data-open` on the shell. The preview shows every style, one per frame; press the menu button in each one:

| `data-mode` | What happens when it opens | Good for |
| --- | --- | --- |
| `overlay` | The menu slides in over the page, with a dimmed scrim | Mobile, occasional navigation |
| `push` | The menu slides in and pushes the page aside | Tablets, keeping context |
| `push-back` | The page shrinks back and slides right, revealing the menu behind it; links slide in one by one | Playful mobile apps |
| `rail` | Always shows an icon rail; opening slides the full menu over the page, and a click on the page or <kbd>Escape</kbd> folds it back | Dense apps on desktop |
| `expanding` | The rail widens in place to show labels, narrowing the page | Desktop apps |
| `floating` | A rounded panel pops in, detached from the edges | Compact tools, dashboards |
| `two-level` | An icon rail picks a section and a second panel lists its pages | Large apps with many sections |

Any mode can hold an **accordion** group: a `button` with `aria-expanded` and `aria-controls` pointing at a nested `ul.ui-sidenav__sub`.

Options that combine with the modes:

- **Drill-down.** Put two lists in a `ui-sidenav__levels` box: `ui-sidenav__level--root` and `ui-sidenav__level--sub`. The root button with `data-ui-sidenav-drill` slides the sub-level in, and its `ui-sidenav__back` button (or <kbd>←</kbd>) slides back. Use it for deep sections on small screens, where an accordion would get long.
- **Edge swipe.** Add `data-swipe` to an overlay shell and a `ui-sidenav-shell__edge` strip. Dragging from the left edge pulls the menu out with the finger, and it opens if you let go past halfway. Dragging the open menu back closes it. The menu button still works.
- **3D stack.** Add `data-depth="3d"` to a push-back shell: the page turns away in perspective and leaves the edges of two cards behind it.
- **End drawer.** Add `data-side="end"` to an overlay shell to open it from the right. It suits account menus: profile, settings, a switch and sign out.
- **Search.** Put an `<input type="search" data-ui-sidenav-filter>` at the top of the menu. Typing hides the links that don't match, and a `role="status"` line says when nothing matches. Focus goes to the field when the menu opens.

Set the shell's height (it fills its parent), and add `data-open` in the markup for a menu that starts open. Listen for `ui-sidenav:toggle` on the shell to react to opening and closing.

### Glass rail {#glass-rail}

Use the glass rail as the main navigation of an app shell that has a rich background: a photo, video or a gradient such as [[reef-glass]]. The preview builds its backdrop (`ui-sidenav-demo-backdrop`, preview only) from the palette tokens, so it follows the active palette, theme and mode. The rail floats over the content with a blurred, translucent surface.

Every link carries its text in `ui-sidenav-glass__label`. While collapsed, the label shows as a tooltip on hover and keyboard focus; when expanded (the round chevron button, or `data-expanded` on the `<nav>`), labels show inline. Mark the current page with `aria-current="page"`. The script adds one indicator pill that slides to the current link when another is clicked, which is handy for single-page apps. Without the script, the current link gets the same look on its own.

**Theme.** The glass is `--ui-color-surface` at 62% with a blur, text uses `--ui-color-text` and `--ui-color-text-muted`, and the active pill, dots, brand and avatar use `--ui-color-accent`. The online badge uses `--ui-color-success`. It turns light, dark or high contrast with the page theme.

**Motion.** The rail widens with an eased width transition and the labels slide in one after another. Icons lift on hover, items press in on click, tooltips fade and scale in, the chevron spins, and the dots send out a soft pulse ring.

Add `<span class="ui-sidenav-glass__dot"></span>` inside a link for an unread indicator and describe it in the label ("Inbox, 3 new").

### Liquid rail {#liquid-rail}

A floating pill of icon links (`nav.ui-sidenav-liquid`) with visually hidden labels. The script adds one blob behind the current link. When another link is chosen, the blob's leading edge moves first and the trailing edge follows a moment later, so it stretches towards the new link and then settles, like a drop. Without the script, the current link gets a plain fill.

## Variants {#variants}

| Variant | Markup | Frame in the preview |
| --- | --- | --- |
| Overlay, Push, Push back, Icon rail, Expanding, Floating | `ui-sidenav-shell` with that `data-mode` | 01 to 06 |
| Two-level | `data-mode="two-level"`, a `ui-sidenav__rail` tab list and one `ui-sidenav__panel` per section | 07 |
| Accordion | a `ui-sidenav__group` button with a nested `ui-sidenav__sub`, here in expanding mode | 08 |
| Glass rail | `nav.ui-sidenav-glass`; add `data-expanded` to start expanded | 09 |
| Drill-down | `ui-sidenav__levels` with a root and a sub-level list | 10 |
| Edge swipe | an overlay shell with `data-swipe` and a `ui-sidenav-shell__edge` | 11 |
| 3D stack | a push-back shell with `data-depth="3d"` | 12 |
| End drawer | an overlay shell with `data-side="end"` | 13 |
| Search | `data-ui-sidenav-filter` on a search field in the menu | 14 |
| Liquid rail | `nav.ui-sidenav-liquid` | 15 |

The same reel also showed a full-screen menu and a workspace switcher. They are already covered by Full-screen in [[mobile-navigation]] and by Two-level (07) here.

## Accessibility {#accessibility}

- The toggle has `aria-controls` and `aria-expanded`, and its label switches between "Open menu" and "Close menu".
- On open, focus moves to the current link (or the first one); <kbd>Escape</kbd> or a click on the page closes the menu and returns focus to the toggle.
- While a covering menu (overlay, push, push back, floating, or the opened icon rail) is open, the page behind is `inert`, so keyboard and screen-reader users stay in the menu.
- In the icon rail, labels are visually hidden but still read out; in two-level mode the rail is an ARIA tab list with arrow-key navigation.
- Accordion buttons expose their state with `aria-expanded`; the current page uses `aria-current="page"`.
- In a drill-down, the level that is not shown is `inert`, focus moves to the first item of the new level, and going back returns focus to the button that opened it.
- Edge swipe is an extra: the menu button opens the same menu, so nobody has to drag (WCAG 2.5.7, Dragging Movements).
- The search field has a label, and the "No matches" line is a status message, so screen readers hear it.
- The liquid rail's links have visually hidden labels, so they are read as "Home, current page".
- All slide and scale motion uses `--ui-duration`, so it is removed with `prefers-reduced-motion`.
- In the glass rail, links stay real links with text, so screen readers read "Dashboard, current page" whether the rail is collapsed or expanded; the visual tooltip is the same text.
- The glass rail toggle has `aria-expanded` and an `aria-label` that changes between "Expand sidebar" and "Collapse sidebar".
- Glass rail dots are decorative; put the count or "new" in the label text.
- Glass surfaces lower contrast. Keep busy backdrops soft behind the rail. It falls back to a solid surface where `backdrop-filter` is not supported.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Disclosure navigation menu example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)
- [WAI-ARIA Authoring Practices: Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [WCAG 2.2: Understanding Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- [Material Design 3: Navigation drawer](https://m3.material.io/components/navigation-drawer/guidelines)
- [MDN: backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter)
- [WCAG 2.2: Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [clevr_ai: Frosted glass sidebar UI](https://www.instagram.com/clevr_ai/)
