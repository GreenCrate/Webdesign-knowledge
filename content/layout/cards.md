---
title: Cards
type: component
status: stable
summary: A card component (media, title, text, actions, optional whole-card link) and six principles for good cards, each with a live before and after.
useWhen: "One item in a collection, shown in a grid or list: a product, an article, a project."
avoidWhen: "Wrapping every section of a page in a box, long text, or dense comparable data (use a table)."
tags: [card, surface, content, spacing, hierarchy, radius, shadow, hover, principles]
related: [spacing, button, button-effects]
requires: [button]
specs:
  Element: <article>
  Base class: ui-card
  Parts: __media, __body, __eyebrow, __title, __text, __actions
  Variants: --link (whole card clickable), --flat
  Padding: 24 px, inner gaps smaller than the edge
  Radius: inner = outer − padding
  Depth: 1 px border + soft shadow
  Action: one full-width 48 px button, save as an icon
  Motion: 4 px hover lift over about 200 ms (link cards)
  JavaScript: None
  Keyboard: One link per link card (Tab)
  Reduced motion: No hover lift
previewHeight: 420
updated: 2026-12-06
---
## Usage {#usage}

Use a card for one item in a collection: a product, an article, a project. Put cards in a grid or a stack (see [[spacing]]). Keep the title short and the text to two or three lines.

If the whole card should open one page, add `ui-card--link` and put the link on the title. A pseudo-element stretches the link over the card, so there is only one link to tab to and screen readers hear the title as its name. Buttons from [[button]] can go in `__actions` on normal cards.

## Variants {#variants}

```html preview "Whole-card link"
<article class="ui-card ui-card--link" style="width:min(300px, 100%)">
  <div class="ui-card__body">
    <h3 class="ui-card__title"><a href="#">Design tokens</a></h3>
    <p class="ui-card__text">Colours, spacing and type shared by every component.</p>
  </div>
</article>
```

```html preview "Flat, no media"
<article class="ui-card ui-card--flat" style="width:min(300px, 100%)">
  <div class="ui-card__body">
    <p class="ui-card__eyebrow">Release</p>
    <h3 class="ui-card__title">Version 1.2</h3>
    <p class="ui-card__text">Adds new spacing tokens. No breaking changes.</p>
  </div>
</article>
```

## The principles {#principles}

| | Principle | Rule | Why it works |
| --- | --- | --- | --- |
| 1 | **Spacing** | Give the card 24 px padding and keep the gaps inside smaller than the edge. | When the edge is the largest space, the card reads as one object and its parts as groups inside it. |
| 2 | **Hierarchy** | Use three type sizes, with one loud element. On a product card that is the price. | Three sizes are enough for label, name and value, and a single loud element tells people where to look first. |
| 3 | **Radius** | Nest the corners: inner radius equals outer radius minus padding. | Equal radii on nested shapes pinch the gap at the corners. Subtracting the padding keeps the curves parallel. |
| 4 | **Depth** | A 1 px border for the edge and a soft shadow for lift. | A border carries the edge in every theme and in forced-colours mode, where shadows disappear. The shadow is only a hint of lift. |
| 5 | **Action** | One full-width 48 px button, with save as an icon. | One clear primary action is easier to choose than two equal ones, and 48 px suits a thumb. An icon is enough for a familiar secondary action when it has an accessible name ("Save Arc floor lamp"). |
| 6 | **Motion** | A 4 px lift on hover, over about 200 ms. | Small, quick motion confirms that the card responds without pulling attention. Under `prefers-reduced-motion` the lift is off. |

These build on [[spacing]]. In code: `padding: var(--ui-space-5)`, `border: 1px solid var(--ui-color-border)`, `border-radius: var(--ui-radius-lg)` on the card and `calc(var(--ui-radius-lg) - var(--ui-space-2))` on anything inset by 8 px.

## Before and after {#before-and-after}

Each example shows the same product card twice: first with the principle broken, then with it applied. Pick a principle to see it on its own, or All to see them combined in one example.

