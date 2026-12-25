export type SheetValue = number | string | boolean | null;
export type SheetErrorCode = "#DIV/0!" | "#REF!" | "#NAME?" | "#VALUE!" | "#CYCLE!" | "#NUM!" | "#N/A" | "#RATE!" | "#ERROR!";

export class SheetError {
  constructor(readonly code: SheetErrorCode, readonly about = "") {}
  toString() { return this.code; }
}

export type SheetResult = SheetValue | SheetError;
export interface CellReference { row: number; column: number; rowFixed: boolean; columnFixed: boolean }
export interface FormulaScope {
  row: number;
  rows: number;
  columns: number;
  column(key: string): number;
  cell(row: number, column: number): SheetResult;
}

type TokenKind = "number" | "text" | "reference" | "columns" | "field" | "name" | "error" | "operator";
interface Token { kind: TokenKind; text: string; start: number; end: number }
export type FormulaNode =
  | { kind: "value"; value: SheetResult }
  | { kind: "area"; from: CellReference; to: CellReference; single: boolean }
  | { kind: "field"; from: string; to: string }
  | { kind: "negate"; of: FormulaNode }
  | { kind: "percent"; of: FormulaNode }
  | { kind: "operation"; operator: string; left: FormulaNode; right: FormulaNode }
  | { kind: "call"; name: string; args: FormulaNode[] };

