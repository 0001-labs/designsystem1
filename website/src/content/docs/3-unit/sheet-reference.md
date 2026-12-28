---
title: Spreadsheet reference
description: Details and options for Spreadsheet, to look up after reading the guide.
---

Read the [Spreadsheet](/3-unit/sheet/) guide first.

## Changes

Every change asks first with a cancelable `sheet-change`. Its `detail` is `{ changes, added, removed, cause }`, where a change is `{ row, column, value, before }`. Save it, or prevent it to refuse. Undo and redo send the same event with the values reversed, so a product stores one kind of change.

```js
sheet.addEventListener("sheet-change", event => {
  const { changes, added, removed } = event.detail;
  store.save({ changes, added, removed });
});
```

Setting `rows` again with the same IDs keeps the selection and the undo history. `sheet-select` tells which cells are selected, `sheet-view` when a filter, the order or an open row changes. `edit(changes)`, `insertRows("below")`, `removeRows(ids)`, `undo()`, `redo()` and `goTo(row, column)` do the same from code.

## Tools for an assistant

`sheet.tools()` returns tools with a name, a description, a JSON schema and `run(input)`, ready to hand to a model. `read_sheet`, `explain_cell` and `check_sheet` read. `try_changes` works out what a change would do without making it. `suggest_changes` and `annotate_cell` leave something for a person to decide on. `edit_cells` exists only with `tools({ write: true })`, and a person can undo it.

```js
const tools = sheet.tools({ by: "Assistant" });
const result = tools.find(tool => tool.name === call.name).run(call.input);
```

An assistant names the layout it read. When rows have moved since, the tool refuses and asks it to read again, so a change never lands on the wrong row.

## Checks

With `checks`, a corner marks a formula that fails, a formula unlike its neighbours, a typed number among formulas, a number stored as text and a sum that leaves out the figures just above it. The line under the sheet says what is wrong and offers a fix when there is one.
