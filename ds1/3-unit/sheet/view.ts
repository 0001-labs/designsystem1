import { SheetError, type SheetResult } from "./formula";
import { readNumber } from "./format";
import type { SheetModel } from "./model";

export interface SheetSort { column: string; descending?: boolean }
export interface SheetViewOptions {
  filters?: Readonly<Record<string, string>>;
  sort?: SheetSort;
  groupBy?: string;
  closed: ReadonlySet<string>;
}
export type ViewLine =
  | { kind: "row"; id: string; row: number; depth: number; open?: boolean }
  | { kind: "group"; id: string; label: string; rows: number[]; open: boolean };
export interface SheetView { lines: ViewLine[]; tree: boolean; filtered: boolean; included(row: number): boolean }

export function filterTest(rule: string): (value: SheetResult, text: string) => boolean {
  const source = rule.trim();
  const range = /^(.+?)\.\.(.+)$/.exec(source), low = range && readNumber(range[1]!), high = range && readNumber(range[2]!);
  if (low && high) return value => typeof value === "number" && value >= low.value && value <= high.value;
  const [, sign, rest] = /^(<>|<=|>=|<|>|=)\s*(.+)$/.exec(source) ?? [];
  if (!sign) { const wanted = source.toLowerCase(); return (_, text) => text.toLowerCase().includes(wanted); }
  const number = readNumber(rest!)?.value, wanted = rest!.trim().toLowerCase();
  if (sign === "=" || sign === "<>") return (value, text) => (text.toLowerCase() === wanted || (number !== undefined && value === number)) === (sign === "=");
  return value => {
    const order = typeof value === "number" && number !== undefined ? value - number : typeof value === "string" && number === undefined ? value.toLowerCase().localeCompare(wanted) : NaN;
    return sign === "<" ? order < 0 : sign === ">" ? order > 0 : sign === "<=" ? order <= 0 : order >= 0;
  };
}

function order(left: SheetResult, right: SheetResult, descending: boolean): number {
  const rank = (value: SheetResult) => (typeof value === "number" ? 0 : value === null || value === "" ? 3 : value instanceof SheetError ? 2 : 1);
  if (rank(left) !== rank(right)) return rank(left) - rank(right);
  const by = typeof left === "number" ? left - (right as number) : String(left ?? "").localeCompare(String(right ?? ""), undefined, { numeric: true, sensitivity: "base" });
  return descending ? -by : by;
}

export function buildView(model: SheetModel, { filters = {}, sort, groupBy, closed }: SheetViewOptions): SheetView {
  const tests = Object.entries(filters).flatMap(([key, rule]) => (rule.trim() && model.columnIndex(key) >= 0 ? [{ column: model.columnIndex(key), passes: filterTest(rule) }] : []));
  const filtered = tests.length > 0;
  const matched = new Set<number>(), shown = new Set<number>();
  const include = (row: number) => { if (matched.has(row)) return; matched.add(row); shown.add(row); model.childrenOf(row).forEach(include); };
  const worked = (row: number, column: number) => { const source = model.source(row, column); return source.kind === "rollup" || (source.kind === "formula" && source.shared); };
  if (filtered) model.rows.forEach((_, row) => {
    if (model.childrenOf(row).length && tests.some(({ column }) => worked(row, column))) return;
    if (!tests.every(({ column, passes }) => passes(model.value(row, column), model.text(row, column).text))) return;
    include(row);
    for (let at = model.parentOf(row); at >= 0; at = model.parentOf(at)) shown.add(at);
  });
  const included = (row: number) => !filtered || matched.has(row);
  const visible = (row: number) => !filtered || shown.has(row);
  const by = sort ? model.columnIndex(sort.column) : -1;
  const sorted = (rows: readonly number[]) => (by < 0 ? [...rows] : [...rows].sort((a, b) =>
    Number(Boolean(model.rows[a]!.summary)) - Number(Boolean(model.rows[b]!.summary)) || order(model.value(a, by), model.value(b, by), Boolean(sort!.descending)) || a - b));
  const lines: ViewLine[] = [];
  const grouping = groupBy ? model.columnIndex(groupBy) : -1;
  if (grouping >= 0) {
    const groups = new Map<string, number[]>();
    model.rows.forEach((row, index) => {
      if (row.summary || model.childrenOf(index).length || !visible(index)) return;
      const label = model.text(index, grouping).text, members = groups.get(label);
      if (members) members.push(index); else groups.set(label, [index]);
    });
    for (const [label, rows] of groups) {
      const id = "group:" + label, open = !closed.has(id);
      lines.push({ kind: "group", id, label, rows, open });
      if (open) for (const row of sorted(rows)) lines.push({ kind: "row", id: model.rows[row]!.id, row, depth: 1 });
    }
    return { lines, tree: true, filtered, included };
  }
  let tree = false;
  const walk = (rows: readonly number[], depth: number) => {
    for (const row of sorted(rows)) {
      const { id } = model.rows[row]!, children = model.childrenOf(row);
      if (children.length) tree = true;
      if (!visible(row)) continue;
      const open = children.length ? filtered || !closed.has(id) : undefined;
      lines.push({ kind: "row", id, row, depth, open });
      if (open) walk(children, depth + 1);
    }
  };
  walk(model.roots(), 0);
  return { lines, tree, filtered, included };
}
