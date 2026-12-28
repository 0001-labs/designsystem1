---
title: Data table reference
description: Details and options for Data table, to look up after reading the guide.
---

Read the [Data table](/3-unit/table/) guide first.

## Moving rows

Give a sheet `reorderable` and its rows move, as items in a sortable list do. Hover a row and its number gives way to a grip, the `handle` icon. Press the grip and move 5px with a mouse, or hold it for 250ms with a finger (a finger that moves first scrolls the sheet), and the row lifts: it stays on the paper with a hairline above it and follows the pointer, while the rows it passes step aside by one row each, in transform alone, in 200ms on `cubic-bezier(0.2, 0, 0, 1)`. Near the sheet's top or foot it scrolls, faster the closer the pointer. Let go and the row lands on a whole row, in 330 to 550ms by its distance on `cubic-bezier(.2, 1, .1, 1)`, and the numbers follow it. Escape puts it back. Under reduced motion the rows move at once.

The grips take the keyboard as one stop: ↑ and ↓, Home and End move between them, and Alt+↑ or Alt+↓ (or ⌘⇧↑ and ⌘⇧↓, Ctrl+Shift elsewhere, as a writing surface moves a block) moves the row one place, the focus going with it. Each grip is named "Move row 3", and each move is announced, "Row 3 moved to 5", in the page's language with the shared words, once the rows stand in their new order: a move the page refuses is not announced.

Every move asks first with a cancelable `table-move` whose `detail` is `{ from, to }`, both counted from 0. Left alone, the table moves the row in its own `data` (a new array; read it back from `table.data`). When the rows are the page's, prevent it, move them in your own state and set `data` again; the row waits where it was dropped until they arrive, and glides back if they do not. `moveRow(rows, from, to)` from `ds-table.ts` gives the new order.

```js
import { moveRow } from "@0001-labs/design-system-1/ds1/3-unit/ds-table";

sheet.reorderable = true;
sheet.addEventListener("table-move", event => {
  event.preventDefault();
  store.rows = moveRow(store.rows, event.detail.from, event.detail.to);
  sheet.data = store.rows;
});
```

In React, listen to `table-move` on the element, and the rows are the page's:

```tsx
import "@0001-labs/design-system-1/ds1/3-unit/ds-table";
import { moveRow } from "@0001-labs/design-system-1/ds1/3-unit/ds-table";

const [rows, setRows] = useState(sales);
<ds-table sheet reorderable label="A year of print sales" columns={columns} data={rows}
  ontable-move={event => {
    event.preventDefault();
    setRows(current => moveRow(current, event.detail.from, event.detail.to));
  }} />
```

The totals row stays where it is. Moving rows belongs to the element; a native `.ds-table[data-sheet]` has no grips.

[Row](/3-unit/row/)

## Open row details

On a native `.ds-table`, mark the body row whose details are open with `data-open`. Its cells keep the shared current-row fill, including the sticky first cell, while selected cells keep their selection colour. Remove the attribute on close or move it when navigating between records. Keep `aria-expanded` on the row’s detail button in step. This is a controlled state; it does not add click or keyboard behavior to a table row.

Words and controls in a cell share one line: a switch, button, tag or checkbox placed straight in a cell stands level with the text beside it, clear of the line under it, and the row stays one square high. Leave `line-height` and `vertical-align` to the table.

All table text uses the same default text size: headers, names, tags, scores, dates and times. Secondary values keep that size; use colour or alignment to distinguish them.

With `resizable`, column headers expose thin separator lines only while their boundary is hovered, keyboard-focused or being dragged. The active line extends down through the complete table. Dragging follows the pointer continuously and snaps on release to the current scaled grid. Columns retain a readable header and at least two squares. `table-columns-resize` emits `{ widths: number[] }` in grid squares after a completed drag or keyboard edit; no event is emitted for cancellation. Widths stay local to the mounted table unless the product saves them. Replacing the column definitions restores automatic widths. Sideways overflow fades at the left, right or both edges only while more columns lie beyond that edge. Product-owned grid rows can reuse the exported `TableColumns` controller and the canonical table stylesheet; no app-specific copy of the interaction is needed.

Grid-row consumers keep padding inside `.ds-table-heading` and each body cell, never on the grid container: the column boundaries stay on whole squares while the words retain their four-pixel inset. Resize guides are centred on those boundaries.

A resize boundary can be grabbed anywhere along the table’s height, including beside body rows; its one-square hit area stays centred on the column boundary.