```html preview height=480 "Card principles"
<div class="ui-principles" data-ui-principles>
  <div class="ui-principles__tabs" role="tablist" aria-label="Card principles">
    <button type="button" role="tab" id="cp-tab-all" aria-selected="true" aria-controls="cp-panel" data-ui-principle-show="all">All</button>
    <button type="button" role="tab" id="cp-tab-1" aria-selected="false" aria-controls="cp-panel" tabindex="-1" data-ui-principle-show="1">Spacing</button>
    <button type="button" role="tab" id="cp-tab-2" aria-selected="false" aria-controls="cp-panel" tabindex="-1" data-ui-principle-show="2">Hierarchy</button>
    <button type="button" role="tab" id="cp-tab-3" aria-selected="false" aria-controls="cp-panel" tabindex="-1" data-ui-principle-show="3">Radius</button>
    <button type="button" role="tab" id="cp-tab-4" aria-selected="false" aria-controls="cp-panel" tabindex="-1" data-ui-principle-show="4">Depth</button>
    <button type="button" role="tab" id="cp-tab-5" aria-selected="false" aria-controls="cp-panel" tabindex="-1" data-ui-principle-show="5">Action</button>
    <button type="button" role="tab" id="cp-tab-6" aria-selected="false" aria-controls="cp-panel" tabindex="-1" data-ui-principle-show="6">Motion</button>
  </div>
  <div class="ui-principles__panel" id="cp-panel" role="tabpanel" aria-labelledby="cp-tab-all">
  <section class="ui-principles__item" data-ui-principle="all" aria-labelledby="cp-h-all">
    <h4 class="ui-principles__title" id="cp-h-all">All six principles together</h4>
    <p class="ui-demo-compare__note">The same product card with every principle broken, then with every principle applied.</p>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <article class="ui-cardrule" style="--_pad:12px;--_gap:22px;--_r:20px;border-color:transparent;box-shadow:0 14px 34px color-mix(in srgb, var(--ui-color-shadow) 45%, transparent)">
          <div class="ui-cardrule__img" style="border-radius:20px"></div>
          <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow" style="font-size:15px;font-weight:700;color:var(--ui-color-accent)">LIGHTING</p><h4 class="ui-cardrule__title" style="font-size:19px">Arc floor lamp</h4><p class="ui-cardrule__meta" style="font-size:13px;font-weight:700;color:var(--ui-color-text)">Brushed brass · 180 cm</p></div>
          <p class="ui-cardrule__price" style="font-size:17px">€249</p>
          <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button" style="min-height:32px;font-size:12px">Add to cart</button><button class="ui-cardrule__btn ui-cardrule__btn--quiet" type="button" style="min-height:32px;font-size:12px">Save</button></div>
        </article>
        <p class="ui-demo-compare__note">Tight 12 px padding with loose gaps, five bold sizes, matching corners, a heavy shadow and no border, two small buttons, and no response on hover.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <article class="ui-cardrule ui-cardrule--lift">
          <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
          <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
          <p class="ui-cardrule__price">€249</p>
          <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
        </article>
        <p class="ui-demo-compare__note">24 px padding, three sizes with the price loudest, nested corners, a border with a soft shadow, one 48 px button with save as an icon, and a gentle 4 px lift on hover.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="1" aria-labelledby="cp-h-1">
    <h4 class="ui-principles__title" id="cp-h-1"><span>1</span>Spacing</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
          <article class="ui-cardrule" style="--_pad:12px;--_gap:22px;--_r:20px">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">12 px padding but 22 px gaps inside: the content looks loose inside a tight box.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">24 px padding, 16 px between blocks and 4 px inside the text group: the edge is the biggest space.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="2" aria-labelledby="cp-h-2">
    <h4 class="ui-principles__title" id="cp-h-2"><span>2</span>Hierarchy</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow" style="font-size:15px;font-weight:700;color:var(--ui-color-accent)">LIGHTING</p><h4 class="ui-cardrule__title" style="font-size:19px">Arc floor lamp</h4><p class="ui-cardrule__meta" style="font-size:13px;font-weight:700;color:var(--ui-color-text)">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price" style="font-size:17px">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">Five sizes, everything bold, and the category shouts as loudly as the price.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">Three sizes (12, 16 and 24 px) and one loud element: the price.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="3" aria-labelledby="cp-h-3">
    <h4 class="ui-principles__title" id="cp-h-3"><span>3</span>Radius</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
          <article class="ui-cardrule" style="--_pad:10px;--_r:20px">
            <div class="ui-cardrule__img" style="border-radius:20px"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">The image has the same 20 px corners as the card, so the gap between them is thicker at the corners.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
          <article class="ui-cardrule" style="--_pad:10px;--_r:20px">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">Inner radius = outer radius − padding: 20 − 10 = 10 px, so the gap is even all the way round.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="4" aria-labelledby="cp-h-4">
    <h4 class="ui-principles__title" id="cp-h-4"><span>4</span>Depth</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
          <article class="ui-cardrule" style="border-color:transparent;box-shadow:0 14px 34px color-mix(in srgb, var(--ui-color-shadow) 45%, transparent)">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">No border and a heavy dark shadow: the card floats and smudges the page.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">A 1 px border defines the edge; a soft, low-opacity shadow adds just a little lift.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="5" aria-labelledby="cp-h-5">
    <h4 class="ui-principles__title" id="cp-h-5"><span>5</span>Action</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button" style="min-height:32px;font-size:12px">Add to cart</button><button class="ui-cardrule__btn ui-cardrule__btn--quiet" type="button" style="min-height:32px;font-size:12px">Save</button></div>
          </article>
        <p class="ui-demo-compare__note">Two equal 32 px buttons compete, and both are small targets.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">One full-width 48 px button. Save becomes an icon on the image.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="6" aria-labelledby="cp-h-6">
    <h4 class="ui-principles__title" id="cp-h-6"><span>6</span>Motion</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
          <article class="ui-cardrule">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">Hover it: nothing moves, so nothing tells you the card responds.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
          <article class="ui-cardrule ui-cardrule--lift">
            <div class="ui-cardrule__img"><button class="ui-cardrule__save" type="button" aria-label="Save Arc floor lamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button></div>
            <div class="ui-cardrule__body"><p class="ui-cardrule__eyebrow">Lighting</p><h4 class="ui-cardrule__title">Arc floor lamp</h4><p class="ui-cardrule__meta">Brushed brass · 180 cm</p></div>
            <p class="ui-cardrule__price">€249</p>
            <div class="ui-cardrule__actions"><button class="ui-cardrule__btn" type="button">Add to cart</button></div>
          </article>
        <p class="ui-demo-compare__note">Hover it: a 4 px lift over 200 ms, and the shadow deepens a little.</p>
      </div>
    </div>
  </section>
  </div>
</div>
```

## Accessibility {#accessibility}

- Use a real heading for the title, at the level that fits the page outline.
- In a link card, keep exactly one link (on the title). Do not put other links or buttons inside it; they would sit under the stretched link.
- Decorative images get `alt=""`; images that carry information need real alt text.

## Sources {#sources}

- [Nielsen Norman Group: Cards, UI-component definition](https://www.nngroup.com/articles/cards-component/)
- [Material Design 3: Cards](https://m3.material.io/components/cards/guidelines)
- [WCAG 2.2: Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [MDN: forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors)
