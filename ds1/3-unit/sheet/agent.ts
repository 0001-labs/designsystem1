import { checkSheet } from "./checks";
import { SheetError, cellName, columnName, readReference, type SheetResult, type SheetValue } from "./formula";
import type { SheetEdit, SheetModel } from "./model";

export interface SheetSuggestion { id: string; by?: string; note?: string; changes: (SheetEdit & { before?: SheetValue })[] }
export interface SheetNote { row: string; column: string; text: string; by?: string }
export interface SheetTool {
  name: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, unknown>; required?: string[]; additionalProperties: false };
  run(input: Record<string, unknown>): unknown;
}
export interface SheetToolOptions { by?: string; write?: boolean; id?: () => string }
export interface SheetToolHost {
  model: SheetModel;
  suggest(suggestion: SheetSuggestion): void;
  annotate(note: SheetNote): void;
  edit(edits: SheetEdit[]): boolean;
}

const PAGE = 200;
const text = { type: "string" } as const;
const CHANGES = {
  type: "array", minItems: 1,
  items: { type: "object", additionalProperties: false, required: ["cell", "value"], properties: {
    cell: { type: "string", description: "Cell address, such as C7" },
    value: { type: ["string", "number", "boolean", "null"], description: "A plain number, words, or a formula that starts with =. Percentages are fractions: 0.05 is 5%. null empties the cell" },
  } },
};
const LAYOUT = { type: "integer", description: "The layout number from read_sheet. Addresses from an older layout are refused, because rows have moved since" };
const plain = (value: SheetResult) => (value instanceof SheetError ? value.code : value);

export function readSheet(model: SheetModel, range?: string) {
  const width = model.columns.length, height = model.rows.length;
  let top = 0, left = 0, bottom = height - 1, right = width - 1;
  if (range) {
    const sides = range.split(":").map(readReference), from = sides[0], to = sides[1] ?? from;
    if (!from || !to || sides.length > 2) throw new Error("Write the range as A1:F40");
    [top, bottom] = [Math.min(from.row, to.row), Math.min(height - 1, Math.max(from.row, to.row))];
    [left, right] = [Math.min(from.column, to.column), Math.min(width - 1, Math.max(from.column, to.column))];
  }
  const last = Math.min(bottom, top + PAGE - 1);
  const span = (from: number) => cellName(from, left) + ":" + cellName(bottom, right);
  return {
    layout: model.layout,
    currency: model.base,
    size: { rows: height, columns: width },
    columns: model.columns.slice(left, right + 1).map((column, index) => ({ letter: columnName(left + index), key: column.key, label: column.label, format: model.headFormat(left + index).format, formula: column.formula, rollup: column.rollup })),
    rows: model.rows.slice(top, last + 1).map((row, offset) => {
      const at = top + offset, cells: Record<string, unknown> = {};
      for (let column = left; column <= right; column++) {
        const value = plain(model.value(at, column)), source = model.source(at, column);
        if (value === null || value === "") continue;
        cells[columnName(column)] = source.kind === "formula" ? { value, formula: source.formula } : source.kind === "rollup" ? { value, rollup: source.how } : value;
      }
      return { row: at + 1, id: row.id, parent: row.parent, currency: row.currency, summary: row.summary, cells };
    }),
    next: last < bottom ? span(last + 1) : undefined,
  };
}

export function sheetTools(host: SheetToolHost, { by, write = false, id = () => crypto.randomUUID() }: SheetToolOptions = {}): SheetTool[] {
  const { model } = host;
  const find = (cell: unknown) => {
    const place = model.find(String(cell));
    if (!place) throw new Error("No cell " + String(cell) + " in this sheet");
    return place;
  };
  const edits = (input: Record<string, unknown>) => {
    if (input.layout !== model.layout) throw new Error("Rows have moved since you read the sheet. Read it again");
    if (!Array.isArray(input.changes) || !input.changes.length) throw new Error("Give at least one change");
    return input.changes.map(({ cell, value }: { cell: string; value: SheetValue }) => {
      const { row, column } = find(cell);
      if (!model.editable(row, column)) throw new Error(cell + " cannot be edited");
      if (value === undefined || (value !== null && typeof value === "object") || (typeof value === "number" && !Number.isFinite(value))) throw new Error("Give " + cell + " a number, words, a formula or null");
      return { row: model.rows[row]!.id, column: model.columns[column]!.key, value, before: model.raw(row, column) };
    });
  };
  const address = (row: string, column: string) => cellName(model.rowIndex(row), model.columnIndex(column));
  const effects = (changes: SheetEdit[]) => model.preview(changes).map(effect => ({ cell: address(effect.row, effect.column), label: model.rowLabel(model.rowIndex(effect.row)), before: plain(effect.before), after: plain(effect.after) }));
  const tool = (name: string, description: string, properties: Record<string, unknown>, required: string[], run: SheetTool["run"]): SheetTool => ({ name, description, inputSchema: { type: "object", properties, required, additionalProperties: false }, run });
  const change = { changes: CHANGES, layout: LAYOUT };

  return [
    tool("read_sheet", "Read the sheet's columns, rows, values and formulas. Long sheets come in pages: read next until it is absent.", { range: { type: "string", description: "Such as A1:F40. Leave out for the whole sheet" } }, [], input => readSheet(model, input.range === undefined ? undefined : String(input.range))),
    tool("explain_cell", "Show how one cell is worked out: its formula and the cells it reads.", { cell: text }, ["cell"], input => {
      const { row, column } = find(input.cell), source = model.source(row, column), reads = model.precedents(row, column);
      return {
        cell: cellName(row, column), row: model.rowLabel(row), column: model.columns[column]!.label, value: plain(model.value(row, column)), currency: model.format(row, column).currency, source,
        reads: reads.slice(0, PAGE).map(place => ({ cell: cellName(place.row, place.column), label: model.rowLabel(place.row), value: plain(model.value(place.row, place.column)), currency: model.format(place.row, place.column).currency })),
        more: Math.max(0, reads.length - PAGE) || undefined,
      };
    }),
    tool("check_sheet", "Find likely mistakes: errors, formulas that differ from their neighbours, typed numbers among formulas, numbers stored as text and sums that leave rows out.", {}, [], () => checkSheet(model).map(({ rule, cell, message, about, fix }) => ({ rule, cell, message, about, fix: fix?.[0]?.value }))),
    tool("try_changes", "Work out what changes would do to every other cell, without changing the sheet.", change, ["changes", "layout"], input => ({ effects: effects(edits(input)) })),
    tool("suggest_changes", "Propose changes for the person to accept or dismiss. The sheet keeps its values until they accept.", { ...change, note: { type: "string", description: "One short sentence on why" } }, ["changes", "layout", "note"], input => {
      const changes = edits(input), suggestion = { id: id(), by, note: String(input.note ?? ""), changes };
      host.suggest(suggestion);
      return { id: suggestion.id, effects: effects(changes) };
    }),
    tool("annotate_cell", "Leave a short note on a cell.", { cell: text, text }, ["cell", "text"], input => {
      const { row, column } = find(input.cell);
      host.annotate({ row: model.rows[row]!.id, column: model.columns[column]!.key, text: String(input.text), by });
      return { noted: cellName(row, column) };
    }),
    ...(write ? [tool("edit_cells", "Change cells at once. The person can undo it.", change, ["changes", "layout"], input => {
      const changes = edits(input), changed = effects(changes);
      if (!host.edit(changes)) throw new Error("The page refused these changes");
      return { effects: changed };
    })] : []),
  ];
}
