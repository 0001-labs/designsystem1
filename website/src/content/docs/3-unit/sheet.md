---
title: Spreadsheet
description: A working spreadsheet for budgets and company finance, with formulas, totals, currencies and suggestions from an assistant.
---

<doc-constraint-list component="ds-sheet"></doc-constraint-list>

A sheet people work in: every cell stands on whole squares, letters name the columns and numbers name the rows. Type a figure or a formula and everything that reads it follows at once. Row numbers, letters, labels, the first column and the totals stay in place while the rest scrolls both ways. Only the rows in view are drawn, so thousands of rows scroll as easily as twenty. Use [Table](/3-unit/table/) for figures that are only read.

<doc-component-example example="sheet-budget"></doc-component-example>

<doc-component-example example="sheet-spending"></doc-component-example>

## Start

The sheet loads on its own import and stays out of the main bundle.

```js
import "@0001-labs/design-system-1/ds1/3-unit/ds-sheet";

const sheet = document.querySelector("ds-sheet");
sheet.currency = "EUR";
sheet.columns = [
  { key: "line", label: "Line" },
  { key: "budget", label: "Budget", format: "money", rollup: "sum", total: "sum" },
  { key: "spent", label: "Spent", format: "money", rollup: "sum", total: "sum" },
  { key: "left", label: "Left", format: "money", formula: "=[budget]-[spent]" },
];
sheet.rows = [
  { id: "people", cells: { line: "People" } },
  { id: "salaries", parent: "people", cells: { line: "Salaries", budget: 548000, spent: 41200 } },
  { id: "pension", parent: "people", cells: { line: "Pension", budget: 66000, spent: "=C2*12%" } },
];
```

