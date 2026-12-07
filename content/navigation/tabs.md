---
title: Tabs
type: component
status: beta
summary: Tabs with six indicator styles: sliding underline, floating pill, elastic indicator, expanding tab, segmented control and icon morph.
useWhen: "Switching between two to five views of the same thing that matter equally: Overview, Activity, Reports."
avoidWhen: "Navigation between pages (use links in a nav), steps that must happen in order, or more views than fit in one row."
tags: [tabs, tablist, segmented-control, navigation, indicator, animation]
related: [side-navigation, mobile-navigation]
specs:
  Element: <div role="tablist"> with <button role="tab"> and <div role="tabpanel">
  Base class: ui-tabs
  Variants: data-style = underline, pill, elastic, expanding, segmented, morph
  Parts: __list, __tab, __label, __indicator (added by the script), __panel
  State: aria-selected="true" on the current tab
  JavaScript: tabs.js (tabs pattern, keyboard, moving indicator)
  Hook: data-ui-tabs
  Keyboard: ← → move and select; Home and End jump; Tab moves into the panel
  Reduced motion: The indicator jumps and labels appear without growing
layout: padded
previewHeight: 760
credit: Ideas from a "Tab components" post showing six tab styles; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use tabs to switch between views of the same thing, side by side in importance: Overview, Activity, Reports. Each tab is a `<button role="tab">` in a `role="tablist"`, pointing at its `role="tabpanel"` with `aria-controls`. Mark the current one with `aria-selected="true"` and pick a look with `data-style` on the `.ui-tabs` wrapper. The script adds one `ui-tabs__indicator` to the list and slides it to the selected tab, so the movement is the same in every style.

Keep tab labels short (one or two words) and keep their number small: two to five. For page-to-page navigation, use links in a `<nav>` instead, with `aria-current="page"`.

## Variants {#variants}

| Variant | `data-style` | Use it for |
| --- | --- | --- |
| Sliding underline | `underline` | Section tabs on web pages and settings |
| Floating pill | `pill` | Product navigation inside a card or toolbar |
| Elastic indicator | `elastic` | Playful tool tabs; the marker stretches towards the new tab, then catches up |
| Expanding tab | `expanding` | Compact icon bars; only the current tab shows its label (wrap it in `ui-tabs__label > span`) |
| Segmented control | `segmented` | Switching views of the same data: day, week, month |
| Icon morph | `morph` | Icon navigation; the current icon lifts and shows its label and a short bar |

**Elastic** moves the indicator's leading edge faster than its trailing edge, the same idea as the liquid rail in [[side-navigation]].

## Accessibility {#accessibility}

- It follows the WAI-ARIA tabs pattern: only the selected tab is in the tab order, <kbd>←</kbd> and <kbd>→</kbd> move and select, <kbd>Home</kbd> and <kbd>End</kbd> jump, and <kbd>Tab</kbd> moves into the panel.
- In the expanding and icon morph styles the hidden labels stay in the markup, so every tab has a name ("Insights, tab, 3 of 4") even when only its icon shows.
- The selected tab is shown by text colour as well as by the indicator, and in forced colours mode by an outline.
- With `prefers-reduced-motion`, the indicator jumps to the new tab and labels appear without growing.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [NN/g: Tabs, used right](https://www.nngroup.com/articles/tabs-used-right/)
- [Apple Human Interface Guidelines: Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)
