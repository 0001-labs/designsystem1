---
title: Content carousel
description: "Slides side by side that snap sideways, one to a stop, with page dots and optional buttons; or a strip of slides of their own width that can run to the window's edges, loop and move on by itself."
---

A carousel shows one thing several ways in the space of one: tall cards side by side, one in view and the next cut at the edge, or one slide at a time across the whole width. The slides snap sideways, one to a stop, under a finger, a trackpad or the keyboard, and a row of [page dots](/2-core/progress/#dots) one square below, centred, says which slide you are on and takes you to any other. Previous and next buttons can stand beside the dots.

With `slide-width="auto"` it is a strip: [cards](/2-core/card/) of their own widths, tall ones and wide ones, a few in view and the next cut at the edge, each stopping at the strip's start. A strip can run on past its column to the window's edge while its first card keeps to the column, loop without an end, and, when asked, move on by itself.

Everything a carousel holds is in the page and reachable without it: never put the only copy of something important in a slide.

## Design examples

<doc-component-example example="carousel-quotes"></doc-component-example>

These examples use real photographs. [Photo credits](/start-here/examples/#photo-credits).

## Try it

<doc-component-example example="carousel"></doc-component-example>

<doc-component-example example="carousel-full"></doc-component-example>

## Use it

```html
<ds-carousel label="Places" literal slide-width="12" buttons>
  <img src="/photos/forest.jpg" alt="A sunlit forest path" style="aspect-ratio:4 / 3">
  <img src="/photos/lake.jpg" alt="Mountains reflected in a lake" style="aspect-ratio:4 / 3">
</ds-carousel>
```

Each element inside is a slide. Name the carousel for what the slides show with `label`, a translation key or, with `literal`, the words as written.

| Width | Slides |
| --- | --- |
| No `slide-width` | The carousel's own width, one at a time. |
| `slide-width="12"` | Twelve squares each, as many in view as fit; the next one is cut at the edge. |
| `slide-width="auto"` | Each slide as wide as it is: a strip of cards to browse. |

`gap` sets the squares between slides, one by default and `0` for none. A slide is as tall as the tallest one.

```js
carousel.addEventListener("change", event => {
  console.log(event.detail.index); // the slide a person moved to
});
carousel.current = 2; // goes there, smoothly unless the reader asks for less motion
```

`change` fires when a person moves to another slide: by swiping, scrolling, a dot or a button. Setting `current`, or calling `goTo()`, `next()` or `previous()`, moves the carousel without firing it.

## A strip

<doc-component-example example="slide"></doc-component-example>

<doc-component-example example="slide-loop" compact></doc-component-example>

```html
<ds-carousel label="Work" slide-width="auto" no-dots bleed="end" buttons>
  <ds-card href="/lists" tone="sharp" width="14" height="22" media="center">…</ds-card>
  <ds-card href="/portal" tone="ink" width="28" height="22" media="bleed">…</ds-card>
  <ds-card href="/money" tone="apple" width="14" height="22" media="center">…</ds-card>
</ds-carousel>
```

| Option | What it does |
| --- | --- |
| `bleed` | `none` (the default) keeps the strip in its box. `end` runs it on to the window's end edge, the first card still on the box's start, so nothing stands before the column. `both` runs it to both edges; cards slide out past the column's start. |
| `loop` | Holds the slides three times over, so the strip has no end either way. The copies are hidden from assistive technology and never focused. A looping carousel draws no dots. |
| `autoplay` | Moves on a slide at a time by itself: empty for every five seconds, or a number of milliseconds (at least 1000). Without `loop` it goes back to the first slide after the last. See [Autoplay](#autoplay). |
| `free` | Slides freely, without stopping at slides. |

`bleed`, `loop` and `autoplay` are read when the element first draws; put a new element in its place to change them.

## Accessibility

- The element is a region described as a carousel and named by `label`. Each slide is a group described as a slide and labelled "2 of 5", unless the page labels it.
- The dots are a group of buttons, the current one marked `aria-current`; the arrow keys, Home and End move between them. The buttons are named "Previous slide" and "Next slide" and stop at the ends.
- When the slide in view changes, a hidden live region says "3 of 5" politely.
- The track is an ordinary scroller: swiping and trackpads move it, and so do the arrow keys where the browser lets a scroller take focus.
- With reduced motion, a dot or a button jumps to its slide at once and the dots do not grow.
- Previous and next point back and on along the reading direction, right to left too.

All the words are the shared words, in every language.

## Autoplay

A carousel moves on by itself only when asked to, with `autoplay`. Then it always shows a pause button (named "Pause", then "Play"), holds while the pointer is over it, a finger is on it or the keyboard is in it, holds while it is out of view or the page is hidden, and never moves for a reader who asks for reduced motion. That meets WCAG 2.2.2 (Pause, Stop, Hide). Use it for a strip that shows off, never for one that holds something a person must read or act on: a slide that leaves while someone reads it costs more than it shows.

## Constraints it keeps

See the [Content carousel reference](/3-unit/carousel-reference/) for API, measures and React.

<doc-constraint-list component="ds-carousel"></doc-constraint-list>
