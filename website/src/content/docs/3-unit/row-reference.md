---
title: List row reference
description: Details and options for List row, to look up after reading the guide.
---

Read the [List row](/3-unit/row/) guide first.

## Attributes

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `fill` | boolean | false | Pushes content to opposite ends. |
| `centered` | boolean | false | Centres the group with small gaps. |
| `end` | boolean | false | Places the group at the end. |
| `auto` | boolean | false | Fits the content’s height, including with `fill`, `centered` or `end`. |
| `stacked` | boolean | false | Stacks the content, each line one square: a tile or a card. |
| `href` | string | | Makes the whole row one link to this address. |
| `interactive` | boolean | false | Makes the whole row one button. |
| `disabled` | boolean | false | Keeps the row from being pressed and dims it. A disabled link has no `href` and stays a link with `aria-disabled="true"`. |
| `pressed` | boolean | | Set the property to true or false on an interactive row to expose a toggle with `aria-pressed`. Leave it undefined for an ordinary button. |
| `open` | boolean | | Set the property to true or false when a row shows or hides details. The target reports `aria-expanded`. |
| `current` | string | | Marks the destination being shown: `aria-current="page"`, or the value given (`step`, `location`, `date`, `time`). |
| `nav` | boolean | false | Draws a navigation row, with the sidebar's two-pixel corners. |
| `label` | string | | The press target's accessible name, when the row's words do not say what it does. |
| `target`, `rel` | string | | Passed to the link. |

Use one alignment at a time. Slot children can be ordinary HTML or components. The standard row is twelve squares wide and one square high for these alignments.

A row that holds a display title (`ds-text size="display"` or `.ds-text--display`) grows to two squares and centres everything on the title, so a button beside a page title shares its middle line. No `auto` or alignment of your own is needed.

Use `slot="end"` for a separate control such as a menu. It follows the main content on any row, including a plain row.
