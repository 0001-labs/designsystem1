---
title: Navigation sidebar reference
description: Details and options for Navigation sidebar, to look up after reading the guide.
---

Read the [Navigation sidebar](/3-unit/sidebar/) guide first.

## Optional reordering

Set `sidebar.reorderable = true` to enable desktop HTML drag-and-drop in navigation mode. Drop in the top or bottom half of a sibling row to request a move before or after it. Alt+Up and Alt+Down request the same moves from the keyboard. Set an item's `reorderable: false` to exclude it. Disabled rows, other parents and external drags are excluded. Touch dragging and reparenting are not implemented.

`sidebar-move` carries `{ id, targetId, position: "before" | "after" }`. The component never changes or saves `items`: validate permissions and the hierarchy in the application, move the whole subtree when moving a parent, then replace `items` if the move is accepted. Keep `reorderable` false while saving. A rejected request leaves the order intact. After accepting a keyboard move, call `focusItem(id)` after `updateComplete` to retain focus. Supply translated keyboard guidance alongside any reorderable surface.

Reordering is off unless enabled; the documentation navigation does not enable editing or reordering.
