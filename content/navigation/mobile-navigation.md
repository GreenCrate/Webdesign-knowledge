---
title: Mobile navigation
type: component
status: beta
summary: Eight navigation patterns for phone screens: tab bar, drawer, floating pill, swiping top tabs, bottom sheet, speed dial, full-screen menu and command search.
useWhen: "Navigation on phone-sized screens: a tab bar for three to five main destinations, a drawer or full-screen menu for more."
avoidWhen: "Desktop layouts with room for a sidebar (use side navigation) or switching views inside one page (use tabs)."
tags: [navigation, mobile, tab-bar, drawer, bottom-sheet, fab, speed-dial, menu, search]
related: [side-navigation, command-palette, pagination]
specs:
  Element: <nav> or panel inside a ui-phone screen
  Base class: ui-phone (screen), ui-mnav-* per pattern
  Tab bar and pill: ui-mnav-tabbar, ui-mnav-pill (data-ui-mnav-tabs)
  Overlays: data-ui-mnav-overlay with a ui-mnav__panel, data-ui-mnav-toggle and ui-mnav__scrim
  Top tabs: data-ui-mnav-toptabs, ui-mnav-seg + ui-mnav-panes
  Search: data-ui-mnav-search, ui-mnav-search + ui-mnav-results
  JavaScript: mobile-navigation.js (tab bars, overlays, top tabs, search)
  Hook: data-ui-mnav-tabs, data-ui-mnav-overlay, data-ui-mnav-toptabs, data-ui-mnav-search
  Keyboard: Escape closes overlays; arrow keys, Home and End in top tabs
  Reduced motion: Instant slides and staggers
layout: padded
previewHeight: 1180
credit: Idea from an "8 mobile navigation patterns" UI post; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Pick the pattern by how many destinations there are and how often people switch between them. Every pattern sits in a `ui-phone` screen: a positioned grid with a top bar (`ui-phone__bar`) and a scrolling body (`ui-phone__body`). In the previews it is drawn as a phone. On a real phone it is the page itself, and the tab bar, pill, sheet and dial sit at the bottom of the viewport with `position: fixed` and `padding-bottom: env(safe-area-inset-bottom)`.

## Variants {#variants}

| Variant | Use it for | Classes |
| --- | --- | --- |
| Tab bar | 3–5 top-level places people switch between often | `ui-mnav-tabbar` |
| Drawer | Many places, or ones people rarely visit | `ui-mnav-drawer` (see also [[side-navigation]]) |
| Floating pill | A tab bar that lets content run edge to edge | `ui-mnav-pill` |
| Top tabs | Two to four views of the same content, swiped sideways | `ui-mnav-seg` + `ui-mnav-panes` |
| Bottom sheet | Actions on the current item | `ui-mnav-sheet` |
| Speed dial | Two to four ways to create something | `ui-mnav-dial` |
| Full-screen menu | Small sites with a few big sections | `ui-mnav-full` |
| Command search | Jumping anywhere by typing | `ui-mnav-search` + `ui-mnav-results` (see also [[command-palette]]) |

**Tab bar and floating pill.** Put the buttons in a `<nav>` with `data-ui-mnav-tabs`. The current one carries `aria-current="page"`, and the pill's highlight slides to it. In a real app these are links. An element with `data-ui-mnav-title` shows the current name.

**Drawer, bottom sheet, speed dial and full-screen menu.** These share one overlay pattern. The root (here the `ui-phone`) gets `data-ui-mnav-overlay`, and the hidden part gets `ui-mnav__panel`. The button that opens it carries `data-ui-mnav-toggle`, `aria-expanded` and `aria-controls`. A close button uses `data-ui-mnav-toggle="close"`, and an optional `ui-mnav__scrim` closes it on tap. Add `data-open` to start open. Choosing an item closes the overlay.

**Top tabs.** The panes are a native scroll-snap track, so swiping works without the script. The script keeps the segmented control in sync with the scroll position, both ways.

**Command search.** It filters the list as you type and bolds the match. For a site-wide palette opened with <kbd>⌘</kbd> <kbd>K</kbd>, use [[command-palette]].

## Accessibility {#accessibility}

- Targets are at least 40 px, and the tab bar items are full-height buttons with visible labels. The pill's icon buttons have an `aria-label` each.
- Overlays move focus to their first item when they open. <kbd>Escape</kbd>, the scrim or choosing an item closes them, and focus returns to the button that opened them. Closed panels are `inert`, so they can't be reached by keyboard or screen reader.
- Top tabs use `role="tablist"`, `tab` and `tabpanel`. The arrow keys, <kbd>Home</kbd> and <kbd>End</kbd> move between tabs.
- Search results announce their count through a `role="status"` element.
- Under `prefers-reduced-motion`, every slide and stagger becomes an instant change.

## Sources {#sources}

- [Material Design 3: Navigation bar](https://m3.material.io/components/navigation-bar/guidelines)
- [Apple Human Interface Guidelines: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- [WAI-ARIA Authoring Practices: Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [WCAG 2.2: Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
