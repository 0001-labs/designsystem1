---
title: Scaling
description: How large a square is on each screen, and how a person or a product changes it.
---

Every measure in Design system 1 is a number of squares. A square is 20px multiplied by `--ds-sf`, which is set as soon as the first module loads. There is nothing to turn on. Press G five times to see the grid, and repeat or press Escape to hide it.

## Square size

Choose how large a square is. Text, rows, gaps and controls all follow it.

<doc-square-size></doc-square-size>

| Square | Default text | Across a 1440px window | Across a phone |
| --- | --- | --- | --- |
| 16px | 11.2px | 90 squares | 18 squares |
| 20px, the default | 14px | 72 squares | 14 squares |
| 24px | 16.8px | 60 squares | 12 squares |
| 28px | 19.6px | 51 squares | 10 squares |

The browser remembers the choice for this site. A product sets its own default with `startScaling({ square: 24 })`, and a reader's choice comes first.

```ts
import { getSquareSize, setSquareSize } from '@0001-labs/design-system-1/ds1/1-root/scaling';

setSquareSize(28);
getSquareSize(); // 28
```

The rest of this page describes the 20px square.

<span id="desktop-aligned"></span>
## On a computer

The window is always a whole number of squares wide, and rows start at its top edge. A 1447px window holds 72 squares of 20.097px. Any height left below the last whole row is less than one square.

| Property | What it holds |
| --- | --- |
| `--ds-sf` | The scale. |
| `--ds-grid-columns`, `--ds-grid-rows` | Whole squares across and down. |
| `--ds-grid-bottom` | Space below the last whole row, in pixels. |

Resize the [example](/examples/desktop-aligned/) to watch it, or see [pictures and captions on whole squares](/examples/desktop-aligned-grids/).

## On a phone or a tablet

A phone is fourteen squares wide. The scale is the page's width over 280, so a wider phone draws the same page larger. It stops at 2, from 560px across, where a tablet gains squares instead.

| Screen | `--ds-sf` | A square | 14px type | Squares across |
| --- | --- | --- | --- | --- |
| 375px | 1.339 | 26.79px | 18.75px | 14 |
| 402px | 1.436 | 28.71px | 20.1px | 14 |
| 768px | 2 | 40px | 28px | 19.2 |

A mobile browser counts as a phone or a tablet, and so does a touch screen whose shorter side is at most 820px. The root then gets `data-mobile`. [Device](/1-root/device/) tells the two apart. Media queries still read CSS pixels.

## Writing lengths

Write lengths in `--ds-unit` or as `calc(Npx * var(--ds-sf))`. Only a hairline stays `1px`. Use `[data-mobile]` for the few rules that differ on a touch screen.

A centred column keeps its edges on the grid when it is an even number of squares:

```css
main {
  --column: min(
    calc(28 * var(--ds-unit)),
    calc(2 * round(down, (100% - 2 * var(--ds-unit)) / 2, var(--ds-unit)))
  );
  padding-inline: calc((100% - var(--column)) / 2 - var(--ds-page-bleed));
}
```

`--ds-page-bleed` lets the words stand 4px past the column on a phone. [View layout](/4-page/page/) reads the same token.

## Options

[Installation](/getting-started/installation/) sets the scale for every page. A page that needs only the scale can import the module alone and pass options to `startScaling(options)`, which returns a function that clears them. `applyScaling(options)` measures once.

| Option | Default | What it does |
| --- | --- | --- |
| `square` | 20 | The [square size](#square-size) for a reader who has chosen none. |
| `columns` | nearest fit | `"even"` puts a grid line at the centre of a desktop window. |
| `leftover` | `"bottom"` | The edge that takes the height left after the whole rows. |
| `snap` | none | On phones and surfaces, `"layout"` rounds to a 1/64px step and `"pixel"` down to a device pixel. |
| `baseWidth`, `minScale`, `maxScale` | 280, 0.75, 2 | Width and limits for phones and surfaces. |
| `mode` | `"auto"` | `"fixed"` keeps a phone or surface at 1. |
| `root` | document root | The element that receives the scale. |
| `surface` | none | Measures a surface by its own width. |

## A surface with a scale of its own

A phone drawn on a page scales to its own width rather than the window's:

```ts
startScaling({ surface: true, snap: 'pixel' });
```

```html
<div class="phone" data-ds-surface>…</div>
```

Components inside follow the surface, and the page keeps its own scale. Give the surface a width that does not depend on `--ds-sf`. A phone in a [Device bezel](/extensions/viskit/#device-bezels) already does this.
