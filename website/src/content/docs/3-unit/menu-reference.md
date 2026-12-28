---
title: Action menu reference
description: Details and options for Action menu, to look up after reading the guide.
---

Read the [Action menu](/3-unit/menu/) guide first.

## Closing

Escape closes the top menu only. A press or focus outside closes it, Tab closes the whole branch, and in a nested menu the back arrow closes that level. Closing a menu closes the menus inside it.

The engine does not close on a choice: that is Select's and Context's rule, and the reason this page's example stays open. Call `select()` from a choice's own handler to close the whole branch the same way.

Focus returns to the opener after Escape, a choice or the back arrow. After a press outside or Tab it stays where the reader moved it.

Call `dismissMenusForNavigation()` before a route swap to close outstanding floating menus, including those restored from a page cache. Hover protection works automatically. For a custom trigger, call `const pointer = menuPointer(document)` at setup and check `pointer.entered(event)` in its `pointerenter` handler.

## Suggestions under a field

Set `controller` to a field and focus stays there. The arrows send `ds-menu-active` with the next entry's `id`, and unless that is cancelled the menu makes it current in `active-id`. Enter presses the active entry, and Home, End and modified keys stay with the field. A press on an entry does not take focus from the field. [Token field](/extensions/applike/token-field/) is built this way.

## API

| Attribute | Type | Default | What it does |
| --- | --- | --- | --- |
| `floating` | boolean | false | Draws it in the popover layer. |
| `open` | boolean | false | Shows a floating menu. |
| `for` | string | Empty | The id of the button that opens it. |
| `trigger-mode` | string | `click` | `click`, `context`, `submenu` or `manual`. |
| `context-selector` | string | Empty | The rows a `context` trigger serves. |
| `hover` | boolean | false | Opens on fresh mouse or pen entry. |
| `placement` | string | `bottom` | `top`, `bottom`, `right` or `left`. |
| `compact` | boolean | false | Filled rows with no frame. |
| `columns` | number | 1 | Grid columns; more than one makes a grid. |
| `disabled` | boolean | false | Stops new requests to open, without closing one already shown. |
| `active-id` | string | Empty | The current entry when a `controller` is set. |

These are properties, not attributes: `trigger` (the opening element), `anchor` (an element or a rectangle to stand by, in place of the trigger), `controller` (the field that keeps focus) and `focusOnOpen`, true by default.

| Event | Detail | What it means |
| --- | --- | --- |
| `ds-menu-toggle` | `open`, `trigger`, `point` | A trigger asked to open or close it. Cancel to decline. |
| `ds-menu-close` | `reason` | The menu asked to close: `escape`, `outside`, `select`, `back`, `parent` or `navigation`. Cancel to keep it open. |
| `ds-menu-close-focus` | none | Focus is about to return. Cancel to place it yourself. |
| `ds-menu-active` | `id` | The arrows asked for this entry. Cancel to decline. |

All four bubble and cross shadow roots.

| Method | What it does |
| --- | --- |
| `openAt(point, control, options)` | Opens at a point on the screen, for `control`. `options.focus` false leaves focus where it is. |
| `requestClose(reason)` | Asks to close, as the keys do, sending `ds-menu-close`. |
| `select()` | Closes the whole branch with the reason `select`. |
| `place()` | Places it again. |
| `renderNow()` | Draws a newly inserted menu before focus moves into it. |

| Token | What it does |
| --- | --- |
| `--ds-menu-width` | The width of a floating menu, in place of its anchor's. |
| `--ds-menu-max-height` | The tallest it grows, sixteen squares by default. |

The element sets `--ds-menu-anchor-width`, `--ds-menu-available-height` and `--ds-menu-columns` itself.

Select and Context bring the menu with them. On Apple platforms it is `DS1Menu` with `DS1MenuItem`, and a floating menu is the system's own.

[Select](/3-unit/select/) · [Context](/3-unit/context/) · [Token field](/extensions/applike/token-field/)
