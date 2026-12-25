---
title: Chart
description: Pixel-aligned series, sparklines, bars, ratios and ranges.
---

## Design examples

<doc-component-example example="chart-attendance"></doc-component-example>

<doc-component-example example="chart-materials"></doc-component-example>

## Try it

One stage on the grid shows each chart type in turn: a `ds-cycle` steps through line, area, baseline, sparkline, bars, ratio and range by itself, and a click on it chooses one. Every chart sits on the 20px squares of `ds-grid`, with its own ruling off (`grid="none"`). Switch the preview theme, inspect a series with the pointer, or copy the HTML and JavaScript. The same example is available in the component catalogue and library preview. Canvas inspection is pointer-based; the sample values and labels provide a text alternative.

<doc-component-example example="chart"></doc-component-example>

Charts require JavaScript. The [HTML downloads](/start-here/examples/html/) load the same component runtime. Set each chart's `unit` when its surface scale changes; widths respond to their container. Theme changes redraw through `refreshTheme()`.

Charts belong to `2-core`. They own their drawing and interaction; a chart composed with headings, summaries and range controls belongs to `3-unit`.

Import `ds1/2-core/ds-chart` to register `ds-chart`, `ds-spark`, `ds-bars`, `ds-ratio` and `ds-range`. The same entry exports `GridChart`, `createChart`, `drawSparkline` and the data and option types.

```ts
import './design/2-core/ds-chart';
import type { GridLineChart } from './design/2-core/ds-chart';

const chart = document.querySelector('ds-chart') as GridLineChart;
chart.data = [{ time: 0, value: 12 }, { time: 60, value: 18 }];
chart.kind = 'area'; // line, area or baseline
chart.unit = 20; // CSS pixels per square; pass 20 × the surface scale
chart.rows = 8;
chart.grid = 'rows'; // full, rows or none
chart.addEventListener('scrub', event => {
  // CustomEvent.detail is the nearest DataPoint, or null.
});
```

## Series charts

`ds-chart` accepts `data`, `kind`, `base` (the baseline value), `color` (a CSS colour or custom-property name), `rows`, `markers`, `timeRange`, `extremes`, `labels`, `live`, `format`, `dates`, `dateFormat` and `drawKey`. `dates` adds one square under the plot with a few dates spread across it, one about every six squares, the first and last at its ends; `dateFormat` writes each from its Unix-seconds time (day and short month by default). Data and markers are JavaScript properties. Each marker has a Unix-seconds `time` and `text`. Assign a new array after editing data. Changing `drawKey` replays the draw-in; reduced motion skips it. The `scrub` event bubbles and is composed across shadow roots. Mouse hover or pointer dragging moves the crosshair.

For multiple series, use `createChart(canvas, options)`, `addSeries`, `setData`, `update`, `setMarkers`, `applyOptions`, `setTimeRange`, `resize` and `subscribeCrosshairMove`. Unsubscribe listeners and call `destroy` when removing a chart. `timeRange` sets the horizontal viewport; vertical scale currently includes all supplied data. The components resize automatically and can be removed and reinserted.

## Compact charts

- `ds-spark`: `values`, optional `base`, and `cols` (default four). One square high.
- `ds-bars`: `items` with `label`, `value`, optional `compare`, `tone` (`up`, `down`, `ink`) and `caption`; `rows` and `span` in squares. Intended for nonnegative values. `axis` adds the scale at the end, two squares wide, as the line chart's: each square of the area one round step (1, 2, 2.5 or 5 times a power of ten, `barStep`), its label in the muted ink just above its line, and the lines run across the bars. `values` writes each bar's value just over it, centred. `format` writes both (compact numbers by default). `fill` lets the bars share the width beside the scale instead of `span` squares each, where twelve bars and a scale must fit a phone. The Swift package draws the same as `DS1Bars` with `DS1BarItem`.
- `ds-ratio`: `value` between zero and one; out-of-range values clamp.
- `ds-range`: `min`, `max`, `from`, `to` and `marks` (`value`, optional `label`, `kind` of `dot` or `tick`). This is a display, not a range input.

One value against its range on one line, spent of a budget or saved of a goal, is a [Progress](/2-core/progress/#a-value-against-its-range): a bar drawn as the ratio is, or the range in squares, with an over state and `role="meter"`. A row of such bars, one per category in a table, is a meter in each row rather than a chart.

Every component has independent `unit` and `grid` settings. There are no global setters. Set `unit` when the containing surface scale changes. Call `refreshTheme()` after changing application theme classes or tokens; system colour-scheme changes redraw automatically.

## Appearance and accessible content

Set scoped tokens on the chart host: `--ds-chart-ink`, `--ds-chart-muted`, `--ds-chart-faint`, `--ds-chart-up`, `--ds-chart-down`, `--ds-chart-surface`, `--ds-chart-grid-minor`, `--ds-chart-grid-major`, `--ds-chart-live`, `--ds-chart-line`, `--ds-chart-fill`, `--ds-chart-font` and `--ds-chart-small`. Defaults use the design palette. Fonts and client branding remain configurable. Geometry and internal styles live in shadow DOM; products own placement and outer margins.

Name each chart with `aria-label` or `aria-labelledby`, and say what it shows, such as “Daily visitors, from 32 to 84”. A named line, sparkline or ratio is announced as one picture. Named bars and ranges are announced as a group, so their labels are still read. A chart without a name is skipped, so put its values in the text or a table beside it. The canvas crosshair is a pointer aid, not a keyboard-accessible data browser. These components do not own data fetching, currency, dates, account state or range controls.
