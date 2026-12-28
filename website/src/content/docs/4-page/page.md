---
title: View layout
description: "A standard view: where units stand on the grid, in six layouts with the same five areas."
---

A view is one app screen. Choose where its navigation, main content and supporting areas sit on the grid. See all six arrangements in [View layouts](/start-here/examples/layouts/).

## Design examples

<doc-component-example example="page-catalogue"></doc-component-example>

## Try it

<doc-component-example example="page"></doc-component-example>

## Use it

Use `ds-view` for new screens. Existing `ds-page` elements keep the same layouts, events and component ID.

```html
<ds-view layout="sidebar" divided>
  <ds-sidebar slot="nav" label="Projects"></ds-sidebar>
  <ds-row slot="header" fill>…</ds-row>
  <ds-list>…</ds-list>
</ds-view>
```

## Areas

Every layout has the same five areas, so content moves between layouts without being rewritten. An area with nothing in it takes no room.

| Area | Put it there with | Holds |
| --- | --- | --- |
| Header | `slot="header"` | The view's title and its main actions, along the top of the main area. |
| Nav | `slot="nav"` | Navigation, or the list in List and detail. The leading column. |
| Main | No slot | The work itself. |
| Aside | `slot="aside"` | Properties or related things. Its own column in Inspector, under the main area elsewhere. |
| Footer | `slot="footer"` | Closing actions such as Save, along the bottom of the main area. |

## Resizing a split

Add `resizable` to `layout="split"` for a quiet hairline between the list and detail. Drag the line to resize both columns; the line and both columns follow the pointer continuously, and the layout snaps to whole grid squares on release. Arrow keys move one square, or five with Shift. The square around it is the hit area. Home and End move to either limit, and Enter or a double press returns to equal columns. The divider disappears when the layout stacks on a phone. Set the `split` property to the leading column’s share, from 0 to 1; `ds-page-resize` reports the new share in `event.detail.split`. The app may remember that preference. Other views keep their existing layout.

## Widths

Every column is a whole number of squares. Between columns there are two squares, between areas down the view one, and one around the view.

| Layout | Leading column | Main | Trailing column |
| --- | --- | --- | --- |
| `sidebar` | 12 squares | The rest | — |
| `split` | 16 squares | The rest | — |
| `inspector` | 12 squares | The rest | 12 squares |
| `column` | — | 32 squares, centred on the grid | — |
| `centered` | — | 16 squares, centred on the grid both ways | — |
| `tiles` | — | 12-square tiles | — |

In a `column` or `centered` view, what you put in it stands one square apart, top to bottom, so a view needs no layout CSS of its own: a title, a paragraph, a table and a row of buttons (`ds-row`) follow one another on the squares. A button, a tag or a link keeps its own width. `--ds-page-flow` sets another distance.

Below 30 squares of width every layout becomes one column, navigation first. The layout follows the width of its own container, not the window, so a view inside a panel stacks when the panel is narrow.

## Constraints it keeps

<doc-constraint-list component="ds-view"></doc-constraint-list>

## Attributes

| Attribute | Default | What it does |
| --- | --- | --- |
| `layout` | `sidebar` | `sidebar`, `split`, `inspector`, `column`, `centered` or `tiles`. |
| `divided` | false | Draws a hairline between the columns. |
| `measure` | — | The width of the `column` or `centered` column, in whole squares. |
| `fill` | false | Takes its container's full height; each column scrolls on its own, and a `resizable` divider stays whole beside them. |
| `flush` | false | The work runs to its pane's edges, over the square of room around it; the other areas keep theirs. |
| `view` | false | Outlines each area and names it, for inspection. |
| `drawer` | false | Folds the navigation into a drawer on a narrow view. |
| `drawer-label` | `Menu` | The menu button's and drawer's name, a translation key. |

## A drawer on a narrow view

With `drawer`, the navigation folds away below 30 squares instead of standing above the work. A menu button stands in a one-square column before the header and opens the navigation over the whole screen, the same [screen overlay](/4-page/overlay/#the-screen) the [Header](/4-page/header/) opens: focus stays inside it, Escape, its close button, a link or the view widening close it, and the view holds its scroll meanwhile. `ds-page-drawer` reports it opening and closing (`detail.open`); `openDrawer()` and `closeDrawer()` work it from code.

```html
<ds-view layout="sidebar" drawer>
  <ds-sidebar slot="nav" label="Projects"></ds-sidebar>
  <h1 slot="header">Inbox</h1>
  …
</ds-view>
```

## Setting the measure

A `column` or `centered` view is as wide as its measure: 32 squares and 16 by default. Set another in whole squares with `measure`:

```html
<ds-view layout="column" measure="28">…</ds-view>
```

`measure="28"` is exactly 28 squares at every scale. A fraction rounds to the nearest square, and zero, a negative number or text is ignored, so the layout keeps its own width. The attribute wins over `--ds-page-measure`, which is the same width as a custom property for styles that cannot reach the element's attributes; write it in squares too, never pixels: `--ds-page-measure: calc(28 * var(--ds-unit))`. `--ds-page-nav`, `--ds-page-aside` and `--ds-page-tile` set the other widths the same way.

### Standing on the grid

Centring a column in the width it has can leave it on a half square, off the grid lines the rest of the view is drawn on. `ds-view` shares the room beside the column out and rounds it down to whole squares, so the column always starts and ends on a grid line. When that room is an odd number of squares, the extra square falls on the trailing side. With less room than the measure needs, the column takes the width it has and stays one square in from the edge.

## In React

React uses the element directly. Import `4-page/ds-page` once in the browser entry, as for the other components. React does not know custom elements, so a TypeScript product declares a `ds-view` entry in its own `JSX.IntrinsicElements`.

```tsx
import "@0001-labs/design-system-1/ds1/4-page/ds-page";

<ds-view layout="column" measure="28" divided>
  <h1 slot="header">Settings</h1>
  …
</ds-view>
```

[Grid](/extensions/applike/grid/) · [Container](/extensions/applike/container/) · [Sidebar](/3-unit/sidebar/) · [List](/3-unit/list/) · [Row](/3-unit/row/)

Sidebar views also accept `resizable`. Their navigation and content resize continuously during the drag, then snap on release. Set `nav-width` to a width in squares (4–24); `ds-page-resize` reports `detail.navWidth`. Arrow keys move one square, Shift five, and Enter or a double press goes back to the given width. The divider stays hidden in the phone drawer.

Inspector views accept `resizable` too: both navigation and properties have independent full-height boundaries. `aside-width` sets the inspector width in squares; `ds-page-resize` reports `detail.asideWidth` alongside `detail.navWidth`. The inspector edge hides when its area stacks below the work. Escape cancels an active drag, restoring the previous layout without saving.

A width is the column's content: a sidebar column of twelve squares holds twelve squares. With `divided`, the column's own box reaches half the gap to draw the hairline in its middle, so measured from the outside it is one square wider.

An area whose content is all `hidden` is empty and takes no room, and the view watches `hidden`, so an inspector opens and closes by toggling it. Enter or a double press on a divider goes back to the width the view was given in `nav-width` or `aside-width` (twelve squares without one), not to a remembered width.

Set `resize-key="my-app-columns"` to remember widths in this browser across navigation and visits. Each independent pane uses its own key. Storage is optional: resizing still works if the browser refuses it. Sidebar and inspector widths stay between four and twenty-four squares and reserve ten squares for the work.
