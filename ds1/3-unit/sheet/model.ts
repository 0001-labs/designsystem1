import { SheetError, clean, columnIndex, exactSum, formulaAreas, isFormula, remapRows, runFormula, shiftFormula, type SheetResult, type SheetValue } from "./formula";
import { cellText, placesOf, type CellFormat, type CellText, type SheetFormat, type SheetNegative } from "./format";

export type SheetRollup = "sum" | "average" | "min" | "max" | "count";
export interface SheetColumn {
  key: string;
  label: string;
  format?: SheetFormat;
  places?: number;
  currency?: string;
  width?: number;
  formula?: string;
  rollup?: SheetRollup;
  total?: SheetRollup;
  readonly?: boolean;
}
export interface SheetRow {
  id: string;
  cells: Record<string, SheetValue | undefined>;
  parent?: string;
  format?: SheetFormat;
  places?: number;
  currency?: string;
  summary?: boolean;
  readonly?: boolean;
}
export interface SheetEdit { row: string; column: string; value: SheetValue }
export interface SheetChange extends SheetEdit { before: SheetValue }
export interface PlacedRow { at: number; row: SheetRow }
export interface SheetStep { changes: SheetChange[]; added: PlacedRow[]; removed: PlacedRow[] }
export interface SheetEffect { row: string; column: string; before: SheetResult; after: SheetResult }
export type CellSource = { kind: "empty" } | { kind: "value"; value: SheetValue } | { kind: "formula"; formula: string; shared: boolean } | { kind: "rollup"; how: SheetRollup };
export interface CellPlace { row: number; column: number }
export interface SheetTally { count: number; sum: SheetResult; average: SheetResult; format: CellFormat }

const ROW_META = ["id", "parent", "format", "places", "currency", "summary", "readonly"] as const;
const filled = (value: SheetValue | undefined): value is Exclude<SheetValue, null> => value !== undefined && value !== null && value !== "";
const same = (left: SheetResult, right: SheetResult) => left === right || (left instanceof SheetError && right instanceof SheetError && left.code === right.code);

export class SheetModel {
  columns: readonly SheetColumn[] = [];
  rows: SheetRow[] = [];
  negative: SheetNegative = "minus";
  layout = 0;
  private currency: string | undefined;
  private rates: Readonly<Record<string, number>> = {};
  private rowAt = new Map<string, number>();
  private columnAt = new Map<string, number>();
  private children: number[][] = [];
  private parents: number[] = [];
  private formats: SheetFormat[] = [];
  private decimals: number[] = [];
  private results = new Map<number, SheetResult>();
  private dependents = new Map<number, Set<number>>();
  private settled = false;
  private past: SheetStep[] = [];
  private future: SheetStep[] = [];

