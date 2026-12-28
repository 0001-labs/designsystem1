---
title: Native
description: Design system 1 in Swift, generated from the same sources as the CSS. Android is coming soon.
---

Design system 1 comes as a Swift package for iPhone, iPad and Mac as well as the stylesheet. It carries the same colours, type, square, scale, icons and words as the web, and offers the same pieces under the same names, so a screen built from Design system 1 matches the web.

**Status: first version.** The npm package includes the Swift package in `native/apple`, with Inter Arrows and Iosevka bundled for offline use. Android support is [coming soon](/extensions/native/android/).

## One source, two outputs

The stylesheet stays the reference, and nothing in the native package is typed by hand. A script (`vp run native:tokens`) reads Design system 1's sources and writes the Swift files.

| Source | Web | Swift |
| --- | --- | --- |
| `ds1/1-root/palette.ts` and the component tokens: every colour, its pastel, dark and dim versions, and the surfaces | `light-dark()` tokens | `DS1Color`, a `ShapeStyle` that follows light and dark |
| `ds1/1-root/measures.ts`: the square, control and row heights, type, tracking, lines, corners, the scale | `grid.css`, `one.css`, `component-metrics.css` | `DS1Metrics` in points |
| Typefaces in `ds1/1-root/fonts` | `@font-face` | The woff2 files, which Core Text reads |
| Icons in `ds1/x-icon` | SVG | Vector images in an asset catalogue |
| `ds1/1-root/i18n.ts` and the shared words in `ds1/1-root/translations` | `configureI18n`, `translate()` | `DS1Language`, `DS1Words` |

## What carries over

- **The square.** One square is 20 points on Apple platforms, the same as 20 CSS pixels. Rows, items and headers are one square high; widths and gaps are whole squares or half a square.
- **The scale.** On a computer every measure is multiplied by 1. On a phone or tablet it is multiplied by the screen width over 280, between 0.75 and 2, rounded to three decimals, exactly as `--ds-sf` does on the web.
- **Type.** 14 text on 16 lines, 10 small and 13 headings, with −0.3 letter spacing. Inter draws the [supported arrows](/1-root/fonts/#inter-arrows). Figures can be Olivetti Dot, each digit in a square of the same width. Type stays on the grid rather than following the system text size.
- **Lines and corners.** 1-point lines on the grid. Rows and items stay square; pictures, buttons and fields round their corners by 4, and an app may change that corner for its whole interface.
- **The paper.** Pages, page layouts, panels, dialogs, menus and fields stand on one paper, `--ds-paper` on the web. An app that wants another paper sets it once at its root: `.ds1Paper(DS1Color.white)` in SwiftUI. Everything inside follows it, as everything on a web page follows `--ds-paper`.
- **Light and dark.** Colours switch with the appearance, inks turn over, and pastels become their dim versions. The theme a person chooses (light, dark or system) is saved on the device.
- **Words.** The shared words in every language, looked up as the web does: the language, its primary subtag, its relatives, then English. A product registers its own words on top.
- **Motion.** Only position, scale and opacity animate, and every animation stands still when the system asks for reduced motion.

## Arrows in SwiftUI

Every `DS1Font` face leaves the arrows to the bundled Inter subset, as `unicode-range` does on the web: Core Text draws them in Inter at the surrounding point size, in `DS1LineText`, a plain `Text` and a button label. Fields get the same font; their editing view is drawn by the system. `.ds1Scaled()` sets the regular face for everything inside it, so `Text("26.2% → 5.5%")` needs nothing more. Only a view given a font from outside `DS1Font` keeps that font's arrows. System menus may also discard label styling.

## What stays native

The package gives native controls Design system 1's measures and colours rather than redrawing the platform. Navigation, sheets, text selection, keyboards, pickers for files and colours, and accessibility come from SwiftUI. On Apple platforms, a select's options are the system's own menu, and so are floating menus on a Mac. On iPhone and iPad a press-and-hold menu is `.ds1ContextMenu`, drawn as `ds-context`.

## Checks

- `vp run native:build`: writes the generated files, then builds the Swift package.

On iPhone and iPad, `.ds1Theme()` owns one scene layer above presented sheets. Confirmations and prompts receive touches and the keyboard there; toast-only messages pass touches through outside their chips. Session owners can cancel all pending reviews with `DS1Overlays.cancelAll()` and clear messages with `DS1Toast.dismiss()`. macOS still uses a view overlay: keep sheet-specific reviews inline until that platform is verified. Other consumers receive this behavior when they next adopt the Swift snapshot.

See the [Native reference](/extensions/native-reference/) for the pieces.
