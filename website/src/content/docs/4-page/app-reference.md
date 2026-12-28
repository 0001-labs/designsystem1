---
title: App frame reference
description: Details and options for App frame, to look up after reading the guide.
---

Read the [App frame](/4-page/app/) guide first.

## On the scaled desktop

On a computer the scale moves slightly so the window is a whole number of squares wide, and the first row starts at the top edge. The bar takes two whole squares. Any partial row falls at the bottom. The shared components follow the same scale, so controls, panes and type grow and shrink together. A phone keeps its fourteen squares across. Set `grid-anchor="bottom"` to put the partial row at the top instead.

An embedded frame with `fixed-scale` inherits the scale of its surrounding surface. The page keeps its own grid.

## Pages that scroll with the window

With `flow`, the view is the document: the window scrolls it, and the bar stays at the top with its hairline on the grid. Use it for a site, or for an app whose views already scroll with the window, where the scroll position, the browser's scroll restoration and anything that reads `window.scrollY` must keep working. The panes then take their content's height instead of the window's, and `scrollToStart()` scrolls the window. Before its script runs, a flowing frame draws its view at once under the bar's room, so the first paint is the content and nothing jumps.

## Attributes

| Attribute | Default | What it does |
| --- | --- | --- |
| `name` | — | The app's name, drawn at the bar's start when there is no `brand`. |
| `home` | `/` | Where the name leads. |
| `layout` | `inspector` | The view's layout under the bar; `inspector` holds navigation, work and inspector, each optional. |
| `nav-width` | `12` | The navigation's width in whole squares, 4 to 24. |
| `aside-width` | `12` | The inspector's width in whole squares, 4 to 24. |
| `resize-key` | `ds-app:` and the name | Where the widths are remembered. |
| `drawer-label` | `Menu` | The menu button's and drawer's name, a translation key. |
| `grid-anchor` | `top` | The edge where the desktop grid starts. `bottom` moves the partial row above the frame. |
| `fixed-scale` | false | Inherits the surrounding scale in an embedded frame. |
| `flush` | false | The work runs to its pane's edges, for a wall of pictures or a canvas; the navigation and the inspector keep their room. |
| `flow` | false | The view is the document: the window scrolls it under a bar that stays at the top. |
| `apps` | none | The apps the name leads to, `{ name, href }[]`; see Between apps. |

## Parts

| Part | What it is |
| --- | --- |
| `bar` | The top bar. |
| `brand` | The name's link. |
| `switch` | The name and its apps, with `apps`. |
| `apps` | The list of apps under the name. |
| `actions` | The actions' place at the bar's end, on a computer. |
| `menu` | The phone's menu button at the bar's end. |
| `page` | The view under the bar, a `ds-view`. |

The view's own parts are passed on under the same names: `nav`, `header`, `main`, `aside`, `footer`, `drawer`, `resize` and `resize-aside`, so `ds-app::part(main)` reaches the work's pane.

Use `view` to access the layout and drawer. The earlier `page` property still works.

## Methods and events

| Name | What it does |
| --- | --- |
| `openDrawer()`, `closeDrawer()` | Open or close the navigation's drawer on a phone. |
| `scrollToStart()` | Takes the work back to its top. |
| `updateComplete` | Settles when the frame and its view have drawn. |
| `ds-page-resize` | A divider moved: `detail.navWidth`, `detail.asideWidth`. |
| `ds-page-drawer` | The drawer opened or closed: `detail.open`. |

An area whose content is all `hidden` takes no room, so an inspector opens and closes by toggling `hidden` on it. Enter or a double press on a divider goes back to the width the frame was given (`nav-width`, `aside-width`), not to a remembered one.

## In React

React uses the element directly. Import `4-page/ds-app` once in the browser entry; `ds-sidebar` and other components register through their own imports.

```tsx
import "@0001-labs/design-system-1/ds1/4-page/ds-app";
import "@0001-labs/design-system-1/ds1/3-unit/ds-sidebar";

<ds-app name="Notes" resize-key="notes">
  <ds-sidebar slot="nav" label="Notebooks" items={notebooks} />
  <Editor />
</ds-app>
```

[View](/4-page/page/) · [Scaling](/1-root/scaling/#on-a-computer) · [Sidebar](/3-unit/sidebar/) · [Overlay](/4-page/overlay/#the-screen) · [Header](/4-page/header/)
