import { LitElement, html, nothing, unsafeCSS, type PropertyDeclarations, type PropertyValues, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../1-root/define";
import { addWords } from "../1-root/word-files";
import { getText } from "../1-root/words";
import { isComposing, isModKey } from "../1-root/keys";
import "../2-core/ds-button";
import "../2-core/ds-icon";
import "./ds-context";
import type { Context } from "./ds-context";
import { TableColumns } from "./table-columns";
import { sheetTools, type SheetNote, type SheetSuggestion, type SheetTool, type SheetToolOptions } from "./sheet/agent";
import { checkSheet, errorWords, type SheetFinding } from "./sheet/checks";
import { SheetError, cellName, columnName, formulaAreas, isFormula, shiftFormula, type SheetValue } from "./sheet/formula";
import { cellText, editText, readInput, readTable, writeTable, type SheetNegative } from "./sheet/format";
import { SheetModel, type CellPlace, type SheetColumn, type SheetEdit, type SheetRow, type SheetStep } from "./sheet/model";
import { buildView, type SheetSort, type SheetView, type ViewLine } from "./sheet/view";
import { SHEET_WORDS } from "./sheet/words";
import metrics from "../1-root/component-metrics.css?inline";
import table from "../1-root/table.css?inline";
import styles from "./styles/ds-sheet.css?inline";

export type { SheetNote, SheetSuggestion, SheetTool, SheetToolOptions } from "./sheet/agent";
export type { SheetFinding, SheetRule } from "./sheet/checks";
export type { SheetFormat, SheetNegative } from "./sheet/format";
export type { SheetValue } from "./sheet/formula";
export type { SheetChange, SheetColumn, SheetEdit, SheetRollup, SheetRow, SheetStep } from "./sheet/model";
export type { SheetSort } from "./sheet/view";

export type SheetCause = "edit" | "paste" | "fill" | "clear" | "rows" | "undo" | "redo" | "suggestion" | "fix" | "agent";
export interface SheetChangeDetail extends SheetStep { cause: SheetCause }
export interface SheetSelectDetail { cell: string; rows: string[]; columns: string[] }
export interface SheetViewDetail { filters: Record<string, string>; sort: SheetSort | undefined; collapsed: string[] }
export interface SheetSuggestionDetail { id: string; outcome: "accepted" | "dismissed" | "outdated" }

interface Spot { line: string; column: number }
interface Box { top: number; bottom: number; left: number; right: number }
interface Draft { row: string; column: number; text: string; start: string | undefined; bar: boolean; typed: boolean; point?: { start: number; end: number; from: CellPlace } }
interface Drag { mode: "select" | "fill" | "point"; pointer: number; x: number; y: number; frame: number; box?: Box; target?: Box }

addWords(SHEET_WORDS);

const STEP = 8;
const WIDEST = 14;
const inside = (box: Box | undefined, line: number, column: number) => Boolean(box && line >= box.top && line <= box.bottom && column >= box.left && column <= box.right);
const span = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
const spotKey = (row: string, column: string) => row + "\t" + column;
let copied: { text: string; cells: { value: SheetValue; place?: CellPlace }[][] } | undefined;

export class Sheet extends LitElement {
  static styles = [unsafeCSS(metrics), unsafeCSS(table), unsafeCSS(styles)];
  static properties: PropertyDeclarations = {
    rows: { attribute: false, noAccessor: true },
    columns: { attribute: false },
    currency: { type: String },
    rates: { attribute: false },
    suggestions: { attribute: false },
    notes: { attribute: false },
    filters: { attribute: false },
    sort: { attribute: false },
    collapsed: { attribute: false },
    groupBy: { type: String, attribute: "group-by" },
    negative: { type: String },
    frozen: { type: Number },
    bar: { type: Boolean, reflect: true },
    filterable: { type: Boolean, reflect: true },
    checks: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    label: { type: String },
    newRow: { attribute: false },
  };

  declare columns: SheetColumn[];
  declare currency: string | undefined;
  declare rates: Record<string, number>;
  declare suggestions: SheetSuggestion[];
  declare notes: SheetNote[];
  declare filters: Record<string, string>;
  declare sort: SheetSort | undefined;
  declare collapsed: string[];
  declare groupBy: string | undefined;
  declare negative: SheetNegative;
  declare frozen: number;
  declare bar: boolean;
  declare filterable: boolean;
  declare checks: boolean;
  declare readonly: boolean;
  declare label: string | undefined;
  declare newRow: ((beside: SheetRow | undefined) => SheetRow) | undefined;

  private model = new SheetModel();
  private given: readonly SheetRow[] | undefined;
  private view: SheetView = { lines: [], tree: false, filtered: false, included: () => true };
  private lineAt = new Map<string, number>();
  private drawn = -1;
  private active: Spot | undefined;
  private reach: Spot | undefined;
  private tabStart: number | undefined;
  private draft: Draft | undefined;
  private drag: Drag | undefined;
  private touched = false;
  private unit = 20;
  private first = 0;
  private automatic: number[] = [];
  private sized: number[] = [];
  private measured = false;
  private findings: SheetFinding[] = [];
  private checking = 0;
  private proposals = new Map<string, { suggestion: SheetSuggestion; value: SheetValue }>();
  private remarks = new Map<string, SheetNote>();
  private faults = new Map<string, SheetFinding>();
  private reads: Box[] = [];
  private worked = new Map<string, unknown>();
  private observer: ResizeObserver | undefined;
  private sizing = new TableColumns(this, {
    scroller: () => this.scroller,
    headers: () => [...this.renderRoot.querySelectorAll<HTMLElement>('thead th[scope="col"]')],
    minimum: (index, unit) => (this.model.isNumeric(index) ? this.automatic[index]! * unit : 0),
    apply: widths => {
      const next = widths.map(width => width / this.unit);
      if (next.length === this.sized.length && next.every((width, index) => width === this.sized[index])) return;
      this.sized = next;
      this.requestUpdate();
    },
  });

  constructor() {
    super();
    this.columns = [];
    this.rates = {};
    this.suggestions = [];
    this.notes = [];
    this.filters = {};
    this.collapsed = [];
    this.negative = "minus";
    this.frozen = 1;
    this.bar = false;
    this.filterable = false;
    this.checks = false;
    this.readonly = false;
  }

  get rows(): readonly SheetRow[] { return this.given ?? this.model.rows.map(row => ({ ...row, cells: { ...row.cells } })); }
  set rows(rows: readonly SheetRow[]) { this.given = rows ?? []; this.requestUpdate("rows"); }

  connectedCallback() {
    super.connectedCallback();
    for (const name of ["language-changed", "translations-loaded", "translations-ready"]) window.addEventListener(name, this.relabel);
    for (const [name, act] of this.clipboard) document.addEventListener(name, act as EventListener);
    void document.fonts?.ready.then(() => { if (this.isConnected) this.relabel(); });
  }

  disconnectedCallback() {
    for (const name of ["language-changed", "translations-loaded", "translations-ready"]) window.removeEventListener(name, this.relabel);
    for (const [name, act] of this.clipboard) document.removeEventListener(name, act as EventListener);
    this.observer?.disconnect();
    this.observer = undefined;
    cancelAnimationFrame(this.checking);
    this.checking = 0;
    this.endDrag();
    super.disconnectedCallback();
  }

  private relabel = () => { this.measured = false; this.requestUpdate(); };

  protected willUpdate(changed: PropertyValues<this>) {
    const { model } = this;
    if (changed.has("negative")) model.negative = this.negative;
    if (changed.has("columns")) {
      const kept = this.columns.length === model.columns.length && this.columns.every((column, index) => column.key === model.columns[index]!.key);
      model.setColumns(this.columns);
      this.automatic = [];
      if (!kept) { this.sized = []; this.sizing.widths = []; }
    }
    if (changed.has("currency") || changed.has("rates")) model.setMoney(this.currency, this.rates);
    if (this.given) { model.setRows(this.given); this.given = undefined; }
    const data = ["columns", "currency", "rates", "rows"].some(name => changed.has(name as keyof Sheet));
    if (data) { this.measured = false; this.worked.clear(); this.plan(); }
    if (changed.has("checks")) this.plan();
    if (data || changed.has("suggestions")) { this.worked.clear(); this.sweep(); }
    if (changed.has("notes")) this.remarks = new Map((this.notes ?? []).map(note => [spotKey(note.row, note.column), note]));
    if (data || this.drawn !== model.layout || ["filters", "sort", "collapsed", "groupBy"].some(name => changed.has(name as keyof Sheet))) this.arrange();
  }

  private memo<T>(key: string, make: () => T): T {
    if (!this.worked.has(key)) this.worked.set(key, make());
    return this.worked.get(key) as T;
  }

  private arrange() {
    this.worked.clear();
    const before = this.active ? this.lineAt.get(this.active.line) ?? 0 : 0;
    this.view = buildView(this.model, { filters: this.filters, sort: this.sort, groupBy: this.groupBy || undefined, closed: new Set(this.collapsed) });
    this.lineAt = new Map(this.view.lines.map((line, index) => [line.id, index]));
    this.drawn = this.model.layout;
    const { lines } = this.view, width = this.model.columns.length;
    const keep = (spot: Spot | undefined): Spot | undefined => {
      if (!lines.length || !width) return undefined;
      const column = Math.min(spot?.column ?? 0, width - 1);
      return spot && this.lineAt.has(spot.line) ? { line: spot.line, column } : { line: lines[Math.min(before, lines.length - 1)]!.id, column };
    };
    this.active = keep(this.active);
    this.reach = this.reach && this.lineAt.has(this.reach.line) ? keep(this.reach) : this.active;
    if (this.draft && this.model.rowIndex(this.draft.row) < 0) this.draft = undefined;
  }

  private plan() {
    cancelAnimationFrame(this.checking);
    this.checking = 0;
    if (!this.checks) { this.findings = []; this.faults.clear(); return; }
    this.checking = requestAnimationFrame(() => {
      this.checking = 0;
      this.findings = checkSheet(this.model);
      this.faults = new Map(this.findings.map(finding => [spotKey(finding.row, finding.column), finding]));
      this.requestUpdate();
    });
  }

  private sweep() {
    const outdated = this.suggestions.filter(({ changes }) => changes.some(({ row, column, before }) => {
      const r = this.model.rowIndex(row), c = this.model.columnIndex(column);
      return this.model.rows.length > 0 && (r < 0 || c < 0 || (before !== undefined && this.model.raw(r, c) !== before));
    }));
    if (outdated.length) this.settleSuggestions(outdated, "outdated");
    this.proposals = new Map(this.suggestions.flatMap(suggestion => suggestion.changes.map(change => [spotKey(change.row, change.column), { suggestion, value: change.value }] as const)));
  }

  private get scroller() { return this.renderRoot.querySelector<HTMLElement>(".ds-table-scroll"); }
  private get grid() { return this.renderRoot.querySelector<HTMLElement>("table"); }
  private get editor() { return this.renderRoot.querySelector<HTMLInputElement>(".editor"); }
  private get barInput() { return this.renderRoot.querySelector<HTMLInputElement>(".bar input"); }
  private get heads() { return this.filterable ? 3 : 2; }
  private get totals() { return this.model.columns.some(column => column.total); }
  private get frozenColumns() { return Math.min(Math.max(0, this.frozen || 0), this.model.columns.length); }
  private get line(): ViewLine | undefined { return this.active && this.view.lines[this.lineAt.get(this.active.line)!]; }
  private get place(): CellPlace | undefined { const line = this.line; return line?.kind === "row" ? { row: line.row, column: this.active!.column } : undefined; }
  private width(column: number) { return this.sized[column] ?? this.model.columns[column]?.width ?? this.automatic[column] ?? 4; }
  private offset(column: number) { return 2 + span(0, column - 1).reduce((sum, index) => sum + this.width(index), 0); }

  private get box(): Box | undefined {
    if (!this.active) return undefined;
    const from = this.lineAt.get(this.active.line)!, to = this.lineAt.get(this.reach?.line ?? this.active.line) ?? from, other = this.reach?.column ?? this.active.column;
    return { top: Math.min(from, to), bottom: Math.max(from, to), left: Math.min(this.active.column, other), right: Math.max(this.active.column, other) };
  }

  private places(box = this.box): CellPlace[] {
    if (!box) return [];
    return this.view.lines.slice(box.top, box.bottom + 1).flatMap(line => (line.kind === "row" ? span(box.left, box.right).map(column => ({ row: line.row, column })) : []));
  }

  get selection(): SheetSelectDetail | undefined {
    const box = this.box, place = this.place;
    if (!box) return undefined;
    return {
      cell: place ? cellName(place.row, place.column) : "",
      rows: this.view.lines.slice(box.top, box.bottom + 1).flatMap(line => (line.kind === "row" ? [line.id] : [])),
      columns: this.model.columns.slice(box.left, box.right + 1).map(column => column.key),
    };
  }

  private measure() {
    const grid = this.grid, head = this.renderRoot.querySelector<HTMLElement>("thead tr");
    if (!grid || !head) return;
    this.unit = head.getBoundingClientRect().height || 20;
    this.model.settle();
    const brush = document.createElement("canvas").getContext("2d");
    const look = getComputedStyle(grid), strong = look.getPropertyValue("--ds-type-weight-bold").trim() || "500", medium = look.getPropertyValue("--ds-typeface-medium").trim() || look.fontFamily;
    const fonts = [look.font, strong + " " + look.fontSize + " " + medium];
    const wide = (text: string) => (brush ? Math.max(...fonts.map(font => { brush.font = font; return brush.measureText(text.replace(/\d/g, "0")).width; })) : text.length * this.unit * 0.42);
    const room = this.unit * 0.6;
    const { model } = this;
    this.automatic = model.columns.map((column, index) => {
      const numeric = model.isNumeric(index), look = model.headFormat(index);
      let longest = "", largest = 0, low = 0, foreign = "";
      for (let row = 0; row < model.rows.length; row++) {
        const value = model.value(row, index);
        if (typeof value === "number" && numeric) {
          if (Math.abs(value) > Math.abs(largest)) largest = value;
          if (value < low) low = value;
          if (String(value).length > longest.length) longest = String(value);
          const { currency } = model.rows[row]!;
          if (currency && currency !== model.base && look.format === "money") foreign = currency;
        } else if (value !== null) { const text = model.text(row, index).text; if (text.length > longest.length) longest = text; }
      }
      const texts = [column.label + "  ↓"];
      if (index === 0 && this.totals) texts.push(getText("Filtered total"));
      if (numeric) {
        const sum = column.total || column.rollup ? model.aggregate(model.lines(index), index, column.total ?? column.rollup!) : null;
        for (const value of [largest, low, Number(longest) || 0, typeof sum === "number" ? sum : 0]) { const { text, after } = cellText(value, look); texts.push((foreign && foreign + " ") + text + after); }
        if (!Number(longest)) texts.push(longest);
      } else texts.push(longest);
      const squares = Math.ceil((Math.max(...texts.map(wide)) + room) / this.unit) + (index === 0 && (this.view.tree || this.groupBy) ? 2 : 0);
      return Math.max(3, this.automatic[index] ?? 0, numeric ? squares : Math.min(WIDEST, squares));
    });
    if (this.sized.length) this.sized = this.sized.map((width, index) => (model.isNumeric(index) ? Math.max(width, this.automatic[index]!) : width));
    if (this.sizing.widths.length) this.sizing.widths = this.sized.map(width => width * this.unit);
    this.measured = true;
    this.requestUpdate();
  }

  protected updated() {
    if (!this.measured) this.measure();
    const scroller = this.scroller;
    if (scroller && !this.observer && typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(() => { const head = this.renderRoot.querySelector("thead tr")?.getBoundingClientRect().height; if (head && head !== this.unit) this.measured = false; this.requestUpdate(); });
      this.observer.observe(scroller);
    }
    const words = [...this.renderRoot.querySelectorAll<HTMLElement>("tbody td:not([data-numeric]) .ds-table__words, thead .ds-table__words")];
    const cut = words.map(word => word.scrollWidth > word.clientWidth);
    words.forEach((word, index) => { if (cut[index]) word.dataset.cut = "end"; else delete word.dataset.cut; });
    this.seat();
  }

  private seat = () => {
    const editor = this.editor, stage = editor?.parentElement, cell = this.renderRoot.querySelector<HTMLElement>("td[data-active]");
    if (!editor || !stage || !this.draft || this.draft.bar) return;
    const outer = stage.getBoundingClientRect(), box = cell?.getBoundingClientRect();
    const seen = box && box.top >= outer.top + (this.heads - 0.5) * this.unit && box.bottom <= outer.bottom + 1 && box.left < outer.right;
    editor.toggleAttribute("data-away", !seen);
    if (!box || !seen) return;
    editor.style.width = box.width + "px";
    const left = box.left - outer.left, wanted = Math.max(box.width, editor.scrollWidth + this.unit / 2);
    Object.assign(editor.style, { left: left + "px", top: box.top - outer.top + "px", width: Math.min(wanted, Math.max(box.width, outer.width - left)) + "px" });
  };

  private onScroll = () => {
    const top = this.scroller?.scrollTop ?? 0, first = Math.max(0, Math.floor(top / this.unit / STEP) * STEP - STEP);
    if (first !== this.first) { this.first = first; this.requestUpdate(); }
    this.seat();
  };

  private reveal(spot = this.active) {
    const scroller = this.scroller;
    if (!scroller || !spot) return;
    const { unit } = this, line = this.lineAt.get(spot.line)!, top = line * unit;
    const tall = scroller.clientHeight - (this.heads + (this.totals ? 1 : 0)) * unit;
    if (top < scroller.scrollTop) scroller.scrollTop = top;
    else if (top + unit > scroller.scrollTop + tall) scroller.scrollTop = top + unit - tall;
    const held = this.frozenColumns;
    if (spot.column >= held) {
      const left = this.offset(spot.column) * unit, right = left + this.width(spot.column) * unit, fixed = this.offset(held) * unit;
      if (left - fixed < scroller.scrollLeft) scroller.scrollLeft = left - fixed;
      else if (right > scroller.scrollLeft + scroller.clientWidth) scroller.scrollLeft = Math.min(right - scroller.clientWidth, left - fixed);
    }
    this.onScroll();
  }

  private select(line: number, column: number, extend = false) {
    if (!this.view.lines.length || !this.model.columns.length) return;
    const spot = this.spot(line, column);
    this.reach = spot;
    if (!extend || !this.active) this.active = spot;
    this.reveal(spot);
    this.selected();
  }

  private spread(active: Spot, reach: Spot) {
    this.active = active;
    this.reach = reach;
    this.selected();
  }

  private selected() {
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent<SheetSelectDetail>("sheet-select", { detail: this.selection, bubbles: true, composed: true }));
  }

  private spot(line: number, column: number): Spot {
    const { lines } = this.view, width = this.model.columns.length;
    return { line: lines[Math.min(Math.max(line, 0), lines.length - 1)]!.id, column: Math.min(Math.max(column, 0), width - 1) };
  }

  goTo(row: string, column: string) {
    const r = this.model.rowIndex(row), c = this.model.columnIndex(column);
    if (r < 0 || c < 0) return;
    const above: string[] = [];
    for (let at = this.model.parentOf(r); at >= 0; at = this.model.parentOf(at)) above.push(this.model.rows[at]!.id);
    if (this.groupBy) above.push("group:" + this.model.text(r, this.model.columnIndex(this.groupBy)).text);
    if (above.some(id => this.collapsed.includes(id))) { this.collapsed = this.collapsed.filter(id => !above.includes(id)); this.arrange(); }
    if (!this.lineAt.has(row)) { this.filters = {}; this.arrange(); }
    if (this.lineAt.has(row)) this.select(this.lineAt.get(row)!, c);
  }

  private step(lines: number, columns: number, extend: boolean, jump: boolean) {
    if (!this.active) { this.select(0, 0); return; }
    const from = (extend && this.reach) || this.active;
    let line = this.lineAt.get(from.line)!, column = from.column;
    if (!jump) { this.select(line + lines, column + columns, extend); return; }
    const last = { line: this.view.lines.length - 1, column: this.model.columns.length - 1 };
    const blank = (l: number, c: number) => { const at = this.view.lines[l]!; return at.kind === "row" && this.model.text(at.row, c).text === ""; };
    const fits = (l: number, c: number) => l >= 0 && c >= 0 && l <= last.line && c <= last.column;
    if (!fits(line + lines, column + columns)) return;
    const gap = blank(line, column) || blank(line + lines, column + columns);
    do { line += lines; column += columns; } while (fits(line + lines, column + columns) && (gap ? blank(line, column) : !blank(line + lines, column + columns)));
    this.select(line, column, extend);
  }

  private apply(step: SheetStep | null, cause: SheetCause): boolean {
    if (!step) return false;
    const event = new CustomEvent<SheetChangeDetail>("sheet-change", { detail: { ...step, cause }, bubbles: true, composed: true, cancelable: true });
    if (!this.dispatchEvent(event)) { this.requestUpdate(); return false; }
    this.model.commit(step);
    this.refreshData();
    return true;
  }

  private refreshData() {
    this.measured = false;
    this.worked.clear();
    this.plan();
    this.sweep();
    if (this.drawn !== this.model.layout) this.arrange();
    this.requestUpdate();
  }

  edit(edits: readonly SheetEdit[], cause: SheetCause = "edit"): boolean { return !this.readonly && this.apply(this.model.plan(edits), cause); }

  undo() { this.travel("undo"); }
  redo() { this.travel("redo"); }
  private travel(cause: "undo" | "redo") {
    if (this.readonly) return;
    const step = this.model[cause]();
    if (!step) return;
    const back = cause === "undo" ? "redo" : "undo";
    if (!this.dispatchEvent(new CustomEvent<SheetChangeDetail>("sheet-change", { detail: { ...step, cause }, bubbles: true, composed: true, cancelable: true }))) { this.model[back](); return; }
    this.refreshData();
    const place = step.changes[0] ?? (step.added[0] && { row: step.added[0].row.id, column: this.model.columns[0]!.key });
    if (place) this.goTo(place.row, place.column);
  }

  insertRows(where: "above" | "below", count = 1): boolean {
    if (this.readonly) return false;
    const line = this.line, beside = line?.kind === "row" ? line.row : this.model.rows.length - 1;
    const within = (row: number): number => Math.max(row, ...this.model.childrenOf(row).map(within));
    const at = beside < 0 ? 0 : where === "above" ? beside : within(beside) + 1, next = this.model.rows[beside];
    const rows = Array.from({ length: count }, (): SheetRow => ({ parent: next?.parent, ...(this.newRow?.(next) ?? { id: crypto.randomUUID(), cells: {} }) }));
    if (!this.apply(this.model.planInsert(at, rows), "rows")) return false;
    this.goTo(rows[0]!.id, this.model.columns[0]!.key);
    return true;
  }

  removeRows(ids: readonly string[] = this.selection?.rows ?? []): boolean { return !this.readonly && this.apply(this.model.planRemove(ids), "rows"); }

  private settleSuggestions(settled: readonly SheetSuggestion[], outcome: SheetSuggestionDetail["outcome"]) {
    const ids = new Set(settled.map(suggestion => suggestion.id));
    this.suggestions = this.suggestions.filter(suggestion => !ids.has(suggestion.id));
    for (const id of ids) this.dispatchEvent(new CustomEvent<SheetSuggestionDetail>("sheet-suggestion", { detail: { id, outcome }, bubbles: true, composed: true }));
  }

  acceptSuggestion(id: string): boolean {
    const suggestion = this.suggestions.find(item => item.id === id);
    if (!suggestion || this.readonly) return false;
    const step = this.model.plan(suggestion.changes);
    const kept = this.suggestions;
    this.suggestions = kept.filter(item => item !== suggestion);
    if (step && !this.apply(step, "suggestion")) { this.suggestions = kept; return false; }
    this.settleSuggestions([suggestion], "accepted");
    this.sweep();
    return true;
  }

  dismissSuggestion(id: string) {
    const suggestion = this.suggestions.find(item => item.id === id);
    if (!suggestion) return;
    this.settleSuggestions([suggestion], "dismissed");
    this.sweep();
  }

  tools(options?: SheetToolOptions): SheetTool[] {
    if (this.given || this.model.columns !== this.columns) this.performUpdate();
    return sheetTools({
      model: this.model,
      suggest: suggestion => { this.suggestions = [...this.suggestions, suggestion]; },
      annotate: note => { this.notes = [...this.notes.filter(other => other.row !== note.row || other.column !== note.column), note]; },
      edit: edits => { if (this.readonly) return false; const step = this.model.plan(edits); return !step || this.apply(step, "agent"); },
    }, options);
  }

  review() {
    const spots = [...this.proposals.keys(), ...this.faults.keys()].map(key => { const [row, column] = key.split("\t") as [string, string]; return { row, column }; });
    if (!spots.length) return;
    const now = this.active && spots.findIndex(({ row, column }) => row === this.active!.line && this.model.columnIndex(column) === this.active!.column);
    const next = spots[((now ?? -1) + 1) % spots.length]!;
    this.goTo(next.row, next.column);
    this.grid?.focus({ preventScroll: true });
  }

  private answer(accept: boolean) {
    const here = this.active && this.line?.kind === "row" ? spotKey(this.active.line, this.model.columns[this.active.column]!.key) : "";
    const proposal = this.proposals.get(here), fix = this.faults.get(here)?.fix;
    if (proposal) { if (accept) { if (!this.acceptSuggestion(proposal.suggestion.id)) return; } else this.dismissSuggestion(proposal.suggestion.id); }
    else if (!accept || !fix || !this.edit(fix, "fix")) return;
    if (this.proposals.size) this.review();
    else this.grid?.focus({ preventScroll: true });
  }

  private open(text: string | undefined, bar = false) {
    const place = this.place;
    if (!place || this.readonly || !this.model.editable(place.row, place.column)) return false;
    const { row, column } = place;
    const source = this.model.source(row, column);
    const current = source.kind === "formula" ? source.formula : editText(this.model.raw(row, column), this.model.format(row, column).format);
    this.draft = { row: this.model.rows[row]!.id, column, text: text ?? current, start: text === undefined ? current : undefined, bar, typed: text !== undefined };
    this.trace();
    this.requestUpdate();
    if (bar) return true;
    const editor = this.editor!;
    editor.value = this.draft.text;
    this.seat();
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(editor.value.length, editor.value.length);
    return true;
  }

  private write(text: string) {
    if (!this.draft) return;
    this.draft.text = text;
    this.draft.point = undefined;
    this.trace();
    this.requestUpdate();
  }

  private trace() {
    const draft = this.draft, row = draft ? this.model.rowIndex(draft.row) : -1;
    this.reads = !draft || !isFormula(draft.text) ? [] : formulaAreas(draft.text, { row, rows: this.model.rows.length, columns: this.model.columns.length, column: key => this.model.columnIndex(key) });
  }

  private close(keep: boolean, lines = 0, columns = 0) {
    const draft = this.draft;
    if (!draft) return;
    this.draft = undefined;
    this.reads = [];
    if (keep && draft.text !== draft.start) {
      const row = this.model.rowIndex(draft.row), look = this.model.format(row, draft.column);
      let value = readInput(draft.text, look.format);
      if (isFormula(value)) { const words = value.replace(/"[^"]*"/g, ""), missing = words.split("(").length - words.split(")").length; if (missing > 0) value += ")".repeat(missing); }
      const source = this.model.source(row, draft.column);
      if (!(source.kind === "formula" && value === source.formula)) this.edit([{ row: draft.row, column: this.model.columns[draft.column]!.key, value }]);
    }
    this.requestUpdate();
    this.grid?.focus({ preventScroll: true });
    if (!lines && !columns) return;
    if (columns) { this.tabStart ??= this.active!.column; this.step(0, columns, false, false); }
    else { this.select(this.lineAt.get(this.active!.line)! + lines, this.tabStart ?? this.active!.column); this.tabStart = undefined; }
  }

  private onEditorKey = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (isComposing(event) || !this.draft) return;
    const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (event.key === "Enter") this.close(true, event.altKey ? 0 : event.shiftKey ? -1 : 1);
    else if (event.key === "Tab") this.close(true, 0, event.shiftKey ? -1 : 1);
    else if (event.key === "Escape") this.close(false);
    else if (event.key === "F2") this.draft.typed = !this.draft.typed;
    else if (arrows[event.key] && this.draft.typed && !this.draft.bar && !this.draft.text.startsWith("=") && !event.shiftKey) {
      this.tabStart = undefined;
      const [lines, columns] = arrows[event.key]!;
      this.close(true);
      this.step(lines, columns, false, false);
    } else return;
    event.preventDefault();
  };

  private onEditorBlur = (event: FocusEvent) => {
    if (!this.draft || this.drag?.mode === "point" || !document.hasFocus()) return;
    const to = event.relatedTarget;
    if (to instanceof Node && (to === this.barInput || to === this.editor)) { this.draft.bar = to === this.barInput; return; }
    const focus = this.grid;
    this.close(true);
    if (to instanceof HTMLElement && to !== focus) to.focus();
    else if (!to) focus?.blur();
  };

  private clear(cause: SheetCause = "clear") {
    this.edit(this.places().map(({ row, column }) => ({ row: this.model.rows[row]!.id, column: this.model.columns[column]!.key, value: null })), cause);
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.target !== event.currentTarget) return;
    if (isComposing(event)) { if (!this.draft) this.open(""); return; }
    const mod = isModKey(event), { key, shiftKey: shift, altKey: alt } = event, page = Math.max(1, Math.floor((this.scroller?.clientHeight ?? 400) / this.unit) - this.heads - 2);
    const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const line = this.active ? this.lineAt.get(this.active.line)! : 0, column = this.active?.column ?? 0, last = this.view.lines.length - 1;
    const run = (): boolean => {
      const arrow = arrows[key];
      if (arrow && alt && shift) { if (arrow[1]) this.resize(column, arrow[1]); else this.sortBy(column); return true; }
      if (arrow && alt) { if (!arrow[0]) return false; const here = this.line; if (here && here.open !== undefined && here.open !== arrow[0] > 0) this.toggle(here.id); return true; }
      if (arrow) { this.step(arrow[0], arrow[1], shift, mod); return true; }
      if (event.ctrlKey && key === " ") { if (last >= 0) this.spread(this.spot(0, column), this.spot(last, column)); return true; }
      if (alt && shift && key === "Enter") { this.insertRows("below"); return true; }
      if (alt && shift && key === "Backspace") { this.removeRows(); return true; }
      if (alt && key === "Enter") { this.answer(true); return true; }
      if (alt && key === "Backspace") { this.answer(false); return true; }
      if (alt && (key === "=" || event.code === "Equal")) return this.autoSum();
      if (mod && !alt) {
        const letter = key.toLowerCase();
        if (letter === "z") { this.travel(shift ? "redo" : "undo"); return true; }
        if (letter === "y") { this.travel("redo"); return true; }
        if (letter === "a") { if (last >= 0) this.spread(this.spot(0, 0), this.spot(last, Infinity)); return true; }
        if (letter === "d") { this.fillDown(); return true; }
        if (key === "Home") { this.select(0, 0, shift); return true; }
        if (key === "End") { this.select(last, this.model.columns.length - 1, shift); return true; }
        return false;
      }
      switch (key) {
        case "PageDown": this.select(line + page, column, shift); return true;
        case "PageUp": this.select(line - page, column, shift); return true;
        case "Home": this.select(line, 0, shift); return true;
        case "End": this.select(line, this.model.columns.length - 1, shift); return true;
        case "Enter": this.step(shift ? -1 : 1, 0, false, false); return true;
        case "F2": return this.open(undefined);
        case "Delete": case "Backspace": this.clear(); return true;
        case "Escape": this.reach = this.active; copied = undefined; this.requestUpdate(); return true;
        case "ContextMenu": return this.menu();
        case "F10": return shift && this.menu();
        case " ": if (shift) { if (last >= 0) this.spread(this.spot(line, 0), this.spot(line, Infinity)); return true; } break;
      }
      if (key.length === 1 && ((!event.ctrlKey && !event.metaKey) || event.getModifierState("AltGraph"))) this.open("");
      return false;
    };
    if (run()) { event.preventDefault(); event.stopPropagation(); }
  };

  private autoSum(): boolean {
    const place = this.place;
    if (!place) return true;
    const number = (row: number, column: number) => row >= 0 && column >= 0 && typeof this.model.value(row, column) === "number";
    let { row, column } = place;
    if (number(row - 1, column)) { while (number(row - 1, column)) row--; this.open("=SUM(" + cellName(row, column) + ":" + cellName(place.row - 1, column) + ")"); }
    else { while (number(row, column - 1)) column--; this.open(column < place.column ? "=SUM(" + cellName(row, column) + ":" + cellName(row, place.column - 1) + ")" : "=SUM("); }
    return true;
  }

  private rowsOf(from: number, to: number) { return this.view.lines.slice(from, to + 1).flatMap(line => (line.kind === "row" ? [line.row] : [])); }

  private fillDown() {
    const box = this.box;
    if (!box) return;
    const top = box.top === box.bottom ? box.top - 1 : box.top;
    if (top < 0) return;
    const [seed, ...rest] = this.rowsOf(top, box.bottom);
    if (seed === undefined || !rest.length) return;
    this.edit(rest.flatMap(row => span(box.left, box.right).map(column => {
      const raw = this.model.raw(seed, column);
      return { row: this.model.rows[row]!.id, column: this.model.columns[column]!.key, value: isFormula(raw) ? shiftFormula(raw, row - seed, 0) : raw };
    })), "fill");
  }

  private resize(column: number, by: number) {
    this.sized = this.model.columns.map((_, index) => this.width(index));
    this.sized[column] = Math.max(this.model.isNumeric(column) ? this.automatic[column]! : 2, this.sized[column]! + by);
    this.sizing.widths = this.sized.map(width => width * this.unit);
    this.dispatchEvent(new CustomEvent("table-columns-resize", { detail: { widths: [...this.sized] }, bubbles: true, composed: true }));
    this.requestUpdate();
  }

  private announceView() {
    this.dispatchEvent(new CustomEvent<SheetViewDetail>("sheet-view", { detail: { filters: { ...this.filters }, sort: this.sort, collapsed: [...this.collapsed] }, bubbles: true, composed: true }));
  }

  private toggle(id: string) {
    this.collapsed = this.collapsed.includes(id) ? this.collapsed.filter(other => other !== id) : [...this.collapsed, id];
    this.announceView();
  }

  private sortBy(column: number) {
    const { key } = this.model.columns[column]!;
    this.sort = this.sort?.column !== key ? { column: key } : this.sort.descending ? undefined : { column: key, descending: true };
    this.announceView();
  }

  private filterBy(key: string, rule: string) {
    const { [key]: _, ...rest } = this.filters;
    this.filters = rule.trim() ? { ...rest, [key]: rule } : rest;
    this.announceView();
  }

  private onCopy = (event: ClipboardEvent) => {
    const box = this.box;
    if (!box || !this.held || !event.clipboardData) return;
    event.preventDefault();
    const cells = this.view.lines.slice(box.top, box.bottom + 1).map(line => span(box.left, box.right).map(column => {
      if (line.kind === "group") return { value: column ? null : line.label };
      return { value: this.model.raw(line.row, column), place: { row: line.row, column } };
    }));
    const text = writeTable(cells.map(row => row.map(({ value, place }) => {
      const shown = place ? this.model.value(place.row, place.column) : value;
      return shown instanceof SheetError ? shown.code : editText(shown, place ? this.model.format(place.row, place.column).format : "text");
    })));
    copied = { text, cells };
    event.clipboardData.setData("text/plain", text);
    if (event.type === "cut" && !this.readonly) this.clear();
  };

  private onPaste = (event: ClipboardEvent) => {
    const box = this.box, text = event.clipboardData?.getData("text/plain");
    if (!box || !text || !this.held || this.readonly) return;
    event.preventDefault();
    const own = copied?.text === text ? copied.cells : undefined, block = own ?? readTable(text);
    const tall = block.length, wide = Math.max(...block.map(row => row.length));
    const repeats = (box.bottom - box.top + 1) % tall === 0 && (box.right - box.left + 1) % wide === 0;
    const rows = repeats ? this.rowsOf(box.top, box.bottom) : this.rowsOf(box.top, box.top + tall - 1), columns = repeats ? box.right - box.left + 1 : wide;
    const edits = rows.flatMap((row, down) => span(0, columns - 1).flatMap((across): SheetEdit[] => {
      const column = box.left + across, cell = block[down % tall]![across % wide];
      if (cell === undefined || !this.model.columns[column]) return [];
      const target = { row: this.model.rows[row]!.id, column: this.model.columns[column]!.key };
      if (typeof cell === "string") return [{ ...target, value: readInput(cell, this.model.format(row, column).format) }];
      return [{ ...target, value: isFormula(cell.value) && cell.place ? shiftFormula(cell.value, row - cell.place.row, column - cell.place.column) : cell.value }];
    }));
    if (this.edit(edits, "paste") && !repeats) { this.spread(this.spot(box.top, box.left), this.spot(box.top + tall - 1, box.left + wide - 1)); }
  };

  private allowClipboard = (event: Event) => { if (this.held) event.preventDefault(); };
  private clipboard = [["copy", this.onCopy], ["cut", this.onCopy], ["paste", this.onPaste], ["beforecopy", this.allowClipboard], ["beforecut", this.allowClipboard], ["beforepaste", this.allowClipboard]] as const;
  private get held() { return !this.draft && this.shadowRoot?.activeElement === this.grid; }

  private spotAt(target: EventTarget | Element | null): { line: number; column: number } | undefined {
    const cell = (target as Element | null)?.closest?.<HTMLElement>("[data-line], [data-letter]");
    if (!cell) return undefined;
    return { line: Number(cell.dataset.line ?? -1), column: Number(cell.dataset.column ?? cell.dataset.letter ?? -1) };
  }

  private keepFocus = (event: MouseEvent) => { if (!(event.target as Element).closest("button, input")) event.preventDefault(); };

  private onPress = (event: PointerEvent) => {
    this.touched = event.pointerType === "touch";
    if (event.button !== 0 || this.touched || (event.target as Element).closest("button, input, .ds-table-column-resize")) return;
    const spot = this.spotAt(event.target);
    if (!spot) return;
    if (this.draft && spot.line >= 0 && spot.column >= 0 && this.point(spot, false)) { this.startDrag(event, "point"); return; }
    if (this.draft) this.close(true);
    this.grid?.focus({ preventScroll: true });
    this.tabStart = undefined;
    if ((event.target as Element).closest(".fill")) { this.startDrag(event, "fill"); return; }
    this.take(spot, event.shiftKey);
    if (spot.line >= 0 && spot.column >= 0) this.startDrag(event, "select");
  };

  private take({ line, column }: { line: number; column: number }, extend: boolean) {
    if (line >= 0 && column >= 0) { this.select(line, column, extend); return; }
    if (!this.view.lines.length) return;
    const from = extend ? this.active : undefined;
    this.spread(this.spot(line < 0 ? 0 : from ? this.lineAt.get(from.line)! : line, column < 0 ? 0 : from?.column ?? column), this.spot(line < 0 ? Infinity : line, column < 0 ? Infinity : column));
  }

  private onClick = (event: MouseEvent) => {
    if (!this.touched || (event.target as Element).closest("button, input")) return;
    const spot = this.spotAt(event.target);
    if (!spot) return;
    if (this.draft) { if (spot.line >= 0 && spot.column >= 0 && this.point(spot, false)) return; this.close(true); }
    this.grid?.focus({ preventScroll: true });
    const again = this.active && this.lineAt.get(this.active.line) === spot.line && this.active.column === spot.column;
    this.take(spot, false);
    if (again) this.open(undefined);
  };

  private onDouble = (event: MouseEvent) => {
    if (this.draft || (event.target as Element).closest("button, input, .ds-table-column-resize")) return;
    const spot = this.spotAt(event.target);
    if (spot && spot.line >= 0 && spot.column >= 0) this.open(undefined);
  };

  private point({ line, column }: { line: number; column: number }, extend: boolean): boolean {
    const draft = this.draft, target = this.view.lines[line], field = draft?.bar ? this.barInput : this.editor;
    if (!draft || !field || target?.kind !== "row" || !draft.text.startsWith("=")) return false;
    const at = draft.point?.start ?? field.selectionStart ?? draft.text.length, end = draft.point?.end ?? field.selectionEnd ?? at;
    if (!draft.point && !/[=+\-*/^&<>(,;:×÷−]\s*$/.test(draft.text.slice(0, at))) return false;
    const from = extend && draft.point ? draft.point.from : { row: target.row, column };
    const name = cellName(from.row, from.column), other = cellName(target.row, column), text = name === other ? name : name + ":" + other;
    draft.text = draft.text.slice(0, at) + text + draft.text.slice(end);
    draft.point = { start: at, end: at + text.length, from };
    this.trace();
    field.value = draft.text;
    field.setSelectionRange(at + text.length, at + text.length);
    this.requestUpdate();
    return true;
  }

  private startDrag(event: PointerEvent, mode: Drag["mode"]) {
    this.endDrag();
    this.drag = { mode, pointer: event.pointerId, x: event.clientX, y: event.clientY, frame: 0, box: this.box };
    addEventListener("pointermove", this.follow);
    addEventListener("pointerup", this.drop);
    addEventListener("pointercancel", this.cancelDrag);
  }

  private endDrag() {
    if (this.drag) cancelAnimationFrame(this.drag.frame);
    this.drag = undefined;
    removeEventListener("pointermove", this.follow);
    removeEventListener("pointerup", this.drop);
    removeEventListener("pointercancel", this.cancelDrag);
  }

  private follow = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    if (Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) < 3 && !drag.frame) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.frame) drag.frame = requestAnimationFrame(this.track);
  };

  private track = () => {
    const drag = this.drag, scroller = this.scroller;
    if (!drag || !scroller) return;
    drag.frame = 0;
    const { unit } = this, outer = scroller.getBoundingClientRect();
    const inner = { left: outer.left + this.offset(this.frozenColumns) * unit, right: outer.left + scroller.clientWidth, top: outer.top + this.heads * unit, bottom: outer.top + scroller.clientHeight - (this.totals ? unit : 0) };
    const pull = (at: number, low: number, high: number) => (at < low ? -1 : at > high ? 1 : 0);
    const down = pull(drag.y, inner.top, inner.bottom), across = drag.x > inner.right ? 1 : drag.x < outer.left + 2 * unit ? -1 : 0;
    if (down || across) { scroller.scrollBy(across * unit, down * unit); drag.frame = requestAnimationFrame(this.track); }
    const x = Math.min(Math.max(drag.x, outer.left + 2 * unit + 1), inner.right - 2), y = Math.min(Math.max(drag.y, inner.top + 1), inner.bottom - 2);
    const spot = this.spotAt(this.shadowRoot!.elementFromPoint(x, y));
    if (!spot || spot.line < 0 || spot.column < 0) return;
    if (drag.mode === "point") this.point(spot, true);
    else if (drag.mode === "select") { this.reach = this.spot(spot.line, spot.column); this.requestUpdate(); }
    else if (drag.box) {
      const { box } = drag, below = Math.max(spot.line - box.bottom, box.top - spot.line, 0), beside = Math.max(spot.column - box.right, box.left - spot.column, 0);
      drag.target = !below && !beside ? undefined : below >= beside
        ? { ...box, top: spot.line < box.top ? spot.line : box.bottom + 1, bottom: spot.line < box.top ? box.top - 1 : spot.line }
        : { ...box, left: spot.column < box.left ? spot.column : box.right + 1, right: spot.column < box.left ? box.left - 1 : spot.column };
      this.requestUpdate();
    }
  };

  private drop = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    if (drag.frame) this.track();
    const { mode, box, target } = drag;
    this.endDrag();
    if (mode === "select") this.selected();
    if (mode !== "fill" || !box || !target) { this.requestUpdate(); return; }
    const down = target.left === box.left && target.right === box.right;
    const edits = this.model.fill({ rows: this.rowsOf(box.top, box.bottom), columns: span(box.left, box.right) }, down ? { rows: this.rowsOf(target.top, target.bottom), columns: [] } : { rows: [], columns: span(target.left, target.right) });
    this.edit(edits, "fill");
    this.spread(this.spot(Math.min(box.top, target.top), Math.min(box.left, target.left)), this.spot(Math.max(box.bottom, target.bottom), Math.max(box.right, target.right)));
  };

  private cancelDrag = (event: PointerEvent) => { if (this.drag?.pointer === event.pointerId) { this.endDrag(); this.requestUpdate(); } };

  private menu(at?: { x: number; y: number }): boolean {
    const menu = this.renderRoot.querySelector<Context>("ds-context"), cell = this.renderRoot.querySelector<HTMLElement>("td[data-active]");
    if (!menu || !cell || this.readonly || this.line?.kind !== "row") return false;
    const box = cell.getBoundingClientRect();
    menu.openAt(at ?? { x: box.left, y: box.bottom }, this.grid);
    return true;
  }

  private onContext = (event: MouseEvent) => {
    const spot = this.spotAt(event.target);
    if (!spot || spot.line < 0 || this.readonly) return;
    const box = this.box;
    if (!box || spot.line < box.top || spot.line > box.bottom) this.take(spot, false);
    if (this.view.lines[spot.line]?.kind !== "row") return;
    event.preventDefault();
    const { clientX: x, clientY: y } = event;
    void this.updateComplete.then(() => this.menu({ x, y }));
  };

  private renderCell(line: ViewLine, index: number, column: number, box: Box | undefined): TemplateResult {
    const { model } = this, head = model.columns[column]!, numeric = model.isNumeric(column), held = column < this.frozenColumns;
    const activeHere = this.active?.line === line.id && this.active.column === column;
    const key = line.kind === "row" ? spotKey(line.id, head.key) : "", proposal = this.proposals.get(key), fault = this.faults.get(key), remark = this.remarks.get(key);
    let text = "", after = "", unit = "", failed = false, ghost = false;
    if (line.kind === "row") {
      const value = model.value(line.row, column), look = model.format(line.row, column);
      ({ text, after } = cellText(value, look));
      failed = value instanceof SheetError;
      if (typeof value === "number" && look.currency && look.currency !== model.base) unit = look.currency;
      if (this.draft && this.draft.row === line.id && this.draft.column === column) { text = this.draft.text; after = ""; unit = ""; }
      else if (proposal && !text) { ghost = true; text = typeof proposal.value === "string" ? proposal.value : cellText(proposal.value, look).text; }
    } else if (column === 0) text = (line.label || "–") + " (" + line.rows.length + ")";
    else {
      const how = head.rollup ?? head.total;
      if (how) ({ text, after } = cellText(this.memo("group " + line.id + " " + column, () => model.aggregate(line.rows, column, how)), how === "count" ? { format: "number" } : model.headFormat(column)));
    }
    const depth = line.kind === "row" ? line.depth : 0, reads = line.kind === "row" && this.reads.some(area => inside(area, line.row, column));
    const last = !this.readonly && !this.draft && box && index === box.bottom && column === box.right;
    return html`<td role="gridcell" id=${`cell-${index}-${column}`} aria-colindex=${column + 2} data-line=${index} data-column=${column}
      ?data-numeric=${numeric} ?data-held=${held} ?data-active=${activeHere} aria-selected=${inside(box, index, column) ? "true" : "false"} ?data-read=${reads} ?data-filling=${inside(this.drag?.target, index, column)}
      ?data-error=${failed} ?data-ghost=${ghost} data-mark=${proposal ? "suggestion" : fault ? "check" : remark ? "note" : nothing}
      aria-readonly=${line.kind === "group" || this.readonly || !model.editable(line.row, column) ? "true" : nothing}
      style=${held ? `inset-inline-start: calc(${this.offset(column)} * var(--ds-table-row))` : nothing}
      >${column === 0 && this.view.tree ? html`<span class="branch" style=${`--depth: ${depth}`}>${line.open === undefined ? nothing : html`<button type="button" tabindex="-1" aria-label=${getText(line.open ? "Collapse {label}" : "Expand {label}", { label: text })} aria-expanded=${line.open ? "true" : "false"} @click=${() => { this.toggle(line.id); this.grid?.focus({ preventScroll: true }); }}><ds-icon type="chevron-down" size="large" aria-hidden="true"></ds-icon></button>`}</span>` : nothing}<span class="ds-table__words">${unit ? html`<span class="unit">${unit}</span>` : nothing}${text}${after ? html`<span class="after" aria-hidden="true">${after}</span>` : nothing}</span>${last ? html`<span class="fill" aria-hidden="true"></span>` : nothing}</td>`;
  }

  private renderLine(line: ViewLine, index: number, box: Box | undefined) {
    const row = line.kind === "row" ? this.model.rows[line.row]! : undefined;
    const strong = !row || Boolean(row.summary) || line.open !== undefined;
    return html`<tr aria-rowindex=${index + this.heads + 1} ?data-strong=${strong} ?data-summary=${Boolean(row?.summary)} aria-level=${this.view.tree ? (line.kind === "row" ? line.depth : 0) + 1 : nothing} aria-expanded=${line.open === undefined ? nothing : line.open ? "true" : "false"}>
      <th scope="row" class="ds-table__number" data-line=${index} ?data-chosen=${Boolean(box && index >= box.top && index <= box.bottom)}>${line.kind === "row" ? line.row + 1 : ""}</th>
      ${this.model.columns.map((_, column) => this.renderCell(line, index, column, box))}
    </tr>`;
  }

  private renderHead(box: Box | undefined) {
    const { columns } = this.model, held = this.frozenColumns;
    const seat = (index: number) => (index < held ? `inset-inline-start: calc(${this.offset(index)} * var(--ds-table-row))` : nothing);
    return html`<thead>
      <tr class="ds-table__letters" aria-hidden="true"><td class="ds-table__number" data-letter="-1"></td>${columns.map((_, index) => html`<td data-letter=${index} ?data-held=${index < held} ?data-chosen=${Boolean(box && index >= box.left && index <= box.right)} style=${seat(index)}>${columnName(index)}</td>`)}</tr>
      <tr aria-rowindex="2"><td class="ds-table__number"></td>${columns.map((column, index) => {
        const sorted = this.sort?.column === column.key ? (this.sort.descending ? "descending" : "ascending") : undefined;
        return html`<th scope="col" aria-colindex=${index + 2} aria-sort=${sorted ?? nothing} ?data-numeric=${this.model.isNumeric(index)} ?data-held=${index < held} style=${seat(index)}><button type="button" class="label" tabindex="-1" @click=${() => { this.sortBy(index); this.grid?.focus({ preventScroll: true }); }}><span class="ds-table__words">${column.label}</span>${sorted ? html`<span class="order" aria-hidden="true">${sorted === "ascending" ? "↑" : "↓"}</span>` : nothing}</button>${this.sizing.handle(index, column.label, -1)}</th>`;
      })}</tr>
      ${this.filterable ? html`<tr class="filters" aria-rowindex="3"><td class="ds-table__number"></td>${columns.map((column, index) => html`<td ?data-held=${index < held} ?data-numeric=${this.model.isNumeric(index)} style=${seat(index)}><input type="text" autocomplete="off" spellcheck="false" aria-label=${getText("Filter {label}", { label: column.label })} .value=${live(this.filters[column.key] ?? "")} @input=${(event: Event) => this.filterBy(column.key, (event.target as HTMLInputElement).value)} @keydown=${(event: KeyboardEvent) => this.onFilterKey(event, column.key, index)}></td>`)}</tr>` : nothing}
    </thead>`;
  }

  private onFilterKey(event: KeyboardEvent, key: string, column: number) {
    if (isComposing(event)) return;
    if (event.key === "Escape" && this.filters[key]) this.filterBy(key, "");
    else if (event.key === "Enter" || event.key === "ArrowDown") { this.grid?.focus({ preventScroll: true }); void this.updateComplete.then(() => this.select(0, column)); }
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  private renderTotals() {
    if (!this.totals) return nothing;
    const { model } = this, { filtered, included } = this.view, held = this.frozenColumns;
    return html`<tfoot><tr data-strong><th scope="row" class="ds-table__number"></th>${model.columns.map((column, index) => {
      const look = column.total === "count" ? { format: "number" as const } : model.headFormat(index);
      const { text, after } = column.total ? cellText(this.memo("total " + index, () => model.aggregate(model.lines(index, included), index, column.total!)), look) : { text: index ? "" : getText(filtered ? "Filtered total" : "Total"), after: "" };
      return html`<td ?data-numeric=${model.isNumeric(index)} ?data-held=${index < held} style=${index < held ? `inset-inline-start: calc(${this.offset(index)} * var(--ds-table-row))` : nothing}><span class="ds-table__words">${text}${after ? html`<span class="after" aria-hidden="true">${after}</span>` : nothing}</span></td>`;
    })}</tr></tfoot>`;
  }

  private renderBar() {
    const place = this.place, source = place && this.model.source(place.row, place.column);
    const text = this.draft?.text ?? (!place || !source ? "" : source.kind === "formula" ? source.formula : editText(this.model.raw(place.row, place.column), this.model.format(place.row, place.column).format));
    return html`<div class="bar"><span class="name">${place ? cellName(place.row, place.column) : ""}</span><input type="text" autocomplete="off" spellcheck="false" aria-label=${getText("Cell contents")} ?readonly=${this.readonly || !place || !this.model.editable(place.row, place.column)}
      .value=${live(text)} @focus=${() => { if (this.draft) this.draft.bar = true; else this.open(undefined, true); }} @input=${(event: Event) => this.write((event.target as HTMLInputElement).value)} @keydown=${this.onEditorKey} @blur=${this.onEditorBlur}></div>`;
  }

  private renderStats(box: Box | undefined) {
    const place = this.place, source = place && this.model.source(place.row, place.column);
    const many = box && (box.top !== box.bottom || box.left !== box.right), { count, sum, average, format } = this.memo("tally " + (many ? [box.top, box.bottom, box.left, box.right].join() : ""), () => this.model.tally(many ? this.places(box) : []));
    const unit = format.currency ? " " + format.currency : "", show = (value: Parameters<typeof cellText>[0]) => { const { text } = cellText(value, { ...format, negative: this.negative }); return text + (text ? unit : ""); };
    const figure = (label: string, value: string) => html`<span>${getText(label)} <b>${value}</b></span>`;
    return html`<div class="line"><span class="words">${place && !this.bar ? html`<span class="name">${cellName(place.row, place.column)}</span>${source?.kind === "formula" ? source.formula : ""}` : nothing}</span>
      ${many && count ? html`<span class="figures">${figure("Sum", show(sum))}${figure("Average", show(average))}${figure("Count", String(count))}</span>` : this.model.base ? html`<span class="figures">${this.model.base}</span>` : nothing}</div>`;
  }

  private describe(): { words: string; actions: TemplateResult | typeof nothing } {
    const place = this.place, key = place ? spotKey(this.model.rows[place.row]!.id, this.model.columns[place.column]!.key) : "";
    const proposal = this.proposals.get(key), fault = this.faults.get(key), remark = this.remarks.get(key);
    const button = (label: string, run: () => void, primary = false) => html`<ds-button literal ?primary=${primary} ?secondary=${!primary} @click=${run}>${label}</ds-button>`;
    if (place && proposal) {
      const look = this.model.format(place.row, place.column), { suggestion, value } = proposal, amount = suggestion.changes.length;
      const write = (item: SheetValue) => (isFormula(item) ? item : cellText(item, look).text || "–");
      const effect = this.memo("effect " + suggestion.id, () => this.model.headline(suggestion.changes));
      const row = effect ? this.model.rowIndex(effect.row) : -1, column = effect ? this.model.columnIndex(effect.column) : -1;
      const result = effect ? [this.model.rowLabel(row), this.model.columns[column]!.label, cellText(effect.before, this.model.format(row, column)).text || "–", "→", cellText(effect.after, this.model.format(row, column)).text || "–"].join(" ") : "";
      const words = [(suggestion.by ? suggestion.by + ": " : "") + write(this.model.raw(place.row, place.column)) + " → " + write(value), suggestion.note, result].filter(Boolean).map(part => part!.replace(/\.$/, "")).join(". ");
      return { words, actions: this.readonly ? nothing : html`${button(getText("Accept") + (amount > 1 ? " " + amount : ""), () => this.answer(true), true)}${button(getText("Dismiss"), () => this.answer(false))}` };
    }
    const value = place && this.model.value(place.row, place.column);
    if (fault || value instanceof SheetError) {
      const words = fault ? getText(fault.message, { name: fault.about ?? "" }) : getText(errorWords(value as SheetError), { name: (value as SheetError).about });
      return { words, actions: fault?.fix && !this.readonly ? button(getText("Fix"), () => this.answer(true)) : nothing };
    }
    if (remark) return { words: (remark.by ? remark.by + ": " : "") + remark.text, actions: nothing };
    const waiting = [this.suggestions.length ? getText("Suggestions: {count}", { count: this.suggestions.length }) : "", this.findings.length ? getText("To check: {count}", { count: this.findings.length }) : ""].filter(Boolean).join(". ");
    return { words: waiting, actions: waiting ? button(getText("Review"), () => this.review()) : nothing };
  }

  render() {
    const { model } = this, { lines } = this.view, box = this.box, width = model.columns.length;
    const seen = Math.ceil((this.scroller?.clientHeight || 600) / this.unit) + 3 * STEP;
    const from = Math.min(this.first, Math.max(0, lines.length - seen)), to = Math.min(lines.length, from + seen);
    const gap = (rows: number) => (rows > 0 ? html`<tr class="gap" aria-hidden="true"><td colspan=${width + 1} style=${`height: calc(${rows} * var(--ds-table-row))`}></td></tr>` : nothing);
    const tall = model.rows.length + this.heads + (this.totals ? 1 : 0), active = this.active, line = active ? this.lineAt.get(active.line)! : -1;
    const { words, actions } = this.describe();
    return html`
      ${this.bar ? this.renderBar() : nothing}
      <div class="stage">
        <div class="ds-table-scroll" part="scroll" style=${`--rows: ${tall}`} @scroll=${this.onScroll}>
          <table class="ds-table" part="table" data-sheet data-fit role=${this.view.tree ? "treegrid" : "grid"} tabindex="0" aria-label=${this.label ?? nothing} aria-multiselectable="true" aria-readonly=${this.readonly ? "true" : nothing}
            aria-rowcount=${lines.length + this.heads + (this.totals ? 1 : 0)} aria-colcount=${width + 1} aria-activedescendant=${line >= from && line < to ? `cell-${line}-${active!.column}` : nothing}
            style=${`width: calc(${this.offset(width)} * var(--ds-table-row))`}
            @keydown=${this.onKey} @pointerdown=${this.onPress} @mousedown=${this.keepFocus} @click=${this.onClick} @dblclick=${this.onDouble} @contextmenu=${this.onContext}>
            <colgroup><col style="width: calc(2 * var(--ds-table-row))">${model.columns.map((_, index) => html`<col style=${`width: calc(${this.width(index)} * var(--ds-table-row))`}>`)}</colgroup>
            ${this.renderHead(box)}
            <tbody>${gap(from)}${repeat(lines.slice(from, to), item => item.id, (item, index) => this.renderLine(item, from + index, box))}${gap(lines.length - to)}</tbody>
            ${this.renderTotals()}
          </table>
        </div>
        <input class="editor" part="editor" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" tabindex="-1" ?data-open=${Boolean(this.draft && !this.draft.bar)} aria-label=${getText("Cell contents")}
          .value=${live(this.draft?.text ?? "")} @input=${(event: Event) => this.write((event.target as HTMLInputElement).value)} @keydown=${this.onEditorKey} @blur=${this.onEditorBlur}>
      </div>
      <div class="foot" part="foot">
        ${this.renderStats(box)}
        <div class="line"><span class="words" role="status">${words}</span>${actions}</div>
      </div>
      <ds-context aria-label=${getText("Rows")}>
        <ds-button menu-item literal role="menuitem" @click=${() => this.insertRows("above")}>${getText("Insert row above")}</ds-button>
        <ds-button menu-item literal role="menuitem" @click=${() => this.insertRows("below")}>${getText("Insert row below")}</ds-button>
        <ds-button menu-item literal role="menuitem" @click=${() => this.removeRows()}>${getText("Delete rows")}</ds-button>
      </ds-context>
    `;
  }
}

define("ds-sheet", Sheet);
declare global { interface HTMLElementTagNameMap { "ds-sheet": Sheet } }
