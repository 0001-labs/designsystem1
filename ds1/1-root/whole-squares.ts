import type { LitElement, ReactiveController } from "lit";

const HOST = ":host(:not(#_))";
const SQUARE = "[data-ds-square]{position:absolute;width:0;height:var(--ds-unit);visibility:hidden;pointer-events:none}";
const NATURAL = `${SQUARE}${HOST}{width:max-content!important;min-width:0!important;max-width:none!important;flex:none!important}`;
const squaresSheet = (squares: number) => `${SQUARE}${HOST}{--_ds-hug:calc(${squares} * var(--ds-unit))}`;
const ROUNDING_ROOM = 0.02;

export const wholeSquares = (width: number, unit: number) => Math.max(1, Math.ceil((width - ROUNDING_ROOM) / unit));

export const needsWholeSquares = () =>
  typeof CSS !== "undefined" && typeof ResizeObserver !== "undefined" &&
  typeof CSSStyleSheet !== "undefined" && "replaceSync" in CSSStyleSheet.prototype &&
  !CSS.supports("width", "calc-size(max-content, round(up, size, 20px))");

const owners = new WeakMap<Element, WholeSquares>();
const connected = new Set<WholeSquares>();
let resize: ResizeObserver | undefined;

function measure(hosts: Iterable<WholeSquares>): void {
  const measurable = [...hosts].filter(squares => squares.measurable);
  for (const squares of measurable) squares.showNatural();
  const sizes = measurable.map(squares => squares.read());
  measurable.forEach((squares, index) => squares.write(sizes[index]));
}

const measureAll = () => measure(connected);

function observer(): ResizeObserver {
  if (resize) return resize;
  resize = new ResizeObserver(entries => measure(new Set(entries.flatMap(entry => owners.get(entry.target) ?? []))));
  document.fonts?.addEventListener("loadingdone", measureAll);
  return resize;
}

export class WholeSquares implements ReactiveController {
  #sheet?: CSSStyleSheet;
  readonly #square = document.createElement("span");
  readonly #observed = new Set<Element>();
  readonly #changes = new MutationObserver(() => this.#refresh());
  #squares = 0;

  constructor(private readonly host: LitElement, private readonly unrounded: string) {
    this.#square.setAttribute("data-ds-square", "");
    this.#square.setAttribute("aria-hidden", "true");
    host.addController(this);
  }

  get measurable(): boolean {
    return this.host.hasUpdated && this.host.isConnected && !this.host.matches(this.unrounded);
  }

  hostConnected(): void {
    connected.add(this);
    this.#changes.observe(this.host, { subtree: true, childList: true, characterData: true });
    if (this.host.hasUpdated) this.hostUpdated();
  }

  hostUpdated(): void {
    const root = this.host.renderRoot as ShadowRoot;
    if (this.#square.parentNode !== root) root.prepend(this.#square);
    if (!this.#sheet || !root.adoptedStyleSheets.includes(this.#sheet)) {
      const view = root.ownerDocument.defaultView as (Window & typeof globalThis) | null;
      if (!view?.CSSStyleSheet) return;
      const sheet = new view.CSSStyleSheet();
      sheet.replaceSync(this.#squares ? squaresSheet(this.#squares) : SQUARE);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      this.#sheet = sheet;
    }
    this.#refresh();
  }

  hostDisconnected(): void {
    connected.delete(this);
    this.#changes.disconnect();
    for (const target of this.#observed) resize?.unobserve(target);
    this.#observed.clear();
  }

  showNatural(): void {
    this.#sheet?.replaceSync(NATURAL);
  }

  read(): number {
    const unit = parseFloat(getComputedStyle(this.#square).height);
    const width = parseFloat(getComputedStyle(this.host).width);
    return unit > 0 && width > 0 ? wholeSquares(width, unit) : this.#squares;
  }

  write(squares: number): void {
    this.#squares = squares;
    this.#sheet?.replaceSync(squares ? squaresSheet(squares) : SQUARE);
  }

  #refresh(): void {
    if (!this.host.isConnected) return;
    const words = [...this.host.children, ...this.host.renderRoot.querySelectorAll("ds-text")].filter(child => !child.matches("button, a"));
    const targets = new Set<Element>([this.#square, ...words]);
    for (const target of this.#observed) {
      if (targets.has(target)) continue;
      resize?.unobserve(target);
      this.#observed.delete(target);
    }
    for (const target of targets) {
      if (this.#observed.has(target)) continue;
      this.#observed.add(target);
      owners.set(target, this);
      observer().observe(target);
    }
    measure([this]);
  }
}
