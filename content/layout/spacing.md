---
title: Spacing
type: component
status: stable
summary: Five research-backed spacing principles, each with a live before and after, and the stack and cluster classes that apply them: a vertical stack and a wrapping row with even gaps.
useWhen: "Any layout: a column of blocks (stack) or a wrapping row of buttons, tags or toolbar items (cluster), and for choosing gap sizes."
avoidWhen: "Two-dimensional page grids, which need CSS grid."
tags: [spacing, layout, rhythm, grid, padding, touch-targets, principles, stack, cluster, flex, gap]
related: [cards, button]
specs:
  Element: Any container (<div>, <ul>, <section>)
  Base classes: ui-stack (column), ui-cluster (wrapping row)
  Modifiers: --tight, --loose, ui-cluster--between
  Gap: --ui-gap, default --ui-space-4 (16 px)
  Scale: 4 px base, 4, 8, 12, 16, 24, 32, 48, 64
  JavaScript: None
  Keyboard: None (layout only)
  Reduced motion: No motion
layout: padded
previewHeight: 380
updated: 2026-12-06
---
## Usage {#usage}

The principles below come with two small classes that put them into code. `ui-stack` puts its children in a column with an even gap. `ui-cluster` puts them in a row that wraps, which is right for groups of buttons, tags or toolbar items. Neither adds margins to the children, so they work around any component, such as a list of [[cards]].

Change the gap with the modifiers or set `--ui-gap` inline: `style="--ui-gap: var(--ui-space-6)"`. Nesting stacks is the normal way to build a page's vertical rhythm.

## Variants {#variants}

```html preview "Stack with a nested stack and a cluster"
<div class="ui-stack" style="width:min(420px, 100%)">
  <div class="ui-demo-box">Header</div>
  <div class="ui-stack ui-stack--tight">
    <div class="ui-demo-box">Item one</div>
    <div class="ui-demo-box">Item two</div>
  </div>
  <div class="ui-cluster">
    <div class="ui-demo-box">Tag</div>
    <div class="ui-demo-box">Another tag</div>
    <div class="ui-demo-box">Third</div>
  </div>
</div>
```

```html preview "Cluster with space between"
<div class="ui-cluster ui-cluster--between" style="padding:var(--ui-space-3);border:1px dashed var(--ui-color-border-strong);border-radius:var(--ui-radius)">
  <strong>Components</strong>
  <div class="ui-cluster ui-cluster--tight">
    <span class="ui-demo-box">Stable</span>
    <span class="ui-demo-box">Beta</span>
  </div>
</div>
```

## The principles {#principles}

| | Principle | Rule | Why it works |
| --- | --- | --- | --- |
| 1 | **One scale** | Take every gap from one 4 px-based scale (4, 8, 12, 16, 24, 32, 48, 64), never ad-hoc values. | A short scale keeps decisions quick and screens consistent. Carbon builds on multiples of 2, 4 and 8, and Material on 4 dp. |
| 2 | **Group by proximity** | Keep gaps inside a group clearly smaller than gaps between groups. | People read closeness as belonging together, and spacing can outweigh colour or shape. |
| 3 | **Align edges** | Content inside a container starts on one shared inset. | One inset gives the eye a single line to follow down the page. |
| 4 | **Consistent padding** | Match padding on opposite sides, and never make it smaller than the gaps inside. | When the frame is the largest space, the container reads as one object. Uneven padding looks like a mistake even at a few pixels. |
| 5 | **Target size** | Make targets at least 24 × 24 px, aim for 44 to 48 px on touch, and keep 8 px between them. | WCAG 2.2 AA asks for 24 × 24 CSS px or enough space around smaller targets (2.5.8), and AAA for 44 × 44 px (2.5.5). Apple recommends 44 pt, and Google 48 dp with 8 dp between targets. |

