import { SheetError, cellName, formulaAreas, formulaPattern, isFormula, readFormula, rewriteReferences, shiftFormula, writeReference } from "./formula";
import { readNumber } from "./format";
import type { SheetEdit, SheetModel } from "./model";

export type SheetRule = "error" | "different-formula" | "typed-over" | "number-as-text" | "short-range";
export interface SheetFinding { rule: SheetRule; row: string; column: string; cell: string; message: string; about?: string; fix?: SheetEdit[] }

const ERROR_WORDS: Record<SheetError["code"], string> = {
  "#DIV/0!": "Divides by zero",
  "#REF!": "Refers to a cell that is gone",
  "#NAME?": "Unknown name: {name}",
  "#VALUE!": "Expects a number",
  "#CYCLE!": "The formula refers to itself",
  "#NUM!": "Has no result",
  "#N/A": "No match",
  "#RATE!": "No exchange rate for {name}",
  "#ERROR!": "The formula cannot be read",
};

export const errorWords = (error: SheetError) => ERROR_WORDS[error.code];

export function checkSheet(model: SheetModel): SheetFinding[] {
  model.settle();
  const findings: SheetFinding[] = [];
  const at = (row: number, column: number) => ({ row: model.rows[row]!.id, column: model.columns[column]!.key });
  const typed = (row: number, column: number) => { const raw = model.rows[row] && model.columns[column] ? model.raw(row, column) : null; return isFormula(raw) ? raw : undefined; };
  const pattern = (row: number, column: number) => { const formula = typed(row, column); return formula && formulaPattern(formula, row, column); };
  const kind = (row: number, column: number) => pattern(row, column) ?? (model.rows[row] && model.columns[column] ? typeof model.raw(row, column) : undefined);
  const run = (row: number, column: number, dr: number, dc: number, wanted: string | undefined) => {
    let length = 0;
    for (const sign of [-1, 1]) for (let step = sign; kind(row + step * dr, column + step * dc) === wanted; step += sign) length++;
    return length;
  };
  const neighbour = (row: number, column: number): string | undefined => {
    const own = kind(row, column);
    for (const [dr, dc] of [[0, 1], [1, 0]] as const) {
      const before = pattern(row - dr, column - dc);
      if (!before || before === own || before !== pattern(row + dr, column + dc)) continue;
      if (run(row, column, dr, dc, before) > run(row, column, dc, dr, own)) return shiftFormula(typed(row - dr, column - dc)!, dr, dc);
    }
    return undefined;
  };
  const reads = (formula: string, row: number) => JSON.stringify(formulaAreas(formula, { row, rows: model.rows.length, columns: model.columns.length, column: key => model.columnIndex(key) }));
  const longer = (row: number, column: number): string | undefined => {
    const formula = typed(row, column), node = formula ? readFormula(formula) : undefined;
    if (node?.kind !== "call" || node.name !== "SUM" || node.args.length !== 1) return undefined;
    const area = node.args[0]!;
    if (area.kind !== "area" || area.single || area.from.column !== column || area.to.column !== column || area.to.row >= row - 1) return undefined;
    let bottom = area.to.row;
    while (bottom + 1 < row && typeof model.raw(bottom + 1, column) === "number" && !model.rows[bottom + 1]!.summary) bottom++;
    return bottom === area.to.row ? undefined : rewriteReferences(formula!, (from, to) => writeReference(from) + ":" + writeReference({ ...to!, row: bottom }));
  };

  for (let row = 0; row < model.rows.length; row++) for (let column = 0; column < model.columns.length; column++) {
    const place = at(row, column), cell = cellName(row, column);
    const note = (rule: SheetRule, message: string, fixed?: string | number, about?: string) =>
      findings.push({ rule, ...place, cell, message, about, fix: fixed === undefined || !model.editable(row, column) ? undefined : [{ ...place, value: fixed }] });
    const value = model.value(row, column), raw = model.raw(row, column);
    if (value instanceof SheetError) {
      const inherited = model.precedents(row, column).some(from => model.value(from.row, from.column) instanceof SheetError);
      if (!inherited || value.code === "#CYCLE!") note("error", errorWords(value), undefined, value.about);
      continue;
    }
    if (raw === null || !model.isNumeric(column)) continue;
    const expected = neighbour(row, column);
    if (isFormula(raw)) {
      if (expected && reads(expected, row) !== reads(raw, row)) { note("different-formula", "This formula differs from the ones beside it", expected); continue; }
      const extended = longer(row, column);
      if (extended) note("short-range", "The sum leaves out the numbers just above it", extended);
    } else if (typeof raw === "string") {
      const read = readNumber(raw);
      if (read) note("number-as-text", "This number is stored as text", read.value);
    } else if (expected) note("typed-over", "A typed number stands where the cells beside it have a formula", expected);
  }
  return findings;
}
