---
title: View
description: Layout structures that arrange units into a complete screen.
next:
  label: App frame
  link: /4-page/app/
---

<doc-layer-showcase number="4"></doc-layer-showcase>

A view is one app screen. It establishes regions, containment and alignment so content and controls share the same grid. It does not decide an application’s data model or access rules.

## Choose a layout structure

| Topic | Responsibility |
| --- | --- |
| [App frame](/4-page/app/) | One frame for every place in an app. |
| [View layout](/4-page/page/) | Navigation, content and supporting areas in six layouts. |
| [Header](/4-page/header/), [Footer](/4-page/footer/) | The top and the end of a site or an app. |
| [Overlay](/4-page/overlay/) | Everything over the view: a dialog, a sheet, a drawer, a popover or the whole screen. |

A view can contain navigation, a working area and supporting content. Give each region a clear purpose, and let its contents determine which [Units](/3-unit/overview/) and [Core components](/2-core/overview/) belong there.

## Follow the foundation

Use [Root’s](/) scale, spacing, type and theme. Reflow regions for narrower screens without inventing another control scale or losing keyboard access. A layout should preserve the controls’ native behavior, accessible names and reading order.

## Keep application behavior outside the layout

The application owns routing, loading, permissions and persistence. A view arranges the content the app provides. Public documentation, authenticated libraries and private workspaces can share components while keeping their data and routes separate.