  base: string | undefined;
  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }

  setColumns(columns: readonly SheetColumn[]) {
    this.columns = columns;
    this.columnAt = new Map(columns.map((column, index) => [column.key, index]));
    this.rebuild();
  }

  setMoney(currency: string | undefined, rates: Readonly<Record<string, number>> = {}) {
    this.currency = currency || undefined;
    this.rates = rates;
    this.rebuild(false);
  }

  setRows(rows: readonly SheetRow[]) {
    const kept = rows.length === this.rows.length && rows.every((row, index) => ROW_META.every(name => row[name] === this.rows[index]![name]));
    if (kept) {
      const changes = rows.flatMap((row, index) => this.columns.flatMap(({ key }) => {
        const before = this.rows[index]!.cells[key] ?? null, value = row.cells[key] ?? null;
        return before === value ? [] : [{ row: row.id, column: key, value, before }];
      }));
      if (changes.length) this.write(changes, "value");
      return;
    }
    this.rows = rows.map(row => ({ ...row, cells: { ...row.cells } }));
    this.past = [];
    this.future = [];
    this.rebuild();
  }

  private rebuild(moved = true) {
    if (moved) this.layout++;
    this.rowAt = new Map(this.rows.map((row, index) => [row.id, index]));
    this.parents = this.rows.map((row, index) => { const parent = row.parent === undefined ? -1 : this.rowAt.get(row.parent) ?? -1; return parent === index ? -1 : parent; });
    this.parents.forEach((_, index) => {
      const seen = new Set([index]);
      for (let at = this.parents[index]!; at >= 0; at = this.parents[at]!) {
        if (seen.has(at)) { this.parents[index] = -1; break; }
        seen.add(at);
      }
    });
    this.base = this.currency ?? this.columns.find(column => column.currency)?.currency;
    this.children = this.rows.map(() => []);
    this.parents.forEach((parent, index) => { if (parent >= 0) this.children[parent]!.push(index); });
    this.formats = this.columns.map(column => column.format ?? this.inferred(column));
    this.decimals = this.columns.map((_, index) => this.rows.reduce((most, _row, row) => Math.max(most, placesOf(this.look(row, index)) ?? 0), 0));
    this.results.clear();
    this.dependents.clear();
    this.settled = false;
  }

  private inferred(column: SheetColumn): SheetFormat {
    if (column.currency) return "money";
    if (column.formula || column.rollup) return "number";
    const first = this.rows.find(row => filled(row.cells[column.key]))?.cells[column.key];
    return typeof first === "number" || isFormula(first) ? "number" : "text";
  }

  private look(row: number, column: number): CellFormat {
    const line = this.rows[row], head = this.columns[column]!, shared = this.formats[column]!;
    const words = shared === "text" || shared === "date";
    const format = words ? shared : line?.format ?? shared;
    const own = !words && line?.format !== undefined && line.format !== shared;
    return { format, places: words ? undefined : line?.places ?? (own ? undefined : head.places), currency: format === "money" ? line?.currency ?? head.currency ?? this.base : undefined };
  }

  rowIndex(id: string): number { return this.rowAt.get(id) ?? -1; }
  columnIndex(key: string): number { return this.columnAt.get(key) ?? -1; }
  parentOf(row: number): number { return this.parents[row] ?? -1; }
  childrenOf(row: number): readonly number[] { return this.children[row] ?? []; }
  roots(): number[] { return this.rows.flatMap((_, index) => (this.parents[index]! < 0 ? [index] : [])); }
  isNumeric(column: number): boolean { return !["text", "date"].includes(this.formats[column] ?? "text"); }
  format(row: number, column: number): CellFormat { return { ...this.look(row, column), negative: this.negative, decimals: this.decimals[column] }; }
  headFormat(column: number): CellFormat {
    const head = this.columns[column]!, format = this.formats[column]!;
    return { format, places: head.places, currency: format === "money" ? head.currency ?? this.base : undefined, negative: this.negative, decimals: this.decimals[column] };
  }
  raw(row: number, column: number): SheetValue { return this.rows[row]?.cells[this.columns[column]?.key ?? ""] ?? null; }

  editable(row: number, column: number): boolean {
    return Boolean(this.rows[row] && this.columns[column]) && !this.rows[row]!.readonly && !this.columns[column]!.readonly;
  }

  source(row: number, column: number): CellSource {
    const raw = this.raw(row, column), head = this.columns[column]!;
    if (filled(raw)) return isFormula(raw) ? { kind: "formula", formula: raw, shared: false } : { kind: "value", value: raw };
    const parent = this.childrenOf(row).length > 0;
    if (parent && head.rollup) return { kind: "rollup", how: head.rollup };
    if (head.formula && (parent || this.columns.some((other, index) => index > 0 && filled(this.rows[row]!.cells[other.key])))) return { kind: "formula", formula: head.formula, shared: true };
    return { kind: "empty" };
  }

  private scope(row: number, column: number) {
    const target = this.look(row, column).currency ?? this.base;
    return {
      row, rows: this.rows.length, columns: this.columns.length,
      column: (key: string) => this.columnIndex(key),
      cell: (r: number, c: number) => (this.rows[r] && this.columns[c] ? this.exchanged(r, c, target) : new SheetError("#REF!")),
    };
  }

  private exchanged(row: number, column: number, to: string | undefined): SheetResult {
    const value = this.results.get(this.key(row, column)) ?? null;
    if (typeof value !== "number") return value;
    const from = this.look(row, column).currency;
    if (!from || !to || from === to) return value;
    const rate = (code: string) => (code === this.base ? 1 : this.rates[code]);
    const [give, take] = [rate(from), rate(to)];
    return give && take ? (value * give) / take : new SheetError("#RATE!", give ? to : from);
  }

  private key(row: number, column: number) { return row * this.columns.length + column; }
  private place(key: number): CellPlace { const width = this.columns.length; return { row: Math.floor(key / width), column: key % width }; }

  private contributors(row: number, column: number): number[] {
    return this.childrenOf(row).flatMap(child => {
      if (this.rows[child]!.summary) return [];
      return this.source(child, column).kind === "rollup" ? this.contributors(child, column) : [child];
    });
  }

  precedents(row: number, column: number): CellPlace[] {
    const source = this.source(row, column);
    if (source.kind === "rollup") return this.contributors(row, column).map(child => ({ row: child, column }));
    if (source.kind !== "formula") return [];
    return formulaAreas(source.formula, this.scope(row, column)).flatMap(area => {
      const places: CellPlace[] = [];
      for (let r = area.top; r <= Math.min(area.bottom, this.rows.length - 1); r++) for (let c = area.left; c <= Math.min(area.right, this.columns.length - 1); c++) places.push({ row: r, column: c });
      return places;
    });
  }

  value(row: number, column: number): SheetResult {
    if (!this.rows[row] || !this.columns[column]) return null;
    const wanted = this.key(row, column);
    if (!this.results.has(wanted)) this.compute(wanted);
    return this.results.get(wanted)!;
  }

  private compute(wanted: number) {
    const stack = [wanted], open = new Set<number>();
    while (stack.length) {
      const key = stack[stack.length - 1]!;
      if (this.results.has(key)) { stack.pop(); continue; }
      const { row, column } = this.place(key), source = this.source(row, column);
      if (source.kind === "empty" || source.kind === "value") {
        this.results.set(key, source.kind === "value" ? source.value : null);
        stack.pop();
        continue;
      }
      if (open.has(key)) {
        this.results.set(key, source.kind === "formula" ? runFormula(source.formula, this.scope(row, column)) : this.gather(this.contributors(row, column), column, source.how, this.look(row, column).currency));
        open.delete(key);
        stack.pop();
        continue;
      }
      open.add(key);
      let circular = false;
      for (const place of this.precedents(row, column)) {
        const from = this.key(place.row, place.column);
        let readers = this.dependents.get(from);
        if (!readers) this.dependents.set(from, readers = new Set());
        readers.add(key);
        if (open.has(from)) circular = true;
        else if (!this.results.has(from)) stack.push(from);
      }
      if (!circular) continue;
      stack.length = stack.lastIndexOf(key);
      open.delete(key);
      this.results.set(key, new SheetError("#CYCLE!"));
    }
  }

  private gather(rows: readonly number[], column: number, how: SheetRollup, currency: string | undefined): SheetResult {
    const values: number[] = [];
    for (const row of rows) {
      const value = this.exchanged(row, column, currency);
      if (value instanceof SheetError) return value;
      if (typeof value === "number") values.push(value);
    }
    if (how === "count") return values.length;
    if (!values.length) return null;
    if (how === "min" || how === "max") return values.reduce((a, b) => Math[how](a, b));
    return exactSum(values) / (how === "average" ? values.length : 1);
  }

  aggregate(rows: readonly number[], column: number, how: SheetRollup, currency = this.headFormat(column).currency): SheetResult {
    for (const row of rows) this.value(row, column);
    return this.gather(rows, column, how, currency);
  }

  lines(column: number, include: (row: number) => boolean = () => true): number[] {
    const walk = (row: number): number[] => {
      if (this.rows[row]!.summary) return [];
      const children = this.childrenOf(row);
      return children.length && this.source(row, column).kind === "rollup" ? children.flatMap(walk) : include(row) ? [row] : [];
    };
    return this.roots().flatMap(walk);
  }

  tally(places: readonly CellPlace[]): SheetTally {
    const cells = places.filter(({ row, column }) => { const value = this.value(row, column); return typeof value === "number" || value instanceof SheetError; });
    const looks = new Set(cells.map(({ row, column }) => this.look(row, column).currency));
    const currency = looks.size === 1 ? [...looks][0] : this.base;
    const values = cells.map(({ row, column }) => this.exchanged(row, column, currency));
    const failed = values.find((value): value is SheetError => value instanceof SheetError);
    const numbers = values.filter((value): value is number => typeof value === "number"), sum = exactSum(numbers);
    const format: CellFormat = cells.length ? { ...this.format(cells[0]!.row, cells[0]!.column), ...(looks.size > 1 ? { places: undefined } : {}), currency, decimals: undefined } : { format: "number" };
    return { count: numbers.length, sum: failed ?? sum, average: failed ?? (numbers.length ? sum / numbers.length : null), format };
  }

  settle() {
    if (this.settled) return;
    for (let row = 0; row < this.rows.length; row++) for (let column = 0; column < this.columns.length; column++) this.value(row, column);
    this.settled = true;
  }

  text(row: number, column: number): CellText { return cellText(this.value(row, column), this.format(row, column)); }

  private touch(row: number, column: number, reached: Set<number>) {
    const queue = [this.key(row, column)];
    for (let at = this.parentOf(row); at >= 0; at = this.parentOf(at)) queue.push(this.key(at, column));
    this.columns.forEach((head, index) => { if (head.formula) queue.push(this.key(row, index)); });
    while (queue.length) {
      const key = queue.pop()!;
      if (reached.has(key)) continue;
      reached.add(key);
      this.results.delete(key);
      this.dependents.get(key)?.forEach(reader => queue.push(reader));
    }
  }

  private write(changes: readonly SheetChange[], side: "value" | "before"): Set<number> {
    const reached = new Set<number>();
    for (const change of changes) {
      const row = this.rowIndex(change.row), column = this.columnIndex(change.column);
      if (row < 0 || column < 0) continue;
      this.rows[row]!.cells[change.column] = change[side];
      this.touch(row, column, reached);
    }
    return reached;
  }

  plan(edits: readonly SheetEdit[]): SheetStep | null {
    const last = new Map<string, SheetChange>();
    for (const { row, column, value } of edits) {
      const r = this.rowIndex(row), c = this.columnIndex(column);
      if (!this.editable(r, c)) continue;
      last.set(row + "\t" + column, { row, column, value: filled(value) ? value : null, before: this.raw(r, c) });
    }
    const changes = [...last.values()].filter(change => change.value !== change.before);
    return changes.length ? { changes, added: [], removed: [] } : null;
  }

  private rewritten(map: (row: number) => number | null): SheetChange[] {
    return this.rows.flatMap((row, index) => (map(index) === null ? [] : this.columns.flatMap(({ key }) => {
      const before = row.cells[key];
      if (!isFormula(before)) return [];
      const value = remapRows(before, map);
      return value === before ? [] : [{ row: row.id, column: key, value, before }];
    })));
  }

  planInsert(at: number, rows: readonly SheetRow[]): SheetStep | null {
    const fresh = rows.filter(row => !this.rowAt.has(row.id));
    return fresh.length ? { changes: this.rewritten(row => (row >= at ? row + fresh.length : row)), added: fresh.map((row, index) => ({ at: at + index, row: { ...row, cells: { ...row.cells } } })), removed: [] } : null;
  }

  planRemove(ids: readonly string[]): SheetStep | null {
    const gone = new Set<number>();
    const mark = (row: number) => { if (row >= 0 && !gone.has(row)) { gone.add(row); this.childrenOf(row).forEach(mark); } };
    ids.forEach(id => mark(this.rowIndex(id)));
    if (!gone.size || [...gone].some(row => this.rows[row]!.readonly)) return null;
    let lost = 0;
    const before = this.rows.map((_, index) => (gone.has(index) ? ++lost : lost));
    return {
      changes: this.rewritten(row => (gone.has(row) ? null : row - (before[row] ?? lost))),
      added: [],
      removed: [...gone].sort((a, b) => a - b).map(at => ({ at, row: this.rows[at]! })),
    };
  }

  private play(step: SheetStep, forward: boolean) {
    const [out, into] = forward ? [step.removed, step.added] : [step.added, step.removed];
    if (!forward) this.write(step.changes, "before");
    for (const { at } of [...out].reverse()) this.rows.splice(at, 1);
    for (const { at, row } of into) this.rows.splice(at, 0, row);
    if (out.length || into.length) this.rebuild();
    if (forward) this.write(step.changes, "value");
  }

  commit(step: SheetStep) {
    this.play(step, true);
    this.past.push(step);
    this.future = [];
  }

  undo(): SheetStep | null {
    const step = this.past.pop();
    if (!step) return null;
    this.play(step, false);
    this.future.push(step);
    return reversed(step);
  }

  redo(): SheetStep | null {
    const step = this.future.pop();
    if (!step) return null;
    this.play(step, true);
    this.past.push(step);
    return step;
  }

  preview(edits: readonly SheetEdit[]): SheetEffect[] {
    const step = this.plan(edits);
    if (!step) return [];
    this.settle();
    const direct = new Set(step.changes.map(change => this.key(this.rowIndex(change.row), this.columnIndex(change.column))));
    const reached = [...this.write(step.changes, "value")].filter(key => !direct.has(key)).sort((a, b) => a - b).map(key => this.place(key));
    const after = reached.map(({ row, column }) => this.value(row, column));
    this.write(step.changes, "before");
    return reached.flatMap(({ row, column }, index) => {
      const before = this.value(row, column);
      return same(before, after[index]!) ? [] : [{ row: this.rows[row]!.id, column: this.columns[column]!.key, before, after: after[index]! }];
    });
  }

  headline(edits: readonly SheetEdit[], effects = this.preview(edits)): SheetEffect | undefined {
    const columns = new Set(edits.map(edit => edit.column));
    const weight = (effect: SheetEffect) => (this.rows[this.rowIndex(effect.row)]!.summary ? 2 : 0) + (columns.has(effect.column) ? 1 : 0);
    return effects.reduce<SheetEffect | undefined>((best, effect) => (best && weight(best) > weight(effect) ? best : effect), undefined);
  }

  fill(from: { rows: readonly number[]; columns: readonly number[] }, to: { rows: readonly number[]; columns: readonly number[] }): SheetEdit[] {
    const down = to.rows.length > 0, backwards = down ? to.rows[0]! < from.rows[0]! : to.columns[0]! < from.columns[0]!;
    const seeds = down ? from.rows : from.columns, targets = down ? to.rows : to.columns;
    return (down ? from.columns : from.rows).flatMap(line => {
      const at = (step: number): CellPlace => (down ? { row: step, column: line } : { row: line, column: step });
      const values = seeds.map(seed => { const { row, column } = at(seed); return this.raw(row, column); });
      const series = continued(backwards ? [...values].reverse() : values);
      const order = backwards ? [...targets].reverse() : targets;
      return order.map((target, index) => {
        const { row, column } = at(target);
        const turn = index % seeds.length, seed = at(seeds[backwards ? seeds.length - 1 - turn : turn]!);
        const raw = this.raw(seed.row, seed.column);
        return { row: this.rows[row]!.id, column: this.columns[column]!.key, value: isFormula(raw) ? shiftFormula(raw, row - seed.row, column - seed.column) : series(index) };
      });
    });
  }

  find(cell: string): CellPlace | null {
    const match = /^\$?([A-Za-z]{1,3})\$?([1-9]\d*)$/.exec(cell.trim());
    const place = match && { row: Number(match[2]) - 1, column: columnIndex(match[1]!) };
    return place && this.rows[place.row] && this.columns[place.column] ? place : null;
  }

  rowLabel(row: number): string { return this.columns.length && this.rows[row] ? this.text(row, 0).text : ""; }
}

export const reversed = ({ changes, added, removed }: SheetStep): SheetStep => ({ changes: changes.map(change => ({ ...change, value: change.before, before: change.value })), added: removed, removed: added });

function continued(values: readonly SheetValue[]): (index: number) => SheetValue {
  const repeat = (index: number) => values[index % values.length]!;
  if (values.length > 1 && values.every((value): value is number => typeof value === "number")) {
    const step = exactSum([values[1]!, -values[0]!]);
    if (values.every((value, index) => index === 0 || exactSum([value, -values[index - 1]!]) === step)) return index => exactSum([values[values.length - 1]!, clean(step * (index + 1))]);
  }
  const parts = values.map(value => (typeof value === "string" ? /^(.*?)(\d+)$/.exec(value) : null));
  if (parts.every(Boolean)) {
    const numbers = parts.map(part => Number(part![2])), step = numbers.length > 1 ? numbers[1]! - numbers[0]! : 1, stem = parts[0]![1]!;
    if (parts.every((part, index) => part![1] === stem && numbers[index] === numbers[0]! + step * index)) return index => stem + String(Math.max(0, numbers[numbers.length - 1]! + step * (index + 1)));
  }
  return repeat;
}
