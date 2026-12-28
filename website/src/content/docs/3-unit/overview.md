---
title: Unit
description: Compositions of Core pieces that solve a larger interface job.
next:
  label: Accordion
  link: /3-unit/accordion/
---

<doc-layer-showcase number="3"></doc-layer-showcase>

A Unit brings individual Core pieces together. It provides the shared structure or interaction of a collection, form or navigation area while the application supplies content and decisions.

## What belongs here

| Composition | Purpose |
| --- | --- |
| [List](/3-unit/list/), [List row](/3-unit/row/), [Data table](/3-unit/table/) | Organize related items and comparable values. |
| [Spreadsheet](/3-unit/sheet/) | Edit figures with formulas, totals and suggestions. |
| [Select field](/3-unit/select/) | Every menu that opens from a button: a field's choices, a button's actions. |
| [Context menu](/3-unit/context/) | The menu that opens where the pointer is. |
| [Statistic](/3-unit/stat/) | Show a figure with its label and its change or caption. |
| [Navigation sidebar](/3-unit/sidebar/) | Organize destinations and hierarchy. |
| [Accordion](/3-unit/accordion/) | Reveal and hide related sections. |

Some entries describe composition patterns rather than a custom element. Follow each page’s markup and API instead of assuming every pattern has a matching tag.

## Keep responsibilities clear

The shared composition owns its documented layout, focus and keyboard behavior. The application owns the data, routes, selected values, permissions and accepted changes. For a sidebar, a label can navigate while the separate disclosure arrow expands its children; those are distinct actions.

## Build on the other layers

[Core](/2-core/overview/) supplies the smaller controls and [Root](/) supplies the shared measures and appearance. [View](/4-page/overview/) places units into an overall layout. Prefer an existing Unit when it covers the interaction; compose new application content without rebuilding its controls.
