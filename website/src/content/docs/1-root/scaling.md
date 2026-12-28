---
title: Scaling
description: The page's scale, --ds-sf, for phones and tablets, Desktop aligned for a computer, put on before the first paint
---

Every measure in Design system 1 is a number of squares multiplied by `--ds-sf`. Design system 1 sets the scale as soon as its module loads. Press G five times to see the grid. Repeat to hide it or press Escape.

## Square size

Choose how large a square is. Text, rows, gaps and controls all follow it.

<doc-square-size></doc-square-size>

The sizes are a fifth of a square apart, so every step changes the page by the same amount.

| Square | Default text | Across a 1440px window | Across a phone |
| --- | --- | --- | --- |
| 16px | 11.2px | 90 squares | 18 squares |
| 20px, the default | 14px | 72 squares | 14 squares |
| 24px | 16.8px | 60 squares | 12 squares |
| 28px | 19.6px | 51 squares | 10 squares |

The browser remembers the choice for this site. A product sets its own default with `startScaling({ square: 24 })`, and a reader's choice comes first. From code:

```ts
import { getSquareSize, setSquareSize } from '@0001-labs/design-system-1/ds1/1-root/scaling';

setSquareSize(28);
getSquareSize(); // 28
```

The size changes `--ds-sf`, and `--ds-1` stays 20px. Lengths written in squares or multiplied by `--ds-sf` need no change. A phone in a [Device Bezel](/extensions/viskit/#device-bezels) and a [surface with a scale of its own](#a-surface-with-a-scale-of-its-own) keep following their own width.

The measurements below are for the 20px square.

## The rule

- **A computer** uses [Desktop aligned](#desktop-aligned) at every width. Each row fills the window with whole squares, starting at the top edge.
- **A phone or a tablet** is drawn as if the screen were 280 units wide: the scale is the page's width (without its scroll bar) over 280, never under 0.75 or over 2. A 375px phone gets 1.339, so everything is a third larger.
- A phone or tablet is a mobile browser, or a screen that takes touch and whose shorter side is at most 820px.

## Which screens scale

Before it works out a scale, the module decides whether the page is on a phone or a tablet. That decision is the only one it needs about the device, and it makes it automatically.

1. **The browser says it is mobile.** The user agent names a phone or tablet: `Mobile`, `Android`, `iPhone`, `iPad`, `iPod`, `Windows Phone`, `Kindle`, `Silk`, `Opera Mini`, `Tablet` and the like.
2. **Or the screen takes touch and is small enough.** It reports more than one touch point (`navigator.maxTouchPoints > 1`) and the shorter side of the window is at most 820px. An iPad that reports itself as a Mac is caught here when its shorter side is 820px or less, and so is a phone browser asking for the desktop site. A larger iPad in desktop mode, 1024px on its shorter side, counts as a computer.

3. **Or it is the screen in a [Device Bezel](/extensions/viskit/#device-bezels).** An iframe named `ds1-handheld` counts as a phone; the bezel names its own, so the app inside draws at the phone's scale on a computer too.

Any one makes it a phone or a tablet: the page scales, and the root gets `data-mobile`. Otherwise the root gets `data-desktop-aligned` and the desktop scale. A touch-screen laptop whose window is wider and taller than 820px stays a computer, and so does a computer's window made as narrow as a phone's.

The check runs again with every resize and turn, so a tablet's split-screen view is decided afresh. The scale itself never tells a phone from a tablet; both follow the same rule, and only the cap at 2 sets a tablet apart.

The [Device](/1-root/device/) module makes the same check and also tells a tablet from a phone, marks the root `.mobile` or `.desktop`, and reports `scaling-changed`, for the pages that need more than the scale.

## On a phone or a tablet

A phone is always fourteen squares wide. 280 units are fourteen squares of 20, so the square grows with the screen instead of more squares fitting on it: a wider phone draws the same page larger, never a different one. Everything written in squares or multiplied by `--ds-sf` grows by the same factor (the square, the type, the rows, the corners, the gaps), so the page keeps its proportions on every phone.

| Screen | `--ds-sf` | A square | 14px type | Squares across |
| --- | --- | --- | --- | --- |
| 320px | 1.143 | 22.86px | 16px | 14 |
| 375px | 1.339 | 26.79px | 18.75px | 14 |
| 390px | 1.393 | 27.86px | 19.5px | 14 |
| 402px | 1.436 | 28.71px | 20.1px | 14 |
| 430px | 1.536 | 30.71px | 21.5px | 14 |
| 768px | 2 | 40px | 28px | 19.2 |
| A 1447px desktop | 1.00486 | 20.097px | 14.07px | 72 |

- **The scale stops at 2.** From 560px across, a tablet or a phone turned on its side keeps a 40px square and gains squares instead, so the layout's wider arrangements (its media queries) take over there as they do on a computer.
- **It does not go under 0.75.** Below 210px the square stays at 15px rather than shrink further, so fewer than fourteen fit across.
- **It follows the screen.** Turning the phone or resizing a split-screen view on a tablet works the scale out again at once, from the page's width without its scroll bar.
- **Media queries still read CSS pixels.** `--ds-sf` changes what a square measures, not the width the browser reports, so a 375px phone still matches `max-width: 700px`. Use the widths to choose an arrangement and `[data-mobile]` for what differs on a touch screen.
- **Hairlines stay one pixel.** A border is the one length not multiplied by `--ds-sf`.

Without `snap` the scale keeps three decimals, so a square on a 375px phone is 26.79px and long runs of rows can drift off the lines a little. `"layout"` gives 1.3390625 there, a square of exactly 1714 layout steps. `"pixel"` on a screen of three device pixels to the pixel gives 1.333, a square of 80 device pixels (26.67px), so every line falls on a whole pixel.

## Put it on the page

Use the [standard installation](/getting-started/installation/) in the document head. The package, `ds1.js`, individual components and the [App frame](/4-page/app/) share one page scale and grid shortcut. A standalone page that needs only scaling and inspection can import the smaller module.

```ts
import '@0001-labs/design-system-1/ds1/1-root/scaling';
```

The module sets `--ds-sf` immediately and recalculates it on resize and rotation. The page keeps following the window. Use `startScaling(options)` to customise the calculation. Its return value clears that configuration. Use `applyScaling(options)` for a single measurement.

| Option | Default | What it does |
| --- | --- | --- |
| `snap` | none | On phones and surfaces, `"layout"` rounds to a 1/64px layout step and `"pixel"` rounds down to a device pixel. |
| `baseWidth`, `minScale`, `maxScale` | 280, 0.75, 2 | Width and scale limits for phones and surfaces. |
| `square` | 20 | The [square size](#square-size) for a reader who has chosen none: 16, 20, 24 or 28. |
| `mode` | `"auto"` | `"fixed"` keeps a phone or surface at 1. Desktop pages always fit whole squares. |
| `columns` | nearest fit | `"even"` puts a desktop grid line at the window's centre. |
| `leftover` | `"bottom"` | The edge that takes any height left after the whole rows. |
| `root` | document root | The element that receives the scale. |
| `surface` | none | Measure a surface by its own width. |

## A surface with a scale of its own

A phone drawn on a page, such as a prototype in a frame, scales to its own width rather than the window's, on any device, a computer too:

```ts
import { startScaling } from '@0001-labs/design-system-1/ds1/1-root/scaling';

const stop = startScaling({ surface: true, snap: 'pixel' });
```

```html
<div class="phone" data-ds-surface>…</div>
```

The surface is measured by its `clientWidth` and scaled by the same rule (its width over 280, between 0.75 and 2) and the same `snap`. `--ds-sf` goes on the surface, so the shared components inside draw at the surface's scale; the page's `--ds-sf` and `data-mobile` are left alone. Marked `data-ds-surface`, the surface's own `--ds-unit` spacing follows too. `startScaling` follows each surface's size through a `ResizeObserver` as well as the window's resizes and turns, and finds the `data-ds-surface` elements once, when it is called. `applyScaling({ surface })` does it once and returns the first surface's factor.

The surface's width must not depend on its own `--ds-sf`: give it a width of the page around it (a percentage, a fixed frame, the viewport), and draw everything inside it in squares.

`toLayoutStep(factor)`, `toDevicePixel(factor, pixelRatio)` and `calculateScalingFactor(width, config)` are the calculations alone.

## Desktop aligned

**Each row fits the window.** At 1447px, a fixed 20px square would leave 7px at the right edge. Design system 1 divides the width by 72 instead. Each square is about 20.097px wide. The calculation compares the two neighbouring column counts and picks the scale closest to 1.

**Rows start at the top edge.** The window width sets the size of a square. Any height left below the last whole row is less than one square.

| Window | Squares across | `--ds-sf` | A square | Rows at 900px high | Left over at the bottom |
| --- | --- | --- | --- | --- | --- |
| 1440px | 72 | 1 | 20px | 45 | 0 |
| 1447px | 72 | 1.00486, up | 20.097px | 44 | 15.72px |
| 1453px | 73 | 0.99521, down | 19.904px | 45 | 4.32px |

On a computer the root gets `data-desktop-aligned` and four values:

| Property | What it holds |
| --- | --- |
| `--ds-sf` | The scale, kept exact so the last square ends on the window's edge. |
| `--ds-grid-columns` | Whole squares across. |
| `--ds-grid-rows` | Whole rows from the top. |
| `--ds-grid-bottom` | Space below the last whole row, in pixels. |

The grid overlay and the page share the same top edge. A layout that uses only whole rows can set its height to `calc(var(--ds-grid-rows) * var(--ds-grid-unit))`.

Desktop squares keep their exact width even when it falls between pixels. The stylesheet reserves room for the scrollbar before measurement. On a phone or tablet the desktop values clear and the screen width sets the scale.

For a centred column, `startScaling({ columns: 'even' })` keeps the centre on a grid line. To anchor a frame at the bottom, use `grid-anchor="bottom"` or `leftover: 'top'`. The extra height goes above the first row as `--ds-grid-top`.

Resize the [Desktop aligned example](/examples/desktop-aligned/) to watch the measurements change. The [field grids example](/examples/desktop-aligned-grids/) fits pictures and captions to whole squares. The [Multitrack workbench](/start-here/examples/workbenches/) uses the same grid for its panes, tracks and beats.

## In the styles

Write lengths as squares or `calc(Npx * var(--ds-sf))`, never bare pixels, except hairlines. `[data-mobile]` on the root marks a phone or tablet for the few rules that differ there.

Shared components inherit the page scale. Inside a marked surface they inherit its local scale.

## The margin after scaling

Once the square is the phone's, the page's margins are worked out in those squares, not in pixels. A phone fourteen squares wide gets a column of twelve with one square on each side, at every phone width.

The column is whole squares, never more than its measure, with at least a square beside it on each side, and an even number of squares, so the page's centre falls on a line and both of its edges do too:

```css
body {
  --column: min(
    calc(28 * var(--ds-unit)),
    calc(2 * round(down, (100% - 2 * var(--ds-unit)) / 2, var(--ds-unit)))
  );
}
main {
  padding-inline: calc((100% - var(--column)) / 2 - var(--ds-page-bleed));
}
```

`--ds-unit` is one square, `calc(20px * var(--ds-sf))`. On a 768px tablet, at a 40px square, the room is 19.2 squares: the column takes sixteen and the 1.6 squares left on each side are shared equally, so the column stays centred on the grid.

On a phone the content then stands a little past the column's edges, by `--ds-page-bleed`, while the column and the grid's lines stay where they are. Lists and prose get a slightly longer line on the narrowest screens, with the square of margin still reading as the page's edge:

```css
:root {
  --ds-page-bleed: 0px;
}
@media (max-width: 700px) {
  :root {
    --ds-page-bleed: calc(4px * var(--ds-sf));
  }
}
```

The bleed is multiplied by `--ds-sf` like every other measure, so it is 5.36px on a 375px phone. [View](/4-page/page/) takes the same `--ds-page-bleed`: its padding is a square less the bleed, and its column grows by the bleed on each side.
