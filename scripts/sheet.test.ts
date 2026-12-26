import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { sheetTools, type SheetNote, type SheetSuggestion } from "../ds1/3-unit/sheet/agent";
import { checkSheet } from "../ds1/3-unit/sheet/checks";
import { SheetError } from "../ds1/3-unit/sheet/formula";
import { cellText, readInput, readTable, writeTable } from "../ds1/3-unit/sheet/format";
import { SheetModel, type SheetColumn, type SheetRow } from "../ds1/3-unit/sheet/model";
import { buildView } from "../ds1/3-unit/sheet/view";
import { BUDGET, SPENDING } from "../website/src/lib/budget-example";

function sheet(columns: SheetColumn[], rows: SheetRow[], currency?: string, rates: Record<string, number> = {}) {
  const model = new SheetModel();
  model.setColumns(columns);
  model.setMoney(currency, rates);
  model.setRows(rows);
  return model;
}
const at = (model: SheetModel, cell: string) => { const { row, column } = model.find(cell)!; const value = model.value(row, column); return value instanceof SheetError ? value.code : value; };
const sum = (formula: string) => at(sheet([{ key: "a", label: "A" }], [{ id: "1", cells: { a: formula } }]), "A1");
const money = (): SheetModel => sheet([{ key: "name", label: "Name" }, { key: "plan", label: "Plan", format: "money", rollup: "sum", total: "sum" }, { key: "spent", label: "Spent", format: "money", rollup: "sum" }, { key: "left", label: "Left", format: "money", formula: "=[plan]-[spent]" }], [
  { id: "people", cells: { name: "People" } },
  { id: "pay", parent: "people", cells: { name: "Pay", plan: 1000, spent: 400 } },
  { id: "pension", parent: "people", cells: { name: "Pension", plan: "=B2*12%", spent: 50 } },
  { id: "tools", cells: { name: "Tools", plan: 100, spent: 20 }, currency: "GBP" },
], "EUR", { GBP: 1.2 });

test("Sheet formulas are exact and say why they fail", () => {
  assert.equal(sum("=0.1+0.2"), 0.3);
  assert.equal(sum("=ROUND(1.005,2)"), 1.01);
  assert.equal(sum("=-2^2"), 4);
  assert.equal(sum("=(1+2)*3%"), 0.09);
  assert.equal(sum("=1/0"), "#DIV/0!");
  assert.equal(sum("=NOPE(1)"), "#NAME?");
  assert.equal(sum("=A1"), "#CYCLE!");
  assert.equal(sum("=B1"), "#REF!");
  assert.equal(sum("=IFERROR(1/0,7)"), 7);
});

test("Sheet rollups and totals convert money once and count each figure once", () => {
  const model = money();
  assert.equal(at(model, "B1"), 1120);
  assert.equal(at(model, "D1"), 670);
  assert.equal(model.aggregate(model.lines(1), 1, "sum"), 1240);
  model.setMoney("EUR", {});
  assert.equal((model.aggregate(model.lines(1), 1, "sum") as SheetError).code, "#RATE!");
});

test("Sheet edits undo exactly and formulas follow moved rows", () => {
  const model = money();
  model.commit(model.plan([{ row: "pay", column: "plan", value: 2000 }])!);
  assert.equal(at(model, "B3"), 240);
  model.commit(model.planInsert(1, [{ id: "new", parent: "people", cells: { name: "New" } }])!);
  assert.equal(model.raw(3, 1), "=B3*12%");
  model.undo();
  model.undo();
  assert.equal(model.raw(2, 1), "=B2*12%");
  assert.equal(at(model, "B1"), 1120);
  model.commit(model.planRemove(["pay"])!);
  assert.equal(at(model, "B2"), "#REF!");
  model.undo();
  assert.equal(at(model, "B3"), 120);
});

test("Sheet figures read what people type and keep decimal points in line", () => {
  assert.equal(readInput("(1,200)", "money"), -1200);
  assert.equal(readInput("7%", "percent"), 0.07);
  const yen = cellText(500, { format: "money", currency: "JPY", decimals: 2 }), euro = cellText(500, { format: "money", currency: "EUR", decimals: 2 });
  assert.equal(yen.text.length + yen.after.length, euro.text.length + euro.after.length);
  const table = [["a\tb", 'say "hi"'], ["two\nlines", "1"]];
  assert.deepEqual(readTable(writeTable(table)), table);
});

