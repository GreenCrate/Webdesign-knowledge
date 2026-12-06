---
title: Card
type: component
status: stable
summary: A surface that groups an image, title, text and actions about one thing, with an optional whole-card link.
tags: [card, surface, content]
related: [button, stack]
requires: [button]
specs:
  Element: <article>
  Base class: ui-card
  Parts: __media, __body, __title, __text, __actions
  Variants: --link (whole card clickable), --flat
  JavaScript: None
previewHeight: 420
updated: 2026-12-06
---
## Usage {#usage}

Use a card for one item in a collection: a product, an article, a project. Put cards in a grid or a [[stack]]. Keep the title short and the text to two or three lines.

If the whole card should open one page, add `ui-card--link` and put the link on the title. A pseudo-element stretches the link over the card, so there is only one link to tab to and screen readers hear the title as its name. Buttons from [[button]] can go in `__actions` on normal cards.

## Variants {#variants}

```html preview "Whole-card link"
<article class="ui-card ui-card--link" style="max-width:300px">
  <div class="ui-card__body">
    <h3 class="ui-card__title"><a href="#">Design tokens</a></h3>
    <p class="ui-card__text">Colours, spacing and type shared by every component.</p>
  </div>
</article>
```

```html preview "Flat, no media"
<article class="ui-card ui-card--flat" style="max-width:300px">
  <div class="ui-card__body">
    <p class="ui-card__eyebrow">Release</p>
    <h3 class="ui-card__title">Version 1.2</h3>
    <p class="ui-card__text">Adds tabs and dialog. No breaking changes.</p>
  </div>
</article>
```

## Accessibility {#accessibility}

- Use a real heading for the title, at the level that fits the page outline.
- In a link card, keep exactly one link (on the title). Do not put other links or buttons inside it; they would sit under the stretched link.
- Decorative images get `alt=""`; images that carry information need real alt text.
