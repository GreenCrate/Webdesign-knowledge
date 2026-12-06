---
title: Glass sidebar
type: component
status: beta
summary: A floating frosted-glass icon rail with tooltips, notification dots, an active marker and an expand toggle that reveals labels.
tags: [sidebar, navigation, glass, frosted, icon-rail, tooltip]
related: [side-navigation, reef-glass]
specs:
  Element: <nav> with a list of links
  Base class: ui-glass-sidebar
  States: collapsed (default), expanded (data-expanded)
  Parts: __brand, __toggle, __link, __label, __dot, __divider, __avatar
  JavaScript: Small (glass-sidebar.js, toggle + active item)
  Hook: data-ui-glass-sidebar
  Keyboard: Tab through links; labels show on focus
layout: fullscreen
previewHeight: 640
source: https://www.instagram.com/clevr_ai/
credit: Idea from a "Frosted glass sidebar UI" reel by clevr_ai; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Use it as the main navigation of an app shell that has a rich background: a photo, video or a gradient such as [[reef-glass]]. The rail floats over the content with a blurred, translucent surface.

Every link carries its text in `ui-glass-sidebar__label`. While collapsed, the label shows as a tooltip on hover and keyboard focus; when expanded (the round chevron button, or `data-expanded` on the `<nav>`), labels show inline. Mark the current page with `aria-current="page"`; the script moves it when a link is clicked, which is handy for single-page apps.

Add `<span class="ui-glass-sidebar__dot"></span>` inside a link for an unread indicator and describe it in the label ("Inbox, 3 new").

For a plain, non-glass sidebar with more open styles, see [[side-navigation]].

## Variants {#variants}

```html preview height=420 "Expanded"
<div style="position:relative;height:380px;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 70% 30%,#2dd4a3,transparent 40%),radial-gradient(circle at 20% 80%,#562ea4,transparent 45%),#10221c">
  <nav class="ui-glass-sidebar" data-ui-glass-sidebar data-expanded aria-label="Main" style="position:absolute;left:16px;top:16px;bottom:16px">
    <a class="ui-glass-sidebar__brand" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z"/></svg><span class="ui-glass-sidebar__label">Studio</span></a>
    <button class="ui-glass-sidebar__toggle" type="button" aria-expanded="true" aria-label="Collapse sidebar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 7 5 5-5 5"/></svg></button>
    <ul class="ui-glass-sidebar__list">
      <li><a class="ui-glass-sidebar__link" href="#" aria-current="page"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg><span class="ui-glass-sidebar__label">Dashboard</span></a></li>
      <li><a class="ui-glass-sidebar__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18V9M10 18V5M15 18v-6M20 18v-9M3 20h18"/></svg><span class="ui-glass-sidebar__label">Analytics</span></a></li>
      <li><a class="ui-glass-sidebar__link" href="#"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg><span class="ui-glass-sidebar__label">Settings</span></a></li>
    </ul>
  </nav>
</div>
```

## Accessibility {#accessibility}

- Links stay real links with text, so screen readers read "Dashboard, current page" whether the rail is collapsed or expanded; the visual tooltip is the same text.
- The toggle has `aria-expanded` and an `aria-label` that changes between "Expand sidebar" and "Collapse sidebar".
- Dots are decorative; put the count or "new" in the label text.
- Glass surfaces lower contrast. The rail uses a dark tint with white text so it stays readable over bright backgrounds, and falls back to a solid surface where `backdrop-filter` is not supported.
- Motion respects `prefers-reduced-motion` through the `--ui-duration` token.
