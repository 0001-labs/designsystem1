import { LitElement, html, nothing } from "lit";
import { SlotContent } from "../1-root/light-dom";
import { followWords, getText } from "../1-root/words";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { CutFades } from "../1-root/cut-fade";
import { figureCells, figureFormat, formatFigure, type FigureFormat, type FigureOptions } from "../2-core/figures";
import { provideIcons } from "../2-core/ds-icon";
import downIcon from "../x-icon/down.svg?raw";
import upIcon from "../x-icon/up.svg?raw";
import figures from "../1-root/figures.css?inline";
import styles from "./styles/ds-stat.css?inline";

provideIcons({ down: downIcon, up: upIcon });

export type StatTone = "danger" | "warning";
const TONES: readonly StatTone[] = ["danger", "warning"];

export class Stat extends LitElement {
  static properties = {
    label: { type: String },
    value: { type: Number },
    figure: { type: String },
    format: { type: String, reflect: true },
    currency: { type: String },
    minor: { type: Boolean },
    whole: { type: Boolean },
    digits: { type: Number },
    change: { type: Number },
    changeFormat: { type: String, attribute: "change-format" },
    changeTone: { type: String, attribute: "change-tone", reflect: true },
    caption: { type: String },
    icon: { type: String },
    tone: { type: String, reflect: true },
    cells: { type: Boolean, reflect: true },
    literal: { type: Boolean, reflect: true },
  };

  static styles = [metrics, sheet(figures), sheet(styles)];
  protected readonly cuts = new CutFades(this, { selector: ".ds-stat__figure" });
  private readonly slots = new SlotContent(this);
  private readonly slotChanged = () => { this.slots.changed(); this.cuts.measure(); };

  declare label: string | undefined;
  declare value: number | undefined;
  declare figure: string | undefined;
  declare format: FigureFormat;
  declare currency: string | undefined;
  declare minor: boolean;
  declare whole: boolean;
  declare digits: number | undefined;
  declare change: number | undefined;
  declare changeFormat: FigureFormat | undefined;
  declare changeTone: StatTone | undefined;
  declare caption: string | undefined;
  declare icon: string | undefined;
  declare tone: StatTone | undefined;
  declare cells: boolean;
  declare literal: boolean;

  constructor() {
    super();
    followWords(this);
    this.format = "number";
    this.minor = false;
    this.whole = false;
    this.cells = false;
    this.literal = false;
  }

  private words(value: string | undefined): string {
    if (!value) return "";
    return this.literal ? value : getText(value) || value;
  }

  private options(format: string | undefined): FigureOptions {
    return { format: figureFormat(format), currency: this.currency, minor: this.minor, whole: this.whole, digits: this.digits };
  }

  get text(): string {
    if (this.figure) return this.words(this.figure);
    return typeof this.value === "number" ? formatFigure(this.value, this.options(this.format)) : "";
  }

  get changeText(): string {
    if (typeof this.change !== "number" || !Number.isFinite(this.change)) return "";
    const format = this.changeFormat ?? this.format;
    return formatFigure(this.change, { ...this.options(format), signed: true });
  }

  private drawFigure(text: string) {
    if (!this.cells || !text) return text;
    return html`<span class="hidden-words">${text}</span><span aria-hidden="true">${figureCells(text).map(cell =>
      cell.digit ? html`<span class="ds-stat__digit">${cell.text}</span>` : cell.text)}</span>`;
  }

  render() {
    const label = this.words(this.label);
    const caption = this.words(this.caption);
    const change = this.changeText;
    const tone = TONES.includes(this.tone as StatTone) ? this.tone : undefined;
    const changeTone = TONES.includes(this.changeTone as StatTone) ? this.changeTone : undefined;
    const hasLabel = Boolean(label) || this.slots.has("label");
    const hasCaption = Boolean(caption) || Boolean(change) || this.slots.has("caption");
    const direction = typeof this.change === "number" && this.change !== 0 ? (this.change > 0 ? "up" : "down") : undefined;
    return html`<div class="ds-stat${tone ? ` ds-stat--${tone}` : ""}" part="stat">
      <div class="ds-stat__label" part="label" ?hidden=${!hasLabel}>
        ${this.icon ? html`<span class="ds-stat__icon" part="icon" aria-hidden="true"><ds-icon .type=${this.icon}></ds-icon></span>` : nothing}<slot name="label" @slotchange=${this.slotChanged}>${label}</slot>
      </div>
      <div class="ds-stat__figure" part="figure"><slot name="figure" @slotchange=${this.slotChanged}>${this.drawFigure(this.text)}</slot></div>
      <slot></slot>
      <div class="ds-stat__caption" part="caption" ?hidden=${!hasCaption}>
        ${change
          ? html`<span class="ds-stat__change${changeTone ? ` ds-stat__change--${changeTone}` : ""}" part="change">${direction
              ? html`<ds-icon size="small" type=${direction} aria-hidden="true"></ds-icon>`
              : nothing}${change}</span>`
          : nothing}<slot name="caption" @slotchange=${this.slotChanged}>${caption}</slot>
      </div>
    </div>`;
  }
}

define("ds-stat", Stat);

declare global {
  interface HTMLElementTagNameMap {
    "ds-stat": Stat;
  }
}
