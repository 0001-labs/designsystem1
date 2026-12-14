---
title: View
description: Layout structures that arrange units into a complete screen.
next:
  label: Container
  link: /extensions/applike/container/
---

<doc-layer-showcase number="4"></doc-layer-showcase>

A view is one app screen. It establishes regions, containment and alignment so content and controls share the same grid. It does not decide an application’s data model or access rules.

## Choose a layout structure

| Topic | Responsibility |
| --- | --- |
| [Container](/extensions/applike/container/) | Bound and align a region of content. |
| [Grid](/extensions/applike/grid/) | Place content using shared units and columns. |
| [Overlay](/4-page/overlay/) | Everything over the view: a modal, a sheet, a drawer, a popover or the whole screen. |
| [View](/4-page/page/) | A standard view: navigation, content and supporting areas in six layouts. |

A view can contain navigation, a working area and supporting content. Give each region a clear purpose, and let its contents determine which [Units](/3-unit/overview/) and [Core components](/2-core/overview/) belong there.

## Follow the foundation

Use [Root’s](/) scale, spacing, type and theme. Reflow regions for narrower screens without inventing another control scale or losing keyboard access. A layout should preserve the controls’ native behavior, accessible names and reading order.

## Keep application behavior outside the layout

The application owns routing, loading, permissions and persistence. A view arranges the content the app provides. Public documentation, authenticated libraries and private workspaces can share components while keeping their data and routes separate.
