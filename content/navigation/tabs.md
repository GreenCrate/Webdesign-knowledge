---
title: Tabs
type: component
status: stable
summary: Switch between related panels in the same place, with the full ARIA tabs pattern and arrow-key navigation.
tags: [tabs, navigation, aria, keyboard]
related: [card]
specs:
  Element: role=tablist / tab / tabpanel
  Base class: ui-tabs
  Variants: --pills
  JavaScript: Required (tabs.js, 1 KB)
  Hook: data-ui-tabs
  Keyboard: ← → Home End
  ARIA pattern: WAI-ARIA APG Tabs (automatic activation)
layout: padded
previewHeight: 240
updated: 2026-12-06
---
## Usage {#usage}

Put `data-ui-tabs` on the wrapper. Each `role="tab"` button points at its panel with `aria-controls`, and each panel points back with `aria-labelledby`. Give the first tab `aria-selected="true"` and hide the other panels with the `hidden` attribute, so the markup is correct before the script runs.

The script finds every `[data-ui-tabs]` on the page, so several tab sets can live side by side. Use tabs for switching views inside a page; if each tab is its own page, use links in a navigation bar instead.

## Variants {#variants}

```html preview "Pills"
<div class="ui-tabs ui-tabs--pills" data-ui-tabs>
  <div class="ui-tabs__list" role="tablist" aria-label="Billing period">
    <button class="ui-tabs__tab" role="tab" id="p-m" aria-controls="p-m-panel" aria-selected="true">Monthly</button>
    <button class="ui-tabs__tab" role="tab" id="p-y" aria-controls="p-y-panel" aria-selected="false" tabindex="-1">Yearly</button>
  </div>
  <div class="ui-tabs__panel" role="tabpanel" id="p-m-panel" aria-labelledby="p-m" tabindex="0">€12 per month, cancel any time.</div>
  <div class="ui-tabs__panel" role="tabpanel" id="p-y-panel" aria-labelledby="p-y" tabindex="0" hidden>€120 per year, two months free.</div>
</div>
```

## Accessibility {#accessibility}

- Only the selected tab is in the tab order (`tabindex="0"`); the others have `tabindex="-1"`. <kbd>Tab</kbd> moves from the tab list into the panel.
- <kbd>←</kbd> and <kbd>→</kbd> move between tabs and select them, <kbd>Home</kbd> and <kbd>End</kbd> jump to the first and last.
- Give the tab list an `aria-label` that names what is being switched.
- Panels have `tabindex="0"` so keyboard users can reach panels without focusable content.