| Property | Type | Default | What it does |
| --- | --- | --- | --- |
| `columns` | Array | `[]` | See [Columns](#columns). |
| `rows` | Array | `[]` | See [Rows](#rows). Reading it gives the rows as they stand now. |
| `currency` | string | none | The base currency. Totals are in it. |
| `rates` | Object | `{}` | What one unit of another currency is worth in the base: `{ GBP: 1.16 }`. |
| `suggestions`, `notes` | Array | `[]` | See [Suggestions and notes](#suggestions-and-notes). |
| `group-by` | string | none | A column key. Rows gather under a line for each of its values. |
| `filters`, `sort`, `collapsed` | Object, Object, Array | none | The view: `{ category: "travel" }`, `{ column: "amount", descending: true }`, row IDs that are closed. |
| `bar` | boolean | false | Shows the cell's formula in a line above the sheet. |
| `filterable` | boolean | false | Puts a filter under each label. |
| `checks` | boolean | false | Marks likely mistakes. See [Checks](#checks). |
| `readonly` | boolean | false | Cells can be selected and copied, not changed. |
| `negative` | string | `minus` | `parentheses` writes a loss as (1,200). |
| `frozen` | number | 1 | Columns that stay at the start. |
| `label` | string | none | The sheet's accessible name. |
| `newRow` | Function | none | Returns the row to insert, for a product that claims its own IDs. |

Set `--ds-sheet-height` for another height than 24 squares. The height comes from the number of rows, never from the filter, so filtering does not move the page.

## Columns

A column is `{ key, label }` with any of these.

| Field | What it does |
| --- | --- |
| `format` | `text`, `number`, `money`, `percent` or `date`. |
| `places` | Decimals. Money follows its currency, so yen has none. |
| `currency` | The column's currency when it is not the base. |
| `formula` | One formula for every row. Name other columns in brackets: `=[budget]-[spent]`. |
| `rollup` | `sum`, `average`, `min`, `max` or `count` of the rows below a parent. |
| `total` | The same choices for the row at the foot. |
| `readonly` | Its cells cannot be edited. |
| `width` | Squares. Left out, the widest figure sets it, so a number is never cut. |

## Rows

A row is `{ id, cells }`. `parent` puts it under another row. `currency`, `format` and `places` override the column's. `summary` marks a result such as profit, which totals leave out. Decimal points line up even when currencies have different decimals, and a currency is named only where it differs from the base.

## Formulas

A formula starts with `=`. It reads cells (`C7`, `$C$7`), ranges (`C2:C9`, `C:C`) and columns of its own row (`[budget]`, `[jan]:[dec]`). Money converts to the currency of the cell that reads it. A missing rate shows `#RATE!` rather than a wrong amount.

The functions are SUM, AVERAGE, MEDIAN, MIN, MAX, COUNT, COUNTA, PRODUCT, SUMPRODUCT, SUMIF, SUMIFS, AVERAGEIF, COUNTIF, COUNTIFS, ROUND, ROUNDUP, ROUNDDOWN, ABS, INT, MOD, POWER, SQRT, IF, IFERROR, AND, OR, NOT, INDEX, MATCH, XLOOKUP, NPV, IRR, PMT, YEAR and MONTH.

## Keyboard

| Keys | What they do |
| --- | --- |
| Arrows, Tab, Enter | Move. Tab leaves the sheet unless a cell is being edited. |
| Shift and arrows | Extend the selection. |
| ⌘ or Ctrl and arrows | Go to the edge of the figures. |
| Any character, F2 | Replace or edit the cell. |
| Escape | Leave the cell as it was. |
| ⌘Z, ⌘⇧Z | Undo and redo. |
| ⌘C, ⌘X, ⌘V | Copy, cut and paste, also to and from other spreadsheets. |
| ⌘D | Fill down. |
| Alt+= | Sum the figures above or beside. |
| Alt+↑, Alt+↓ | Close or open a row. |
| Alt+Shift+↑, Alt+Shift+↓ | Sort by the column. |
| Alt+Shift+←, Alt+Shift+→ | Change the column's width. |
| Alt+Enter, Alt+Backspace | Accept or dismiss a suggestion. |
| Alt+Shift+Enter, Alt+Shift+Backspace | Insert a row below, delete the selected rows. |

While writing a formula, press or drag over cells to put them in it. Drag the corner of a selection to continue a series. A right click opens the row menu.

Filters take words, `>1000`, `<=50`, `<>0` or `10..20`.

## Changes

Every change asks first with a cancelable `sheet-change`. Its `detail` is `{ changes, added, removed, cause }`, where a change is `{ row, column, value, before }`. Save it, or prevent it to refuse. Undo and redo send the same event with the values reversed, so a product stores one kind of change.

```js
sheet.addEventListener("sheet-change", event => {
  const { changes, added, removed } = event.detail;
  store.save({ changes, added, removed });
});
```

Setting `rows` again with the same IDs keeps the selection and the undo history. `sheet-select` tells which cells are selected, `sheet-view` when a filter, the order or an open row changes. `edit(changes)`, `insertRows("below")`, `removeRows(ids)`, `undo()`, `redo()` and `goTo(row, column)` do the same from code.

## Suggestions and notes

A suggestion never changes a figure on its own. Its cells keep their value on a tint, and an empty cell shows the proposed figure in grey. Selecting one shows the figure before and after, the reason and what it does to the figure it moves most. A suggestion made for a value that has since changed is dropped as `outdated`.

```js
sheet.suggestions = [{
  id: "power", by: "Assistant", note: "October rose as it did last winter",
  changes: [{ row: "power", column: "nov", value: 1890, before: null }],
}];
sheet.notes = [{ row: "salaries", column: "jul", by: "Mara", text: "The yearly rise starts in July" }];
sheet.addEventListener("sheet-suggestion", event => log(event.detail.id, event.detail.outcome));
```

## Tools for an assistant

`sheet.tools()` returns tools with a name, a description, a JSON schema and `run(input)`, ready to hand to a model. `read_sheet`, `explain_cell` and `check_sheet` read. `try_changes` works out what a change would do without making it. `suggest_changes` and `annotate_cell` leave something for a person to decide on. `edit_cells` exists only with `tools({ write: true })`, and a person can undo it.

```js
const tools = sheet.tools({ by: "Assistant" });
const result = tools.find(tool => tool.name === call.name).run(call.input);
```

An assistant names the layout it read. When rows have moved since, the tool refuses and asks it to read again, so a change never lands on the wrong row.

## Checks

With `checks`, a corner marks a formula that fails, a formula unlike its neighbours, a typed number among formulas, a number stored as text and a sum that leaves out the figures just above it. The line under the sheet says what is wrong and offers a fix when there is one.