test("Sheet checks find a figure typed over a formula and offer the formula back", () => {
  const model = sheet([{ key: "a", label: "A" }, { key: "b", label: "B", format: "number" }], [1, 2, 3, 4].map(n => ({ id: String(n), cells: { a: n, b: n === 3 ? 99 : "=A" + n + "*2" } })));
  const [finding, ...rest] = checkSheet(model);
  assert.equal(rest.length, 0);
  assert.equal(finding!.rule, "typed-over");
  assert.equal(finding!.cell, "B3");
  assert.deepEqual(finding!.fix, [{ row: "3", column: "b", value: "=A3*2" }]);
  const beside = (formula: string) => checkSheet(sheet([{ key: "a", label: "A" }, { key: "b", label: "B", format: "number" }], [1, 2, 3, 4].map(n => ({ id: String(n), cells: { a: n, b: n === 3 ? formula : "=A" + n + "*2" } })))).map(({ rule }) => rule);
  assert.deepEqual(beside("=A2*2"), ["different-formula"]);
  assert.deepEqual(beside("=A3*2+5"), []);
});

test("Sheet tools propose without changing and refuse an old layout", () => {
  const model = money(), suggestions: SheetSuggestion[] = [], notes: SheetNote[] = [];
  const host = { model, suggest: (item: SheetSuggestion) => { suggestions.push(item); }, annotate: (item: SheetNote) => { notes.push(item); }, edit: () => true };
  const tools = sheetTools(host, { by: "Assistant" }), run = (name: string, input: Record<string, unknown>) => tools.find(tool => tool.name === name)!.run(input);
  assert.equal(tools.some(tool => tool.name === "edit_cells"), false);
  assert.equal(sheetTools(host, { write: true }).some(tool => tool.name === "edit_cells"), true);
  const { layout } = model;
  run("suggest_changes", { layout, note: "Fewer hours", changes: [{ cell: "B2", value: 900 }] });
  assert.equal(at(model, "B2"), 1000);
  assert.deepEqual(suggestions[0]!.changes, [{ row: "pay", column: "plan", value: 900, before: 1000 }]);
  run("annotate_cell", { cell: "B2", text: "Agreed in May" });
  assert.equal(notes[0]!.row, "pay");
  model.commit(model.planRemove(["tools"])!);
  assert.throws(() => run("try_changes", { layout, changes: [{ cell: "B2", value: 1 }] }), /Read it again/);
});

test("Sheet filters keep parents and total only what matches", () => {
  const model = money(), view = buildView(model, { filters: { spent: ">100" }, closed: new Set() });
  assert.equal(view.filtered, true);
  assert.deepEqual(view.lines.map(line => line.id), ["people", "pay"]);
  assert.equal(model.aggregate(model.lines(1, view.included), 1, "sum"), 1000);
});

test("Sheet examples hold together", () => {
  const model = sheet(BUDGET.columns, BUDGET.rows, BUDGET.currency, BUDGET.rates);
  const findings = checkSheet(model);
  assert.deepEqual(findings.map(({ rule, cell }) => rule + " " + cell), ["typed-over K8"]);
  assert.equal(at(model, "N19"), (at(model, "N1") as number) - (at(model, "N5") as number));
  for (const { changes } of BUDGET.suggestions) for (const { row, column, before } of changes) assert.equal(model.raw(model.rowIndex(row), model.columnIndex(column)), before);
  const spending = sheet(SPENDING.columns, SPENDING.rows, SPENDING.currency, SPENDING.rates);
  assert.deepEqual(checkSheet(spending), []);
  assert.equal(typeof spending.aggregate(spending.lines(3), 3, "sum"), "number");
});

test("Sheet words are translated in every language", () => {
  const source = ["ds-sheet.ts", "sheet/checks.ts"].map(name => readFileSync(new URL("../ds1/3-unit/" + name, import.meta.url), "utf8")).join("\n");
  const words = [...source.matchAll(/(?:getText|figure)\((?:[\w.]+ \? )?"([^"]+)"/g), ...source.matchAll(/"#[^"]+": "([^"]+)"/g), ...source.matchAll(/note\("[a-z-]+", "([^"]+)"/g)].map(match => match[1]!);
  assert.ok(words.length > 25);
  const shared = new URL("../ds1/1-root/translations/", import.meta.url), own = new URL("../ds1/3-unit/sheet/words/", import.meta.url);
  const read = (name: string, folder: URL) => Object.values(JSON.parse(readFileSync(new URL(name, folder), "utf8")) as Record<string, Record<string, string>>)[0]!;
  assert.deepEqual(readdirSync(own).sort(), readdirSync(shared).map(name => "sheet-" + name).sort());
  for (const name of readdirSync(shared)) {
    const general = read(name, shared), sheet = read("sheet-" + name, own);
    assert.deepEqual(words.filter(word => !general[word] && !sheet[word]), [], name);
    assert.deepEqual(Object.keys(sheet).filter(word => general[word]), [], name);
  }
});
