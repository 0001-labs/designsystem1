---
title: Native reference
description: Details and options for Native, to look up after reading the guide.
---

Read the [Native](/extensions/native/) guide first.

## The pieces

Every public piece of the web library has a native counterpart with the same name, except where noted.

| Web | Swift |
| --- | --- |
| Theme, scale, shape, preferences | `.ds1Theme()`, `.ds1Scaled()`, `DS1Shape`, `DS1Preferences` |
| `ds-text` | `DS1LineText`, `DS1Figures` |
| `ds-icon` | `DS1Icon` |
| `ds-button`, icon button, danger | `DS1ButtonStyle` (`.buttonStyle(.ds1(.primary))`, or `.ds1(.primary, accent:)` for a person's own colour, with readable ink), `.ds1Icon(_:)`, `DS1IconButton`, `DS1DangerButton` |
| `ds-button split` | `DS1SplitButton` |
| `ds-input`, `multiline` | `DS1Field` (`rows:`), `DS1FieldStyle` |
| `ds-checkbox`, `ds-radio`, choice tiles | `DS1CheckboxStyle`, `DS1Checkbox`, `DS1Radio`, `DS1Choice` |
| `ds-switch` | `DS1SwitchStyle` (`.ds1Switch`) |
| `ds-select`, a field | `DS1Select` (the system's menu) |
| `ds-tabs` | `DS1Tabs` |
| `ds-tag` | `DS1Tag` (complete label, optional leading content) |
| `ds-token`, `ds-swatch`, link | `DS1Token`, `DS1Swatch`, `DS1Link` |
| `ds-avatar`, `ds-avatar-group` | `DS1Avatar`, `DS1AvatarGroup` |
| `ds-message` (`banner`), `ds-empty`, `ds-loading` | `DS1Notice` (`banner:`), `DS1Empty`, `DS1Loading` |
| `ds-tooltip` | `.ds1Tooltip(_:)` |
| `ds-cycle`, its language picker | `DS1Cycle`, `DS1ThemeCycle`, `DS1ShapeCycle`, `DS1LanguageCycle` |
| `toast()` and its stack | `DS1Toast`, `DS1ToastHost` |
| `ds-overlay`, `alert`, `confirm`, `prompt` | `DS1OverlayBox`, `.ds1Overlay`, `DS1Overlays` |
| `ds-select`, a menu from a button | `DS1Menu`, `DS1MenuItem` (floating menus are the system's) |
| `ds-context` | `.ds1ContextMenu`, `DS1ContextButton`, `DS1ContextItem`, with `.ds1ContextHost()` once at the root (iPhone and iPad); on a Mac the system's `.contextMenu` |
| `ds-accordion`, `ds-list` | `DS1Accordion`, `DS1List` |
| `ds-sidebar`, `ds-table`, `ds-token-field` | `DS1Sidebar`, `DS1Table`, `DS1TokenField` |
| `ds-view` and its layouts, tiles | `DS1View`, `DS1ViewLayout`, `DS1Tiles` |
| `ds-row`, its rule and ruled paper | `DS1Row`, `DS1Rule`, `DS1PaperGrid` |
| `format.ts`, `pricing.ts`, `copyText` | `DS1Format`, `DS1Pricing`, `DS1Clipboard` |
| `ds-bars` | `DS1Bars`, `DS1BarItem` |

Left out on purpose: the 2-core card (off the system: no boxes around content), forms (the platform's own), and page dots. The other charts (`ds-chart`, `ds-spark`, `ds-ratio`, `ds-range`), the composer, and `ds-stat`, `ds-meter` and `ds-steps` follow later; until then a native figure is `DS1Figures` on its lines.