const TOKENS: readonly [TokenKind, RegExp][] = [
  ["text", /"(?:[^"]|"")*"/y],
  ["error", /#(?:DIV\/0!|REF!|NAME\?|VALUE!|CYCLE!|NUM!|N\/A|RATE!|ERROR!)/y],
  ["field", /\[[^\]]+\]/y],
  ["columns", /\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}(?![\w(])/y],
  ["reference", /\$?[A-Za-z]{1,3}\$?[1-9]\d*(?![\w(.])/y],
  ["name", /[A-Za-z_][\w.]*/y],
  ["number", /(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y],
  ["operator", /<>|<=|>=|[-+*/^&=<>%(),;:−–×÷]/y],
];
const SAME: Record<string, string> = { "−": "-", "–": "-", "×": "*", "÷": "/", ";": "," };
const BINDING: Record<string, number> = { "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1, "&": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 5 };
export const isFormula = (value: unknown): value is string => typeof value === "string" && value.length > 1 && value.startsWith("=");

export function columnName(index: number): string {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}

export function columnIndex(name: string): number {
  return [...name.toUpperCase()].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

export function readReference(text: string): CellReference | null {
  const match = /^(\$?)([A-Za-z]{1,3})(\$?)([1-9]\d*)$/.exec(text.trim());
  return match && { row: Number(match[4]) - 1, column: columnIndex(match[2]!), rowFixed: Boolean(match[3]), columnFixed: Boolean(match[1]) };
}

export function writeReference({ row, column, rowFixed, columnFixed }: CellReference): string {
  return row < 0 || column < 0 ? "#REF!" : `${columnFixed ? "$" : ""}${columnName(column)}${rowFixed ? "$" : ""}${row + 1}`;
}

export const cellName = (row: number, column: number) => writeReference({ row, column, rowFixed: false, columnFixed: false });

function tokenize(formula: string): Token[] {
  const tokens: Token[] = [];
  let at = 1;
  while (at < formula.length) {
    if (/\s/.test(formula[at]!)) { at++; continue; }
    const found = TOKENS.some(([kind, pattern]) => {
      pattern.lastIndex = at;
      const text = pattern.exec(formula)?.[0];
      if (text === undefined) return false;
      tokens.push({ kind, text, start: at, end: at + text.length });
      at += text.length;
      return true;
    });
    if (!found) throw new SheetError("#ERROR!");
  }
  return tokens;
}

function parse(formula: string): FormulaNode {
  const tokens = tokenize(formula);
  let at = 0;
  const operator = () => {
    const token = tokens[at];
    return token?.kind === "operator" ? SAME[token.text] ?? token.text : undefined;
  };
  const take = (text: string) => { if (operator() !== text) return false; at++; return true; };
  const need = (text: string) => { if (!take(text)) throw new SheetError("#ERROR!"); };

  function primary(): FormulaNode {
    if (take("-")) return { kind: "negate", of: primary() };
    if (take("+")) return primary();
    let node = atom();
    while (take("%")) node = { kind: "percent", of: node };
    return node;
  }

  function atom(): FormulaNode {
    if (take("(")) { const inner = expression(1); need(")"); return inner; }
    const token = tokens[at++];
    if (!token) throw new SheetError("#ERROR!");
    if (token.kind === "number") return { kind: "value", value: Number(token.text) };
    if (token.kind === "text") return { kind: "value", value: token.text.slice(1, -1).replaceAll('""', '"') };
    if (token.kind === "error") return { kind: "value", value: new SheetError(token.text as SheetErrorCode) };
    if (token.kind === "columns") {
      const [from, to] = token.text.split(":").map(side => ({ row: 0, column: columnIndex(side.replace("$", "")), rowFixed: true, columnFixed: side.startsWith("$") }));
      return { kind: "area", from: from!, to: { ...to!, row: Infinity }, single: false };
    }
    if (token.kind === "reference") {
      const from = readReference(token.text)!;
      if (operator() !== ":") return { kind: "area", from, to: from, single: true };
      at++;
      const end = tokens[at++];
      if (end?.kind === "error") return { kind: "value", value: new SheetError("#REF!") };
      if (end?.kind !== "reference") throw new SheetError("#ERROR!");
      return { kind: "area", from, to: readReference(end.text)!, single: false };
    }
    if (token.kind === "field") {
      const from = token.text.slice(1, -1).trim();
      if (operator() !== ":" || tokens[at + 1]?.kind !== "field") return { kind: "field", from, to: from };
      at++;
      return { kind: "field", from, to: tokens[at++]!.text.slice(1, -1).trim() };
    }
    if (token.kind !== "name") throw new SheetError("#ERROR!");
    const name = token.text.toUpperCase();
    if (operator() !== "(") {
      if (name === "TRUE" || name === "FALSE") return { kind: "value", value: name === "TRUE" };
      return { kind: "value", value: new SheetError("#NAME?", token.text) };
    }
    at++;
    const args: FormulaNode[] = [];
    if (!take(")")) {
      do args.push(operator() === "," || operator() === ")" ? { kind: "value", value: null } : expression(1)); while (take(","));
      need(")");
    }
    return { kind: "call", name, args };
  }

  function expression(minimum: number): FormulaNode {
    let left = primary();
    for (let next = operator(); next && BINDING[next]! >= minimum; next = operator()) {
      at++;
      left = { kind: "operation", operator: next, left, right: expression(BINDING[next]! + 1) };
    }
    return left;
  }

  const root = expression(1);
  if (at !== tokens.length) throw new SheetError("#ERROR!");
  return root;
}

const parsed = new Map<string, FormulaNode>();
export function readFormula(formula: string): FormulaNode {
  let node = parsed.get(formula);
  if (!node) {
    try { node = parse(formula); } catch (error) { node = { kind: "value", value: error instanceof SheetError ? error : new SheetError("#ERROR!") }; }
    if (parsed.size > 200_000) parsed.clear();
    parsed.set(formula, node);
  }
  return node;
}

export type FormulaArea = { top: number; bottom: number; left: number; right: number };
function areaOf({ from, to, single }: Extract<FormulaNode, { kind: "area" }>, scope: Pick<FormulaScope, "rows" | "columns">): FormulaArea {
  const area = { top: Math.min(from.row, to.row), bottom: Math.max(from.row, to.row), left: Math.min(from.column, to.column), right: Math.max(from.column, to.column) };
  return single ? area : { ...area, bottom: Math.min(area.bottom, scope.rows - 1), right: Math.min(area.right, scope.columns - 1) };
}

export function formulaAreas(formula: string, scope: Omit<FormulaScope, "cell">): FormulaArea[] {
  const areas: FormulaArea[] = [];
  const visit = (node: FormulaNode) => {
    if (node.kind === "area") areas.push(areaOf(node, scope));
    else if (node.kind === "field") {
      const sides = [scope.column(node.from), scope.column(node.to)];
      if (Math.min(...sides) >= 0) areas.push({ top: scope.row, bottom: scope.row, left: Math.min(...sides), right: Math.max(...sides) });
    }
    else if (node.kind === "call") node.args.forEach(visit);
    else if (node.kind === "operation") { visit(node.left); visit(node.right); }
    else if (node.kind === "negate" || node.kind === "percent") visit(node.of);
  };
  visit(readFormula(formula));
  return areas;
}

export function rewriteReferences(formula: string, write: (from: CellReference, to?: CellReference) => string): string {
  let tokens: Token[];
  try { tokens = tokenize(formula); } catch { return formula; }
  let out = "", from = 0;
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]!;
    if (token.kind !== "reference") continue;
    const end = tokens[index + 1]?.text === ":" && tokens[index + 2]?.kind === "reference" ? tokens[index + 2] : undefined;
    out += formula.slice(from, token.start) + write(readReference(token.text)!, end && readReference(end.text)!);
    from = (end ?? token).end;
    if (end) index += 2;
  }
  return out + formula.slice(from);
}

export function shiftFormula(formula: string, rows: number, columns: number): string {
  const move = (ref: CellReference) => writeReference({ ...ref, row: ref.rowFixed ? ref.row : ref.row + rows, column: ref.columnFixed ? ref.column : ref.column + columns });
  return rewriteReferences(formula, (from, to) => (to ? `${move(from)}:${move(to)}` : move(from)));
}

export function remapRows(formula: string, map: (row: number) => number | null): string {
  return rewriteReferences(formula, (from, to) => {
    if (!to) { const row = map(from.row); return row === null ? "#REF!" : writeReference({ ...from, row }); }
    let top = Math.min(from.row, to.row), bottom = Math.max(from.row, to.row);
    while (top <= bottom && map(top) === null) top++;
    while (bottom >= top && map(bottom) === null) bottom--;
    if (top > bottom) return "#REF!";
    return `${writeReference({ ...from, row: map(top)! })}:${writeReference({ ...to, row: map(bottom)! })}`;
  });
}

export function formulaPattern(formula: string, row: number, column: number): string {
  const side = (ref: CellReference) => `R${ref.rowFixed ? ref.row : `[${ref.row - row}]`}C${ref.columnFixed ? ref.column : `[${ref.column - column}]`}`;
  return rewriteReferences(formula, (from, to) => (to ? `${side(from)}:${side(to)}` : side(from)));
}

export const clean = (value: number): number => Number(value.toPrecision(15));

export function exactSum(values: Iterable<number>): number {
  let sum = 0, lost = 0;
  for (const value of values) {
    const next = sum + value;
    lost += Math.abs(sum) >= Math.abs(value) ? sum - next + value : value - next + sum;
    sum = next;
  }
  return clean(sum + lost);
}

export function roundTo(value: number, places: number, how: (value: number) => number = Math.round): number {
  const shift = (number: number, by: number) => {
    const [digits, power = "0"] = String(number).split("e");
    return Number(`${digits}e${Number(power) + by}`);
  };
  const moved = clean(shift(Math.abs(value), places));
  return Math.sign(value) * shift(how(moved), -places) || 0;
}

type Matrix = SheetResult[][];
type Operand = SheetResult | Matrix;
const isMatrix = (value: Operand): value is Matrix => Array.isArray(value);

function toNumber(value: SheetResult): number {
  if (value instanceof SheetError) throw value;
  if (typeof value === "number") return value;
  if (value === null || value === "") return 0;
  if (typeof value === "boolean") return Number(value);
  const read = Number(value);
  if (!value.trim() || !Number.isFinite(read)) throw new SheetError("#VALUE!", value);
  return read;
}

function toText(value: SheetResult): string {
  if (value instanceof SheetError) throw value;
  return value === null ? "" : typeof value === "boolean" ? String(value).toUpperCase() : String(value);
}

function toBoolean(value: SheetResult): boolean {
  if (value instanceof SheetError) throw value;
  if (typeof value === "string" && /^(true|false)$/i.test(value)) return /^true$/i.test(value);
  return toNumber(value) !== 0;
}

function compare(left: SheetResult, right: SheetResult): number {
  if (left instanceof SheetError) throw left;
  if (right instanceof SheetError) throw right;
  const blank = (value: SheetValue, other: SheetValue) => (value !== null ? value : typeof other === "string" ? "" : typeof other === "boolean" ? false : 0);
  const [a, b] = [blank(left, right), blank(right, left)];
  if (typeof a === "number" && typeof b === "number") return Math.sign(clean(a) - clean(b));
  if (typeof a === "string" && typeof b === "string") { const [x, y] = [a.toLowerCase(), b.toLowerCase()]; return x < y ? -1 : x > y ? 1 : 0; }
  const rank = (value: SheetValue) => (typeof value === "number" ? 0 : typeof value === "string" ? 1 : 2);
  return Math.sign(rank(a) - rank(b) || Number(a) - Number(b));
}

function criterion(rule: SheetResult): (value: SheetResult) => boolean {
  if (rule instanceof SheetError) throw rule;
  const [, sign = "", rest = ""] = typeof rule === "string" ? /^(<>|<=|>=|=|<|>)?([\s\S]*)$/.exec(rule)! : ["", "", rule === null ? "" : String(rule)];
  const number = rest.trim() !== "" && Number.isFinite(Number(rest)) ? Number(rest) : undefined;
  if (sign === "" || sign === "=" || sign === "<>") {
    const pattern = new RegExp(`^${rest.replace(/[.+^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*").replaceAll("?", ".")}$`, "is");
    const same = (value: SheetResult) => !(value instanceof SheetError) && (number !== undefined && typeof value === "number" ? compare(value, number) === 0 : pattern.test(toText(value)));
    return sign === "<>" ? value => !same(value) : same;
  }
  return value => {
    if (value instanceof SheetError || value === null || typeof value !== (number === undefined ? "string" : "number")) return false;
    const order = compare(value, number ?? rest);
    return sign === "<" ? order < 0 : sign === ">" ? order > 0 : sign === "<=" ? order <= 0 : order >= 0;
  };
}

type Lazy = () => Operand;
interface SheetFunction { least: number; most?: number; run(args: Lazy[]): Operand }

const flat = (args: Lazy[]) => args.flatMap(arg => { const value = arg(); return isMatrix(value) ? value.flat() : [value]; });
const matrix = (arg: Lazy): Matrix => { const value = arg(); return isMatrix(value) ? value : [[value]]; };
const scalar = (value: Operand): SheetResult => {
  if (!isMatrix(value)) return value;
  if (value.length === 1 && value[0]!.length === 1) return value[0]![0]!;
  throw new SheetError("#VALUE!");
};
const one = (arg: Lazy | undefined, fallback = 0) => (arg ? toNumber(scalar(arg())) : fallback);
function numbers(args: Lazy[]): number[] {
  return args.flatMap(arg => {
    const value = arg();
    if (!isMatrix(value)) return value === null ? [] : [toNumber(value)];
    return value.flat().filter((item): item is number | SheetError => typeof item === "number" || item instanceof SheetError).map(toNumber);
  });
}
const some = (values: number[], code: SheetErrorCode = "#DIV/0!") => { if (!values.length) throw new SheetError(code); return values; };
const finite = (value: number) => { if (!Number.isFinite(value)) throw new SheetError("#NUM!"); return value; };

function matching(args: Lazy[], length?: number): boolean[] {
  let keep: boolean[] | undefined;
  for (let index = 0; index + 1 < args.length; index += 2) {
    const values = matrix(args[index]!).flat(), passes = criterion(scalar(args[index + 1]!()));
    if (values.length !== (length ??= values.length)) throw new SheetError("#VALUE!");
    keep = values.map((value, at) => (keep ? keep[at]! : true) && passes(value));
  }
  return keep ?? [];
}
const chosen = (sum: Lazy, criteria: Lazy[]) => {
  const values = matrix(sum).flat(), keep = matching(criteria, values.length);
  return values.filter((value, index) => keep[index] && (typeof value === "number" || value instanceof SheetError)).map(toNumber);
};
const oneRule = (args: Lazy[]) => chosen(args[2] ?? args[0]!, args.slice(0, 2));
const average = (values: number[]) => exactSum(some(values)) / values.length;

function present(rate: number, flows: number[], first = 0): number {
  return flows.reduce((sum, flow, index) => sum + flow / (1 + rate) ** (index + first), 0);
}

function internalRate(flows: number[]): number {
  if (!flows.some(flow => flow > 0) || !flows.some(flow => flow < 0)) throw new SheetError("#NUM!");
  const steps = [-0.99, -0.9, -0.5, -0.2, 0, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 100];
  for (let index = 1; index < steps.length; index++) {
    let low = steps[index - 1]!, high = steps[index]!;
    if (Math.sign(present(low, flows)) === Math.sign(present(high, flows))) continue;
    for (let round = 0; round < 200 && high - low > 1e-15; round++) {
      const middle = (low + high) / 2;
      if (Math.sign(present(middle, flows)) === Math.sign(present(low, flows))) low = middle; else high = middle;
    }
    return roundTo((low + high) / 2, 12);
  }
  throw new SheetError("#NUM!");
}

function dated(arg: Lazy, from: number, to: number): number {
  const text = toText(scalar(arg()));
  if (!/^\d{4}-\d{2}-\d{2}/.test(text)) throw new SheetError("#VALUE!", text);
  return Number(text.slice(from, to));
}

const FUNCTIONS: Record<string, SheetFunction> = {
  SUM: { least: 1, run: args => exactSum(numbers(args)) },
  AVERAGE: { least: 1, run: args => average(numbers(args)) },
  MEDIAN: { least: 1, run: args => { const v = some(numbers(args), "#NUM!").sort((a, b) => a - b), m = v.length >> 1; return v.length % 2 ? v[m]! : clean((v[m - 1]! + v[m]!) / 2); } },
  MIN: { least: 1, run: args => numbers(args).reduce((a, b) => Math.min(a, b), Infinity) },
  MAX: { least: 1, run: args => numbers(args).reduce((a, b) => Math.max(a, b), -Infinity) },
  COUNT: { least: 1, run: args => flat(args).filter(value => typeof value === "number").length },
  COUNTA: { least: 1, run: args => flat(args).filter(value => value !== null && value !== "").length },
  PRODUCT: { least: 1, run: args => numbers(args).reduce((a, b) => a * b, 1) },
  SUMPRODUCT: { least: 1, run: args => {
    const areas = args.map(arg => matrix(arg).flat());
    if (areas.some(area => area.length !== areas[0]!.length)) throw new SheetError("#VALUE!");
    return exactSum(areas[0]!.map((_, index) => areas.reduce((product, area) => { const value = area[index]!; if (value instanceof SheetError) throw value; return product * (typeof value === "number" ? value : 0); }, 1)));
  } },
  SUMIF: { least: 2, most: 3, run: args => exactSum(oneRule(args)) },
  AVERAGEIF: { least: 2, most: 3, run: args => average(oneRule(args)) },
  COUNTIF: { least: 2, most: 2, run: args => matching(args).filter(Boolean).length },
  SUMIFS: { least: 3, run: args => exactSum(chosen(args[0]!, args.slice(1))) },
  COUNTIFS: { least: 2, run: args => matching(args).filter(Boolean).length },
  ROUND: { least: 1, most: 2, run: args => roundTo(one(args[0]), one(args[1])) },
  ROUNDUP: { least: 1, most: 2, run: args => roundTo(one(args[0]), one(args[1]), Math.ceil) },
  ROUNDDOWN: { least: 1, most: 2, run: args => roundTo(one(args[0]), one(args[1]), Math.floor) },
  ABS: { least: 1, most: 1, run: args => Math.abs(one(args[0])) },
  INT: { least: 1, most: 1, run: args => Math.floor(one(args[0])) },
  MOD: { least: 2, most: 2, run: args => { const [a, b] = [one(args[0]), one(args[1])]; if (!b) throw new SheetError("#DIV/0!"); return clean(a - b * Math.floor(a / b)); } },
  POWER: { least: 2, most: 2, run: args => one(args[0]) ** one(args[1]) },
  SQRT: { least: 1, most: 1, run: args => Math.sqrt(one(args[0])) },
  IF: { least: 2, most: 3, run: args => (toBoolean(scalar(args[0]!())) ? args[1]!() : args[2] ? args[2]() : false) },
  IFERROR: { least: 2, most: 2, run: args => {
    try { const value = scalar(args[0]!()); if (!(value instanceof SheetError)) return value; } catch (error) { if (!(error instanceof SheetError)) throw error; }
    return args[1]!();
  } },
  AND: { least: 1, run: args => flat(args).filter(value => value !== null).every(toBoolean) },
  OR: { least: 1, run: args => flat(args).filter(value => value !== null).some(toBoolean) },
  NOT: { least: 1, most: 1, run: args => !toBoolean(scalar(args[0]!())) },
  INDEX: { least: 2, most: 3, run: args => {
    const area = matrix(args[0]!), wide = area.length === 1 && args.length === 2;
    const value = area[wide ? 0 : one(args[1]) - 1]?.[wide ? one(args[1]) - 1 : one(args[2], 1) - 1];
    if (value === undefined) throw new SheetError("#REF!");
    return value;
  } },
  MATCH: { least: 2, most: 3, run: args => {
    const wanted = scalar(args[0]!()), at = matrix(args[1]!).flat().findIndex(value => !(value instanceof SheetError) && value !== null && compare(value, wanted) === 0);
    if (at < 0) throw new SheetError("#N/A");
    return at + 1;
  } },
  XLOOKUP: { least: 3, most: 4, run: args => {
    const wanted = scalar(args[0]!()), at = matrix(args[1]!).flat().findIndex(value => !(value instanceof SheetError) && value !== null && compare(value, wanted) === 0);
    if (at >= 0) return matrix(args[2]!).flat()[at] ?? null;
    if (args[3]) return args[3]();
    throw new SheetError("#N/A");
  } },
  NPV: { least: 2, run: args => present(one(args[0]), numbers(args.slice(1)), 1) },
  IRR: { least: 1, most: 1, run: args => internalRate(numbers(args)) },
  PMT: { least: 3, most: 4, run: args => {
    const [rate, periods, loan, left] = [one(args[0]), one(args[1]), one(args[2]), one(args[3])];
    if (!periods) throw new SheetError("#NUM!");
    return rate ? -(rate * (loan * (1 + rate) ** periods + left)) / ((1 + rate) ** periods - 1) : -(loan + left) / periods;
  } },
  YEAR: { least: 1, most: 1, run: args => dated(args[0]!, 0, 4) },
  MONTH: { least: 1, most: 1, run: args => dated(args[0]!, 5, 7) },
};

export const SHEET_FUNCTIONS: readonly string[] = Object.keys(FUNCTIONS);

function evaluate(node: FormulaNode, scope: FormulaScope): Operand {
  if (node.kind === "value") { if (node.value instanceof SheetError) throw node.value; return node.value; }
  if (node.kind === "area" || node.kind === "field") {
    let area: FormulaArea;
    if (node.kind === "area") area = areaOf(node, scope);
    else {
      const sides = [scope.column(node.from), scope.column(node.to)];
      if (sides[0]! < 0 || sides[1]! < 0) throw new SheetError("#NAME?", sides[0]! < 0 ? node.from : node.to);
      area = { top: scope.row, bottom: scope.row, left: Math.min(...sides), right: Math.max(...sides) };
    }
    const single = node.kind === "area" ? node.single : node.from === node.to;
    if (single) return scope.cell(area.top, area.left);
    return Array.from({ length: Math.max(0, area.bottom - area.top + 1) }, (_, row) => Array.from({ length: Math.max(0, area.right - area.left + 1) }, (_, column) => scope.cell(area.top + row, area.left + column)));
  }
  if (node.kind === "negate") return -toNumber(scalar(evaluate(node.of, scope)));
  if (node.kind === "percent") return clean(toNumber(scalar(evaluate(node.of, scope))) / 100);
  if (node.kind === "call") {
    const found = Object.hasOwn(FUNCTIONS, node.name) ? FUNCTIONS[node.name]! : undefined;
    if (!found) throw new SheetError("#NAME?", node.name);
    if (node.args.length < found.least || node.args.length > (found.most ?? Infinity)) throw new SheetError("#ERROR!", node.name);
    return found.run(node.args.map(arg => () => evaluate(arg, scope)));
  }
  const left = scalar(evaluate(node.left, scope)), right = scalar(evaluate(node.right, scope));
  switch (node.operator) {
    case "&": return toText(left) + toText(right);
    case "=": return compare(left, right) === 0;
    case "<>": return compare(left, right) !== 0;
    case "<": return compare(left, right) < 0;
    case ">": return compare(left, right) > 0;
    case "<=": return compare(left, right) <= 0;
    case ">=": return compare(left, right) >= 0;
  }
  const a = toNumber(left), b = toNumber(right);
  switch (node.operator) {
    case "+": return clean(a + b);
    case "-": return clean(a - b);
    case "*": return a * b;
    case "^": return a ** b;
    default: if (b === 0) throw new SheetError("#DIV/0!"); return a / b;
  }
}

export function runFormula(formula: string, scope: FormulaScope): SheetResult {
  try {
    const value = scalar(evaluate(readFormula(formula), scope));
    return typeof value === "number" ? finite(value) || 0 : value;
  } catch (error) {
    if (error instanceof SheetError) return error;
    throw error;
  }
}
