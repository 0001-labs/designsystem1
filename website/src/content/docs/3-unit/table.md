---
title: Data table
description: Rows one square high on hairlines, from data or on a native table.
---

<doc-constraint-list component="ds-table"></doc-constraint-list>

Rows one square high, each standing on a hairline at its foot, with no box and no column lines. Column headers keep the text's weight in the title grey; the first cell of each row is its row header. Numbers are set to the end of their column in tabular figures. Nothing is filled with the accent except a cell someone has selected.

## Design examples

<doc-component-example example="table-stock"></doc-component-example>

<doc-component-example example="table-loans"></doc-component-example>

## Try it

<doc-component-example example="table"></doc-component-example>

## From data

Set the properties after the component has been registered. In Lit, bind them: `.data=${rows}`.

| Property | Type | Default | What it does |
| --- | --- | --- | --- |
| `data` | Array | `[]` | The body rows: objects read by column key, or arrays read by position. |
| `columns` | Array | `[]` | Headers. A string is a label read from its lowercase key (`"Users"` reads `users`); an object is `{ key, label, numeric? }`. Empty, the first row's keys are the headers. |
| `footer` | Object or Array | none | A totals row under the body. |
| `resizable` | boolean | false | Drag a column boundary; release snaps to whole grid squares. Arrow keys resize one square, Shift five; Escape cancels a drag. |
| `frame` | boolean | false | Draws a frame and shared lines between cells. |
| `sticky` | boolean | false | Keeps the first column in place while the table scrolls sideways. |
| `sheet` | boolean | false | A spreadsheet: every cell four squares by one, columns lettered and rows numbered. See [Sheet](#sheet). |
| `reorderable` | boolean | false | A sheet's rows move by the grip on their number. See [Moving rows](/3-unit/table-reference/#moving-rows). |
| `label` | string | none | The table's accessible name. |

A column whose values are all numbers is numeric unless its `numeric` says otherwise. A table wider than its place scrolls sideways.

```js
const table = document.querySelector("ds-table");
table.columns = ["Product", { key: "users", label: "Users", numeric: true }, "Status"];
table.data = [{ product: "Atlas", users: 120, status: "Active" }];
table.footer = { product: "Total", users: 120 };
```

## Plain

`data-plain` on a native `.ds-table` takes every line away: the same rows with no rule at their foot, standing on the paper as a [List](/3-unit/list/)'s rows do, their words still on the lower sixteen of each square and the headers in the title grey. For a table whose rows are read as a list beside one (Money's tables, Link's clients).

```html
<table class="ds-table" data-plain>…</table>
```

## Frame

Use `frame` for a table with a rounded 1px outline. Neighbouring cells share one line on the grid, and text starts 4px inside each cell. The frame keeps fills within its corners (`--ds-table-radius`). Native tables use `data-frame`.

```html
<ds-table frame></ds-table>
```

## Sheet

To edit figures, use formulas or total by group, take [Sheet](/3-unit/sheet/), a component of its own.

For a lot of data, as in a spreadsheet, give the table `sheet`. Each data cell starts at four squares wide and one square high. Neighbours share one 1px line and text starts 4px in. Numbers keep to the column's end. A cell's words never widen it: what does not fit fades out over the cell's last square, never an ellipsis. The fade is on the words alone, so it fades into whatever is behind them, the paper or a selected or hovered cell's fill, and only where they are cut: words that fit stay whole. Words fade at their end; a number keeps its last digits against the column's end and fades its first ones, in either direction of writing. Above the column labels a row of letters (A, B … Z, AA …) names the columns, and a column two squares wide numbers the rows; both stay in place while the sheet scrolls both ways. A selected cell (`aria-selected="true"`) is ringed rather than filled. With `reorderable` the rows move by a grip on their number; see [Moving rows](/3-unit/table-reference/#moving-rows).

<doc-component-example example="table-sheet"></doc-component-example>

```js
const sheet = document.querySelector("ds-table[sheet]");
sheet.style.setProperty("--ds-table-height", "400px");
sheet.columns = ["Item", { key: "sold", label: "Sold", numeric: true }];
sheet.data = rows;
```

On a native table, put `data-sheet` and `--ds-table-columns` (its number of data columns) on the `<table>`, a `.ds-table__letters` row and a `.ds-table__number` cell at the start of every row, the words of each cell in a `.ds-table__words` span, and give `.ds-table-scroll` its height with `--ds-table-height`. Without measuring, every cell's end fades; add `data-fit` to the table and mark the cut words yourself with `data-cut="end"` (or `"start"` for a number scrolled to its end) to fade only those, as `<ds-table sheet>` does.

```html
<div class="ds-table-scroll" style="--ds-table-height: 400px">
  <table class="ds-table" data-sheet style="--ds-table-columns: 2">
    <thead>
      <tr class="ds-table__letters" aria-hidden="true"><td class="ds-table__number"></td><td>A</td><td>B</td></tr>
      <tr><td class="ds-table__number"></td><th scope="col"><span class="ds-table__words">Item</span></th><th scope="col" data-numeric><span class="ds-table__words">Sold</span></th></tr>
    </thead>
    <tbody><tr><th scope="row" class="ds-table__number">1</th><td><span class="ds-table__words">Atlas</span></td><td data-numeric><span class="ds-table__words">1,200</span></td></tr></tbody>
  </table>
</div>
```

## Existing semantic tables

`watchTableColumns(root, selector)` adds the same full-height column boundaries to existing native tables. It preserves cells, links, sorting and row handlers, supports grouped headings and later renders, and returns a disconnect function. Existing table content stays product-owned. The default selector is `table.ds-table`; provide a selector for a product’s specialised table faces.

Pointer updates are coalesced to one layout write per animation frame, using the newest position when direction changes. Release applies the final grid snap immediately, and cancellation restores the original widths.

See the [Data table reference](/3-unit/table-reference/) for moving rows and open row details.
