---
title: App frame
description: "The window an application stands in: a bar two squares high over its navigation, its work and an inspector, resizable in whole squares."
---

An application stands in one frame, edge to edge in the window. A bar two squares high runs along the top with the app's name, what the app puts after it (a breadcrumb, tabs, a search) and its actions at the end. Under it the navigation, the work and an inspector stand side by side, each scrolling on its own, with a hairline between them. On desktop, the navigation starts directly below the bar. In the Docs example, its divider continues through the bar. The navigation and the inspector are resized by dragging the line between them and the work, in whole squares, and the widths are remembered for the app. Open the [full-window example](/examples/app-frame/) and resize the window to see it hold.

## Try it

<ds-button control="host" literal aria-pressed="false" data-doc-grid-toggle>Grid</ds-button>

<doc-component-example example="app"></doc-component-example>

## Use it

```html
<ds-app name="Notes" home="/" resize-key="notes" grid-anchor="top">
  <ds-header slot="bar" literal label="Views"></ds-header>
  <div slot="actions"><ds-button>Share</ds-button></div>
  <ds-sidebar slot="nav" label="Notebooks"></ds-sidebar>
  <article>…the work…</article>
  <section slot="aside" aria-label="Properties">…</section>
</ds-app>
```

The app and the page use the same [desktop grid](/1-root/scaling/#on-a-computer) from the first draw. Press G five times to inspect it.

### From the package

Load the stylesheet and the frame in your first module.

```ts
import "@0001-labs/design-system-1/styles";
import "@0001-labs/design-system-1/ds1/4-page/ds-app";
import "@0001-labs/design-system-1/ds1/4-page/ds-header";

document.querySelector("ds-header")!.views = [
  { href: "/notes", label: "Notes", icon: "lists", current: true },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/archive", label: "Archive", icon: "archive" },
];
```

`one.css` (through `grid.css`) draws the frame before its script has run: the window, the bar's paper and hairline, and what it holds out of sight, so the first paint is already the frame. `await app.updateComplete` settles once the frame and the view under its bar have both drawn, when everything slotted stands in its place and can be measured.

## Areas

The frame is a [View](/4-page/page/) in the `inspector` layout under a bar, so its areas are the view's five and the bar's three. An area with nothing in it takes no room: an app without navigation or an inspector gives the work the window.

| Area | Put it there with | Holds |
| --- | --- | --- |
| Brand | `slot="brand"` | The app's mark or name, a link home. Without it, `name` is drawn as a link to `home`. |
| Bar | `slot="bar"` | Use a [row of views](/4-page/header/#a-row-of-views), a breadcrumb, tabs or a search after the name. |
| Actions | `slot="actions"` | Buttons and the account, at the bar's end; on a phone, in the drawer under the navigation. |
| Navigation | `slot="nav"` | The app's places, usually one [Sidebar](/3-unit/sidebar/), which takes the pane's width. |
| Header | `slot="header"` | The work's title and its own actions, above it. |
| Work | No slot | The work itself, the document's main landmark unless it is given a `<main>`. |
| Inspector | `slot="aside"` | Properties or settings of what is selected. |
| Footer | `slot="footer"` | Closing actions, below the work. |

## Resizable panes

The navigation and the inspector are twelve squares wide by default, and four to twenty-four squares as they are resized, always leaving ten squares for the work. Drag the line beside a pane: the pane follows the pointer and snaps to a whole square on release. Each divider is a slider for the keyboard: the arrow keys move it one square, five with Shift, Home and End to either limit, and Enter or a double press goes back to the default. Escape cancels a drag. `ds-page-resize` reports the new widths in `detail.navWidth` and `detail.asideWidth`.

A width is what stands in the pane: a twelve-square navigation holds a sidebar exactly twelve squares wide. The pane's own box reaches half the gap further, to the hairline in the middle of the two squares between it and the work, so measured from the outside it is one square wider than its width.

Widths are remembered in this browser under `resize-key`, or `ds-app:` and the app's name when there is none, so every view of an app opens with the panes as they were left. Storage is optional: resizing works without it.

## On a phone

Below thirty squares of width the frame is one document scrolling under the bar. The navigation and the actions fold away, so the bar keeps only the name, what follows it and a menu button in its last square, and nothing in it is ever cut off. The menu button opens them over the screen, the actions under the navigation, the [screen overlay](/4-page/overlay/#the-screen) with its close button where the menu button stood and the navigation from the square under the bar. Focus stays inside it, and Escape, the close button, a link or the window widening close it. The inspector stands under the work. `openDrawer()` and `closeDrawer()` work the drawer from code, and `ds-page-drawer` reports it opening and closing in `detail.open`.

## Work edge to edge

With `flush`, the work leaves out the square of room around it and runs to the hairlines beside it, the bar above and the window's bottom edge (or to the window's sides where there is no pane). The navigation and the inspector keep their square of room and their widths, and a header or footer keeps its distance from the work.

## Moving between places

An app that changes its work in place, as a router does, calls `scrollToStart()` when a new place opens: the work goes back to its top, its own pane on a computer and the view on a phone.

Overlays, menus and toasts open in the browser's top layer, above the frame, as they do on any view.

## Between apps

A family of apps that should lead to one another gives each frame the same `apps`: a list of `{ name, href }`, as a property or a JSON attribute. Hovering the name, focusing it with the keyboard or tapping it on a phone opens the list under the bar, hanging from its hairline, with the app that is open marked; leaving it or pressing Escape closes it. The name still leads home with a click. The list is the family's own, kept in one place they all import; the frame holds no names of its own.

```js
document.querySelector('ds-app').apps = [
  { name: 'Notes', href: 'https://notes.example.com/' },
  { name: 'Photos', href: 'https://photos.example.com/' },
];
```

See the [App frame reference](/4-page/app-reference/) for on the scaled desktop, pages that scroll with the window, attributes, parts, methods and events and React.
