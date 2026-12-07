---
title: Pagination
type: component
status: beta
summary: Eight ways to move through content: carousel dots, stretching pill dots, a counter with arrows, story progress bars, load more, infinite scroll, a thumbnail strip and page numbers with ellipsis.
useWhen: "Moving through a set: dots or a counter for a few slides, load more or infinite scroll for feeds, page numbers when people jump around or share links."
avoidWhen: "Infinite scroll on pages with a footer people need, or page numbers for a handful of items that fit on one page."
tags: [pagination, carousel, pager, dots, stories, infinite-scroll, load-more, thumbnails]
related: [scroll-effects, cards]
specs:
  Element: <div role="region"> carousel, <nav> for page numbers
  Base classes: ui-carousel, ui-pager, ui-stories, ui-loadmore, ui-infinite, ui-pagination
  Carousel: ui-carousel with a scroll-snap ui-carousel__track
  Pagers: ui-pager--dots, --pill, --counter, --thumbs
  Stories: ui-stories, pause button and tap zones
  Lists: ui-loadmore, ui-infinite with role="feed"
  Page numbers: ui-pagination with data-ui-pages and data-ui-page
  JavaScript: pagination.js (pagers, stories, load more, infinite scroll, page numbers)
  Hook: data-ui-carousel, data-ui-stories, data-ui-loadmore, data-ui-infinite, data-ui-pagination
  Keyboard: Arrow keys scroll the carousels; pager buttons with Enter and Space
  Reduced motion: Stories start paused; instant scrolling
layout: padded
previewHeight: 1020
credit: Idea from a "8 pagination styles" mobile UI post; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Pick the pattern by how people move through the content: a pager for a handful of slides, load more or infinite scroll for a feed, and page numbers where people jump around and share links. All colours come from the theme tokens.

**Carousels.** Put the slides in a `ui-carousel__track` inside `<div class="ui-carousel" data-ui-carousel>`. The track is a native scroll-snap scroller, so swiping, trackpads and the arrow keys work without the script. The script keeps the pager in sync and adds clicks.

**Page numbers.** `<nav class="ui-pagination" data-ui-pagination data-ui-pages="20" data-ui-page="5" data-ui-href="/results?page={n}"><ol></ol></nav>`. On a server-rendered site the links simply navigate. `data-ui-pagination="demo"` re-renders in place and fires a `ui-page` event instead.

## Variants {#variants}

| Variant | Use it for | How |
| --- | --- | --- |
| Dots | A few slides of equal weight | `ui-pager--dots`: leave the pager empty and the script adds one button per slide |
| Pill | The same, with a clearer current slide | `ui-pager--pill`: like dots, and the current dot stretches |
| Counter | Many slides, where position matters | `ui-pager--counter`: buttons with `data-ui-carousel-prev` / `-next` and an `<output data-ui-carousel-count>` for "3 / 4". The buttons disable at the ends |
| Stories | Short, timed, full-screen content | `ui-stories` with `data-ui-stories`: bars fill over `data-ui-stories-duration` seconds. Tap the left third to go back and the rest to go forward, and press and hold to pause |
| Load more | Lists where people need the footer, or come back to the same place | `ui-loadmore`: render the first batch, put the button after the list, and reveal or fetch the next batch on click |
| Infinite scroll | Feeds that people browse instead of search | `ui-infinite`: the next batch loads when the status line at the end comes into view. Keep important links out of a footer that can never be reached |
| Thumbnails | Galleries, where the picture is the label | `ui-pager--thumbs`: one button per slide with `data-ui-carousel-to="0"` and the image (or `--_art`) as its background |
| Page numbers | Search results and tables | `ui-pagination`: shows the first and last page, the current page and its neighbours, with "…" for the gaps |

## Accessibility {#accessibility}

- Carousels are regions with `aria-roledescription="carousel"`, and each slide is labelled "2 of 4". Pager buttons say "Show slide 2 of 4" and mark the current one with `aria-current`. Dots have a 32 px hit area even though they look 8 px wide.
- The counter is a polite live region, so arrow presses announce "Slide 3 of 4".
- Stories pause while keyboard focus is inside them, on press and hold, and with a labelled pause button, which meets WCAG 2.2.2 for moving content. Under `prefers-reduced-motion` they start paused. Hidden stories are `inert`.
- Load more moves focus to the first new item and updates a status line ("Showing 8 of 12").
- The infinite list uses `role="feed"` with `aria-posinset`, `aria-setsize` and `aria-busy` while loading, and announces "Loading more" and "You're all caught up".
- Page numbers are real links in a labelled `<nav>`, with `aria-current="page"`. The "…" is hidden from screen readers, and disabled arrows are marked `aria-disabled`.

## Sources {#sources}

- [WAI-ARIA Authoring Practices: Carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/)
- [WAI-ARIA Authoring Practices: Feed pattern](https://www.w3.org/WAI/ARIA/apg/patterns/feed/)
- [WCAG 2.2: Understanding Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [Nielsen Norman Group: Infinite scrolling, when to use it and when to avoid it](https://www.nngroup.com/articles/infinite-scrolling-tips/)