In code, take the values from the spacing tokens instead of typing pixels: `--ui-space-1` to `--ui-space-8` are 4, 8, 12, 16, 24, 32, 48 and 64 px. Use `gap` on flex and grid containers instead of margins on children. The [stack and cluster](#usage) classes do this for you.

## Before and after {#before-and-after}

Each example shows the same content twice: first with the principle broken, then with it applied. Pick a principle to see it on its own, or All to see them combined in one example.

```html preview height=300 "Spacing principles"
<div class="ui-principles" data-ui-principles>
  <div class="ui-principles__tabs" role="tablist" aria-label="Spacing principles">
    <button type="button" role="tab" id="sp-tab-all" aria-selected="true" aria-controls="sp-panel" data-ui-principle-show="all">All</button>
    <button type="button" role="tab" id="sp-tab-1" aria-selected="false" aria-controls="sp-panel" tabindex="-1" data-ui-principle-show="1">One scale</button>
    <button type="button" role="tab" id="sp-tab-2" aria-selected="false" aria-controls="sp-panel" tabindex="-1" data-ui-principle-show="2">Group by proximity</button>
    <button type="button" role="tab" id="sp-tab-3" aria-selected="false" aria-controls="sp-panel" tabindex="-1" data-ui-principle-show="3">Align edges</button>
    <button type="button" role="tab" id="sp-tab-4" aria-selected="false" aria-controls="sp-panel" tabindex="-1" data-ui-principle-show="4">Consistent padding</button>
    <button type="button" role="tab" id="sp-tab-5" aria-selected="false" aria-controls="sp-panel" tabindex="-1" data-ui-principle-show="5">Target size</button>
  </div>
  <div class="ui-principles__panel" id="sp-panel" role="tabpanel" aria-labelledby="sp-tab-all">
  <section class="ui-principles__item" data-ui-principle="all" aria-labelledby="sp-h-all">
    <h4 class="ui-principles__title" id="sp-h-all">All five principles together</h4>
    <p class="ui-demo-compare__note">The same profile card with every principle broken, then with every principle applied.</p>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <div class="ui-spacing-demo__frame ui-spacing-demo__frame--show-padding" style="padding: 9px 26px 19px 13px">
          <div class="ui-spacing-demo__row" style="gap: 11px"><span class="ui-spacing-demo__avatar"></span><p class="ui-spacing-demo__title">Team member</p></div>
          <p class="ui-spacing-demo__text" style="margin: 14px 0 0 9px">Product designer. Writes about layout and type.</p>
          <span class="ui-spacing-demo__btn" style="--_h: 20px; margin: 14px 0 0 4px">Follow</span>
          <span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 20px; margin-top: 2px">Message</span>
        </div>
        <p class="ui-demo-compare__note">Random gaps, the bio as far from the name as from the buttons, three different left edges, uneven padding and 20 px buttons 2 px apart.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <div class="ui-spacing-demo__frame ui-spacing-demo__frame--show-padding" style="padding: 16px; gap: 24px">
          <div style="display: grid; gap: 8px">
            <div class="ui-spacing-demo__row" style="gap: 16px"><span class="ui-spacing-demo__avatar"></span><p class="ui-spacing-demo__title">Team member</p></div>
            <p class="ui-spacing-demo__text">Product designer. Writes about layout and type.</p>
          </div>
          <div style="display: grid; gap: 8px">
            <span class="ui-spacing-demo__btn">Follow</span>
            <span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet">Message</span>
          </div>
        </div>
        <p class="ui-demo-compare__note">Values from the scale, 8 px inside groups and 24 px between them, one left edge, even 16 px padding and 48 px buttons 8 px apart.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="1" aria-labelledby="sp-h-1">
    <h4 class="ui-principles__title" id="sp-h-1"><span>1</span>One scale</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <div class="ui-spacing-demo__frame" style="padding: 13px">
          <div class="ui-spacing-demo__row" style="gap: 11px"><span class="ui-spacing-demo__avatar"></span><p class="ui-spacing-demo__title">Team member</p></div>
          <p class="ui-spacing-demo__text" style="margin-top: 5px">Product designer. Writes about layout and type.</p>
          <span class="ui-spacing-demo__btn" style="margin-top: 22px">Follow</span>
          <span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="margin-top: 7px">Message</span>
        </div>
        <p class="ui-demo-compare__note">Gaps of 5, 11, 22 and 7 px, padding 13 px: nothing repeats, so it looks unsettled.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <div class="ui-spacing-demo__frame" style="padding: 16px">
          <div class="ui-spacing-demo__row" style="gap: 16px"><span class="ui-spacing-demo__avatar"></span><p class="ui-spacing-demo__title">Team member</p></div>
          <p class="ui-spacing-demo__text" style="margin-top: 8px">Product designer. Writes about layout and type.</p>
          <span class="ui-spacing-demo__btn" style="margin-top: 24px">Follow</span>
          <span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="margin-top: 8px">Message</span>
        </div>
        <p class="ui-demo-compare__note">Every value is on the scale: 16 px padding and gap, 8 px under the name, 24 px before the buttons.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="2" aria-labelledby="sp-h-2">
    <h4 class="ui-principles__title" id="sp-h-2"><span>2</span>Group by proximity</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <div class="ui-spacing-demo__frame" style="padding: 16px; gap: 16px">
          <div style="display: grid; gap: 16px"><span class="ui-spacing-demo__label">First name</span><span class="ui-spacing-demo__input"></span></div>
          <div style="display: grid; gap: 16px"><span class="ui-spacing-demo__label">Last name</span><span class="ui-spacing-demo__input"></span></div>
          <div style="display: grid; gap: 16px"><span class="ui-spacing-demo__label">Email</span><span class="ui-spacing-demo__input"></span></div>
        </div>
        <p class="ui-demo-compare__note">16 px everywhere: each label is as close to the field above as to its own.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <div class="ui-spacing-demo__frame" style="padding: 16px; gap: 24px">
          <div style="display: grid; gap: 8px"><span class="ui-spacing-demo__label">First name</span><span class="ui-spacing-demo__input"></span></div>
          <div style="display: grid; gap: 8px"><span class="ui-spacing-demo__label">Last name</span><span class="ui-spacing-demo__input"></span></div>
          <div style="display: grid; gap: 8px"><span class="ui-spacing-demo__label">Email</span><span class="ui-spacing-demo__input"></span></div>
        </div>
        <p class="ui-demo-compare__note">8 px between a label and its field, 24 px between pairs: the groups read at a glance.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="3" aria-labelledby="sp-h-3">
    <h4 class="ui-principles__title" id="sp-h-3"><span>3</span>Align edges</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <div class="ui-spacing-demo__frame" style="padding-block: 16px; gap: 8px; overflow: hidden">
          <span class="ui-spacing-demo__guide" style="--_x: 16px"></span>
          <p class="ui-spacing-demo__title" style="margin-left: 12px">Weekly report</p>
          <p class="ui-spacing-demo__text" style="margin-inline: 22px 16px">Sales rose 12% and returns fell for the third week.</p>
          <span class="ui-spacing-demo__btn" style="margin: 8px 16px 0 16px">Open report</span>
        </div>
        <p class="ui-demo-compare__note">The title starts at 12 px, the text at 22 px and the button at 16 px. The dashed line shows the edges don't agree.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <div class="ui-spacing-demo__frame" style="padding-block: 16px; gap: 8px; overflow: hidden">
          <span class="ui-spacing-demo__guide" style="--_x: 16px"></span>
          <p class="ui-spacing-demo__title" style="margin-left: 16px">Weekly report</p>
          <p class="ui-spacing-demo__text" style="margin-inline: 16px 16px">Sales rose 12% and returns fell for the third week.</p>
          <span class="ui-spacing-demo__btn" style="margin: 8px 16px 0 16px">Open report</span>
        </div>
        <p class="ui-demo-compare__note">Everything starts 16 px in, on the same line.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="4" aria-labelledby="sp-h-4">
    <h4 class="ui-principles__title" id="sp-h-4"><span>4</span>Consistent padding</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <div class="ui-spacing-demo__frame ui-spacing-demo__frame--show-padding" style="padding: 6px 24px 14px 8px; gap: 16px">
          <p class="ui-spacing-demo__title">Storage almost full</p>
          <p class="ui-spacing-demo__text">You have used 9.2 of 10 GB.</p>
        </div>
        <p class="ui-demo-compare__note">Padding of 6, 24, 14 and 8 px around a 16 px gap: the content looks pushed into a corner and too loose for its box.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <div class="ui-spacing-demo__frame ui-spacing-demo__frame--show-padding" style="padding: 16px; gap: 8px">
          <p class="ui-spacing-demo__title">Storage almost full</p>
          <p class="ui-spacing-demo__text">You have used 9.2 of 10 GB.</p>
        </div>
        <p class="ui-demo-compare__note">16 px on every side around an 8 px gap: the frame is the largest space, so the card reads as one unit.</p>
      </div>
    </div>
  </section>
  <section class="ui-principles__item" data-ui-principle="5" aria-labelledby="sp-h-5">
    <h4 class="ui-principles__title" id="sp-h-5"><span>5</span>Target size</h4>
    <div class="ui-demo-compare">
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--before">Before</span>
        <div class="ui-spacing-demo__frame" style="padding: 16px; gap: 8px">
          <span class="ui-spacing-demo__label">Format</span>
          <div class="ui-spacing-demo__row" style="gap: 2px"><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 20px; width: 20px; font-size: 11px">B</span><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 20px; width: 20px; font-size: 11px">I</span><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 20px; width: 20px; font-size: 11px">U</span><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 20px; width: 20px; font-size: 11px">S</span></div>
        </div>
        <p class="ui-demo-compare__note">20 px buttons, 2 px apart: below the WCAG 2.2 minimum, and easy to hit the wrong one.</p>
      </div>
      <div class="ui-demo-compare__side">
        <span class="ui-demo-compare__tag ui-demo-compare__tag--after">After</span>
        <div class="ui-spacing-demo__frame" style="padding: 16px; gap: 8px">
          <span class="ui-spacing-demo__label">Format</span>
          <div class="ui-spacing-demo__row" style="gap: 8px"><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 44px; width: 44px; font-size: 14px">B</span><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 44px; width: 44px; font-size: 14px">I</span><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 44px; width: 44px; font-size: 14px">U</span><span class="ui-spacing-demo__btn ui-spacing-demo__btn--quiet" style="--_h: 44px; width: 44px; font-size: 14px">S</span></div>
        </div>
        <p class="ui-demo-compare__note">44 px buttons, 8 px apart: comfortable for a fingertip and well above the 24 px minimum.</p>
      </div>
    </div>
  </section>
  </div>
</div>
```

## Accessibility {#accessibility}

- Layout classes change only the visual arrangement, never the reading order. Keep the source order the order people should read in.
- Do not use these to fake structure: a list of items is still a `<ul>`; put `ui-stack` on the `<ul>` itself.

## Sources {#sources}

- [WCAG 2.2: Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [Apple: UI design dos and don'ts (hit targets)](https://developer.apple.com/design/tips)
- [Google: Touch target size](https://support.google.com/accessibility/android/answer/7101858)
- [Material Design: Spacing methods](https://material.io/design/layout/spacing-methods.html)
- [Carbon: Spacing](https://carbondesignsystem.com/elements/spacing/overview/)
- [Nielsen Norman Group: Proximity principle in visual design](https://www.nngroup.com/articles/gestalt-proximity/)
