import { LitElement, html, nothing, type PropertyDeclarations, type PropertyValues } from "lit";
import { live } from "lit/directives/live.js";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { getText } from "../1-root/words";
import { isComposing } from "../1-root/keys";
import { formatNumberValue, readNumberExpression, stepPlaces, wholePlaces } from "./number-expression";
import "./ds-icon";
import styles from "./styles/ds-number.css?inline";

const DRAG_THRESHOLD = 3;
const VALUE_PIXELS = 3;

export class NumberField extends LitElement {
  static formAssociated = true;
  static styles = [metrics, sheet(styles)];
  static properties: PropertyDeclarations = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    bigStep: { type: Number, attribute: "big-step" },
    places: { type: Number },
    defaultValue: { type: Number, attribute: "default" },
    label: { type: String },
    icon: { type: String },
    unit: { type: String },
    width: { type: Number, reflect: true },
    dragMode: { type: String, attribute: "drag", reflect: true },
    name: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    ariaLabel: { type: String, attribute: "aria-label" },
    _text: { state: true },
    _scrubbing: { state: true },
    _fieldsetDisabled: { state: true },
  };

  declare value: number;
  declare min: number | undefined;
  declare max: number | undefined;
  declare step: number;
  declare bigStep: number | undefined;
  declare places: number | undefined;
  declare defaultValue: number | undefined;
  declare label: string;
  declare icon: string;
  declare unit: string;
  declare width: number;
  declare dragMode: "lead" | "value";
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare ariaLabel: string | null;
  declare _text: string | undefined;
  declare _scrubbing: boolean;
  declare _fieldsetDisabled: boolean;

  private internals = typeof this.attachInternals === "function" ? this.attachInternals() : null;
  private drag: { id: number; at: number; from: number; moved: boolean; rest: number; vertical: boolean } | null = null;

  constructor() {
    super();
    this.value = 0;
    this.step = 1;
    this.label = "";
    this.icon = "";
    this.unit = "";
    this.width = 4;
    this.dragMode = "lead";
    this.name = "";
    this.disabled = false;
    this.readonly = false;
    this._text = undefined;
    this._scrubbing = false;
    this._fieldsetDisabled = false;
  }

  formDisabledCallback(disabled: boolean) { this._fieldsetDisabled = disabled; }

  get decimals(): number {
    return wholePlaces(this.places ?? stepPlaces(this.step || 1));
  }

  focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector("input");
  }

  private get locked(): boolean {
    return this.disabled || this._fieldsetDisabled || this.readonly;
  }

  private clamp(value: number): number {
    let next = value;
    if (this.min !== undefined && next < this.min) next = this.min;
    if (this.max !== undefined && next > this.max) next = this.max;
    const factor = 10 ** this.decimals;
    const rounded = Math.round(next * factor) / factor;
    if (this.max !== undefined && rounded > this.max) return this.within(Math.floor(this.max * factor) / factor, this.max);
    if (this.min !== undefined && rounded < this.min) return this.within(Math.ceil(this.min * factor) / factor, this.min);
    return rounded;
  }

  private within(rounded: number, bound: number): number {
    return (this.min === undefined || rounded >= this.min) && (this.max === undefined || rounded <= this.max) ? rounded : bound;
  }

  private stepped(from: number, steps: number, size: number): number {
    return this.clamp((Number.isFinite(from) ? from : 0) + steps * (size || 1));
  }

  private emit(type: "input" | "change") {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
  }

  private set(value: number, type: "input" | "change") {
    const next = this.clamp(value);
    if (next === this.value) return;
    this.value = next;
    this.emit(type);
  }

  private commitText() {
    const draft = this._text;
    this._text = undefined;
    if (draft === undefined) return;
    const read = readNumberExpression(draft, this.value);
    if (read !== null) this.set(read, "change");
  }

  private selectValue = () => {
    void this.updateComplete.then(() => {
      const input = this.input;
      if (input && this.shadowRoot?.activeElement === input) input.select();
    });
  };

  private onBlur = () => {
    this.commitText();
  };

  private onKeydown = (event: KeyboardEvent) => {
    if (this.locked || isComposing(event)) return;
    if (event.key === "Enter") {
      event.preventDefault();
      this.commitText();
      this.selectValue();
    } else if (event.key === "Escape") {
      event.preventDefault();
      this._text = undefined;
      this.input?.blur();
    } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const from = this._text === undefined ? this.value : readNumberExpression(this._text, this.value) ?? this.value;
      const size = event.shiftKey ? (this.bigStep ?? this.step * 10) : this.step;
      this.set(this.stepped(from, event.key === "ArrowUp" ? 1 : -1, size), "change");
      this._text = undefined;
      this.selectValue();
    }
  };

  private onText = (event: Event) => {
    event.stopPropagation();
    this._text = (event.target as HTMLInputElement).value;
  };

  private onLeadDown = (event: PointerEvent) => {
    if (this.locked || event.button !== 0 || this.drag) return;
    const vertical = this.dragMode === "value";
    if (vertical && this.shadowRoot?.activeElement === this.input) return;
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.commitText();
    this.drag = { id: event.pointerId, at: vertical ? -event.clientY : event.clientX, from: this.value, moved: false, rest: 0, vertical };
  };

  private onLeadMove = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const at = drag.vertical ? -event.clientY : event.clientX;
    if (!drag.moved && Math.abs(at - drag.at) < DRAG_THRESHOLD) return;
    if (!drag.moved) {
      drag.moved = true;
      this._scrubbing = true;
    }
    const size = event.shiftKey ? (this.bigStep ?? this.step * 10) : this.step;
    const travel = (at - drag.at) / (drag.vertical ? VALUE_PIXELS : 1) + drag.rest;
    const steps = Math.trunc(travel);
    drag.rest = travel - steps;
    drag.at = at;
    if (steps) this.set(this.stepped(this.value, steps, size), "input");
  };

  private onLeadUp = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    this.drag = null;
    this._scrubbing = false;
    if (drag.moved && this.value !== drag.from) this.emit("change");
    else if (!drag.moved) this.focus();
  };

  private onLeadCancel = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    this.drag = null;
    this._scrubbing = false;
    if (this.value !== drag.from) this.set(drag.from, "input");
  };

  private onLeadDouble = () => {
    if (this.locked || this.defaultValue === undefined) return;
    this._text = undefined;
    this.input?.blur();
    if (this.value !== this.clamp(this.defaultValue)) this.set(this.defaultValue, "change");
  };

  private onWindowKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !this.drag) return;
    const from = this.drag.from;
    this.drag = null;
    this._scrubbing = false;
    if (this.value !== from) this.set(from, "input");
  };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("keydown", this.onWindowKey);
  }

  disconnectedCallback() {
    window.removeEventListener("keydown", this.onWindowKey);
    super.disconnectedCallback();
  }

  get written(): string {
    return formatNumberValue(Number.isFinite(this.value) ? this.value : 0, this.decimals);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("value") && typeof this.value === "string") this.value = Number(this.value);
  }

  protected updated(changed: PropertyValues<this>) {
    if (changed.has("width")) this.style.setProperty("--ds-number-squares", String(Math.max(1, Math.round(this.width || 4))));
    if (changed.has("value") || changed.has("disabled")) this.internals?.setFormValue(this.disabled || !Number.isFinite(this.value) ? null : String(this.value));
    this.validate();
  }

  private validate() {
    if (!this.internals?.setValidity) return;
    const low = this.min !== undefined && this.value < this.min;
    const high = this.max !== undefined && this.value > this.max;
    const message = low ? getText("At least {value}", { value: formatNumberValue(this.min!, this.decimals) }) : high ? getText("At most {value}", { value: formatNumberValue(this.max!, this.decimals) }) : "";
    if (low || high) this.internals.setValidity({ rangeUnderflow: low, rangeOverflow: high }, message, this.input ?? undefined);
    else this.internals.setValidity({});
  }

  checkValidity() {
    return this.internals?.checkValidity() ?? true;
  }

  reportValidity() {
    return this.internals?.reportValidity() ?? true;
  }

  formResetCallback() {
    this._text = undefined;
    this.drag = null;
    this._scrubbing = false;
    const initial = Number(this.getAttribute("value") ?? 0);
    this.value = Number.isFinite(initial) ? initial : 0;
  }

  render() {
    const lead = this.icon
      ? html`<ds-icon type=${this.icon} size="large"></ds-icon>`
      : this.label ? html`<span class="lead__words">${this.label}</span>` : nothing;
    const valueText = this.unit ? `${this.written} ${this.unit}` : this.written;
    const handle = this.dragMode === "value";
    return html`<span
      class=${this._scrubbing ? "face scrubbing" : "face"}
      part="face"
      @pointerdown=${handle ? this.onLeadDown : nothing}
      @pointermove=${handle ? this.onLeadMove : nothing}
      @pointerup=${handle ? this.onLeadUp : nothing}
      @pointercancel=${handle ? this.onLeadCancel : nothing}
      @lostpointercapture=${handle ? this.onLeadCancel : nothing}
      @dblclick=${handle ? this.onLeadDouble : nothing}
    >
      ${lead === nothing ? nothing : html`<span
        class="lead"
        part="lead"
        aria-hidden="true"
        @pointerdown=${handle ? nothing : this.onLeadDown}
        @pointermove=${handle ? nothing : this.onLeadMove}
        @pointerup=${handle ? nothing : this.onLeadUp}
        @pointercancel=${handle ? nothing : this.onLeadCancel}
        @lostpointercapture=${handle ? nothing : this.onLeadCancel}
        @dblclick=${handle ? nothing : this.onLeadDouble}
      >${lead}</span>`}
      <input
        part="input"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
        role="spinbutton"
        aria-label=${this.ariaLabel || this.label || nothing}
        aria-valuenow=${Number.isFinite(this.value) ? this.value : nothing}
        aria-valuemin=${this.min ?? nothing}
        aria-valuemax=${this.max ?? nothing}
        aria-valuetext=${valueText}
        .value=${live(this._text ?? this.written)}
        ?disabled=${this.disabled || this._fieldsetDisabled}
        ?readonly=${this.readonly}
        @focus=${this.selectValue}
        @blur=${this.onBlur}
        @keydown=${this.onKeydown}
        @input=${this.onText}
        @change=${(event: Event) => event.stopPropagation()}
      />
      ${this.unit ? html`<span class="unit" part="unit" aria-hidden="true">${this.unit}</span>` : nothing}
    </span>`;
  }
}

define("ds-number", NumberField);
declare global { interface HTMLElementTagNameMap { "ds-number": NumberField } }
