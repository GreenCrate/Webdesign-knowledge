---
title: Skeleton
type: component
status: beta
summary: Grey placeholder shapes for text, avatars, cards, lists and media, with a soft shimmer while content loads.
useWhen: "Content with a known layout that takes more than about a second to load: feeds, card grids, profiles."
avoidWhen: "Short waits, actions such as saving, or results whose shape is unknown (use a spinner)."
tags: [skeleton, loading, placeholder, shimmer, aria-busy]
related: [spinner, cards, alert]
specs:
  Element: <span class="ui-skeleton"> inside a container with aria-busy="true"
  Base class: ui-skeleton
  Shapes: --line, --title, --avatar, --media, --button
  Layouts: ui-skeleton-text, ui-skeleton-row, ui-skeleton-card, ui-skeleton-list
  Sizing: --w (width), --s (avatar size), --ratio (media)
  JavaScript: None
  Keyboard: None (not focusable)
  Reduced motion: Static, no shimmer
layout: padded
previewHeight: 520
updated: 2026-12-06
---
## Usage {#usage}

Use a skeleton when the layout of the coming content is known and it takes more than about a second to load: a feed, a card grid or a profile. It shows the shape of the page early, so the switch to real content does not jump. For a short wait or an action with no known layout, use a [[spinner]] instead.

Build the placeholder from the shapes. Lines are pill-shaped and take `--w` for their width, avatars take `--s` for their size, and media take `--ratio`. `ui-skeleton-text` stacks lines and shortens the last one, `ui-skeleton-row` puts an avatar beside text, and `ui-skeleton-card` mirrors a [[cards|card]]: full-width media, a 24 px edge and smaller gaps inside. Match the real layout closely and keep the count realistic: three to five list rows, not twenty.

The colour is the text colour at 9% over whatever is behind it, and the shimmer is the surface colour, so skeletons fit every palette, theme and mode, including glass. When the data arrives, swap the skeleton for the content and add `ui-skeleton-loaded` to the content to fade it in.

## Variants {#variants}

```html preview height=150 "Text and profile"
<div class="ui-skeleton-group" aria-busy="true" style="max-width:420px">
  <span class="ui-visually-hidden" role="status">Loading profile…</span>
  <div class="ui-skeleton-row" aria-hidden="true">
    <span class="ui-skeleton ui-skeleton--avatar" style="--s:56px"></span>
    <div class="ui-skeleton-text"><span class="ui-skeleton ui-skeleton--title" style="--w:50%"></span><span class="ui-skeleton ui-skeleton--line" style="--w:30%"></span></div>
  </div>
  <div class="ui-skeleton-text" aria-hidden="true"><span class="ui-skeleton ui-skeleton--line"></span><span class="ui-skeleton ui-skeleton--line"></span><span class="ui-skeleton ui-skeleton--line"></span></div>
</div>
```

```html preview height=200 "Media grid"
<div aria-busy="true" style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--ui-space-3);max-width:520px">
  <span class="ui-visually-hidden" role="status">Loading photos…</span>
  <span class="ui-skeleton ui-skeleton--media" style="--ratio:1" aria-hidden="true"></span>
  <span class="ui-skeleton ui-skeleton--media" style="--ratio:1" aria-hidden="true"></span>
  <span class="ui-skeleton ui-skeleton--media" style="--ratio:1" aria-hidden="true"></span>
  <span class="ui-skeleton ui-skeleton--media" style="--ratio:1" aria-hidden="true"></span>
  <span class="ui-skeleton ui-skeleton--media" style="--ratio:1" aria-hidden="true"></span>
  <span class="ui-skeleton ui-skeleton--media" style="--ratio:1" aria-hidden="true"></span>
</div>
```

## Accessibility {#accessibility}

- Put `aria-busy="true"` on the region that is loading and remove it when the content is in. Assistive technology may wait to read a busy region until it is done.
- Hide the shapes from screen readers with `aria-hidden="true"`. Add one short message in a `role="status"` element (`ui-visually-hidden` hides it visually), such as "Loading articles…". Do not let every placeholder announce itself.
- When loading finishes, the new content is enough. Announce only if something failed, or if the result is not visible where focus is.
- With `prefers-reduced-motion`, the shimmer stops and the shapes stay still. In forced-colours mode they use the system's grey text colour, so they stay visible.
- Do not keep a skeleton up forever. After a timeout, show an error with a retry in an [[alert]].

## Sources {#sources}

- [WAI-ARIA 1.2: aria-busy](https://www.w3.org/TR/wai-aria-1.2/#aria-busy)
- [Nielsen Norman Group: Skeleton screens 101](https://www.nngroup.com/articles/skeleton-screens/)
