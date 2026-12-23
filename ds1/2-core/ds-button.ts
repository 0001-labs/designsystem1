import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./ds-text";
import type { ChoiceContrast } from "../1-root/constraints/choice-contrast";
import { Control } from "../1-root/control";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { WholeSquares, needsWholeSquares } from "../1-root/whole-squares";
import { followWords } from "../1-root/words";
import hostStyles from "./styles/ds-button-host.css?inline";
import styles from "./styles/ds-button.css?inline";

import type { SplitSegment } from "./button-split";
import splitStyles from "./styles/ds-button-split.css?inline";
export type { SplitSegment } from "./button-split";

type SplitModule = typeof import("./button-split");
let splitModule: SplitModule | undefined;
let splitLoading: Promise<unknown> | undefined;
const loadSplit = () => (splitLoading ??= import("./button-split").then(
  module => { splitModule = module; },
  () => { splitLoading = undefined; },
));

const STATES = ["aria-haspopup", "aria-expanded", "aria-pressed", "aria-current"];
const RELATIONS = { "aria-describedby": "ariaDescribedByElements", "aria-controls": "ariaControlsElements" } as const;

const UNROUNDED = ':is([icon], [split], [menu-item], [segment], [paper], [role="tab"])';

export class Button extends Control {
  static formAssociated = true;
  static properties = {
    split: { type: Boolean, reflect: true },
    segment: { type: String },
    options: { type: String },
    segments: { attribute: false },
    value: { type: String, reflect: true },
    actions: { type: Boolean, reflect: true },
    labelled: { type: Boolean, reflect: true },
    literal: { type: Boolean, reflect: true },
    compact: { type: Boolean, reflect: true },
    plain: { type: Boolean, reflect: true },
    primary: { type: Boolean, reflect: true },
    secondary: { type: Boolean, reflect: true },
    control: { type: String, reflect: true, noAccessor: true },
    active: { type: Boolean, reflect: true },
    choice: { type: Boolean, reflect: true },
    icon: { type: Boolean, reflect: true },
    wide: { type: Boolean, reflect: true },
    fixed: { type: Boolean, reflect: true },
    fit: { type: Boolean, reflect: true },
    danger: { type: Boolean, reflect: true },
    menuItem: { type: Boolean, reflect: true, attribute: "menu-item" },
    blank: { type: Boolean, reflect: true },
    language: { type: String },
    text: { type: String },
    label: { type: String },
    href: { type: String },
    target: { type: String },
    rel: { type: String },
    _loading: { type: Boolean, state: true },
  };

  declare split: boolean;
  declare segment?: string;
  declare options: string;
  declare segments: ReadonlyArray<SplitSegment> | undefined;
  declare value: string;
  declare actions: boolean;
  declare labelled: boolean;
  declare literal: boolean;
  declare compact: boolean;
  declare plain: boolean;
  private splitRole = false;
  private splitName = false;
  get splitDisabled(): boolean { return this.controlDisabled; }
  private followsWords = false;

  declare primary: boolean;
  declare secondary: boolean;
  declare active: boolean;
  declare choice: boolean;
  declare icon: boolean;
  declare wide: boolean;
  declare fixed: boolean;
  declare fit: boolean;
  declare danger: boolean;
  declare menuItem: boolean;
  private _control = "native";
  get control(): string { return this._control; }
  set control(value: string) {
    const old = this._control;
    this._control = value;
    this.syncControl();
    this.requestUpdate("control", old);
  }
  protected get hostControl(): boolean { return this.control === "host" && !this.split; }
  declare blank: boolean;
  declare language: string;
  declare text: string;
  declare label: string;
  declare href: string;
  declare target: string;
  declare rel: string;

  declare _loading: boolean;

  constructor() {
    super();
    if (needsWholeSquares()) new WholeSquares(this, UNROUNDED);
    if (typeof this.attachInternals === "function") this.attachInternals();
    this.split = false; this.options = ""; this.value = "";
    this.actions = false; this.labelled = false; this.literal = false; this.compact = false; this.plain = false;
    this.active = false;
    this.choice = false;
    this.icon = false;
    this.wide = false;
    this.fixed = false;
    this.fit = false;
    this.danger = false;
    this.menuItem = false;
    this.primary = false;
    this.secondary = false;
    this.disabled = false;
    this.blank = false;
    this.language = "en-US";
    this.text = "";
    this.label = "";
    this.href = "";
    this.target = "";
    this.rel = "";
    this._loading = false;
  }

  static styles = [sheet(styles), metrics, sheet(hostStyles), sheet(splitStyles)];

  _reflectIcon() {
    if (this.control !== "native" || this.split) return;
    const only = this.firstElementChild;
    const icon = !this.text && this.childElementCount === 1 && only?.localName === 'ds-icon' && !(this.textContent ?? '').trim();
    this.toggleAttribute('icon', !!icon);
  }

  private disabledChild?: HTMLButtonElement;
  private syncSlottedControl() {
    const button = this.control === "slotted" && !this.split && this.controlDisabled
      ? this.querySelector<HTMLButtonElement>(":scope > button")
      : null;
    if (this.disabledChild && this.disabledChild !== button) {
      this.disabledChild.disabled = false;
      this.disabledChild = undefined;
    }
    if (button && !button.disabled) {
      button.disabled = true;
      this.disabledChild = button;
    }
  }

  private syncSplitRole() {
    if (this.split && !this.hasAttribute("role")) { this.setAttribute("role", "group"); this.splitRole = true; }
    else if (!this.split && this.splitRole) { this.removeAttribute("role"); this.splitRole = false; this.syncControl(); }
    const name = this.splitRole && this.label ? this.label : "";
    if (name && (this.splitName || !this.hasAttribute("aria-label"))) { this.setAttribute("aria-label", name); this.splitName = true; }
    else if (!name && this.splitName) { this.removeAttribute("aria-label"); this.splitName = false; }
  }

  private choiceContrast?: ChoiceContrast;
  private get joinedChoice(): boolean {
    return this.split && !this.plain && !this.actions || this.hasAttribute("segment") && this.active;
  }

  private syncContrast() {
    if (!this.joinedChoice) {
      if (!this.choiceContrast) return;
      this.choiceContrast.disconnect();
      this.renderRoot.querySelectorAll<HTMLElement>('[style]').forEach(control => control.style.removeProperty("--_ds-choice-ink"));
      return;
    }
    if (!splitModule) {
      void loadSplit().then(() => { if (splitModule && this.isConnected) this.syncContrast(); });
      return;
    }
    this.choiceContrast ??= new splitModule.ChoiceContrast(this, () => [...this.renderRoot.querySelectorAll<HTMLElement>(this.split ? 'button[aria-pressed="true"]' : '[part="control"]')]);
    this.choiceContrast.connect();
    this.choiceContrast.resolve();
  }

  updated() {
    if (this.split && !this.followsWords) { this.followsWords = true; followWords(this); }
    this.syncContrast();
    this.syncSplitRole();
    this.syncSlottedControl();
    this.syncInnerControl();
  }

  focus(options?: FocusOptions) {
    if (this.split) {
      if (splitModule) splitModule.focusSplit(this, options);
      else void loadSplit().then(() => this.updateComplete).then(() => splitModule?.focusSplit(this, options));
      return;
    }
    if (this.control === "slotted") this.querySelector<HTMLElement>(":scope > :is(button, a)")?.focus(options);
    else if (this.hostControl) super.focus(options);
    else this.shadowRoot?.querySelector<HTMLElement>('[part="control"]')?.focus(options);
  }

  static get observedAttributes() { return [...super.observedAttributes, "aria-label", ...STATES, ...Object.keys(RELATIONS)]; }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name.startsWith("aria-") && old !== value) this.requestUpdate();
  }

  private syncInnerControl() {
    if (this.split || this.control !== "native") return;
    const inner = this.renderRoot.querySelector<HTMLElement>('[part="control"]');
    if (!inner) return;
    for (const name of STATES) {
      const value = this.getAttribute(name);
      if (value === null) inner.removeAttribute(name);
      else inner.setAttribute(name, value);
    }
    const root = this.getRootNode() as Document | ShadowRoot;
    for (const [name, property] of Object.entries(RELATIONS)) {
      const ids = (this.getAttribute(name) ?? "").split(/\s+/).filter(Boolean);
      if (!(property in inner) || (!ids.length && !inner.hasAttribute(name))) continue;
      const elements = ids.flatMap(id => root.getElementById?.(id) ?? []);
      inner[property] = elements.length ? elements : null;
    }
  }

  private get controlName(): string | undefined {
    return this.label || (this.splitName ? "" : this.getAttribute("aria-label")) || undefined;
  }

  connectedCallback() {
    super.connectedCallback();
    this.syncSplitRole();
    if (this.hasUpdated && this.joinedChoice) this.syncContrast();
    this._reflectIcon();
    this.syncSlottedControl();
    if (this.split && this.hasUpdated) this.requestUpdate();
  }

  disconnectedCallback() {
    this.choiceContrast?.disconnect();
    super.disconnectedCallback();
  }
  formDisabledCallback(disabled: boolean) { super.formDisabledCallback(disabled); this.syncSlottedControl(); }

  protected scheduleUpdate() {
    return this.split && !splitModule ? loadSplit().then(() => super.scheduleUpdate()) : super.scheduleUpdate();
  }

  render() {
    if (this.split && splitModule) return splitModule.renderSplit(this);
    const hasTextProps = this.text;
    if (this.control === "slotted") return html`<slot @slotchange=${this.syncSlottedControl}></slot>`;
    if (this.hostControl) return html`<slot name="icon"></slot>${hasTextProps ? html`<ds-text .text=${this.text}></ds-text>` : html`<slot></slot>`}<slot name="trailing"></slot>`;

    const content = hasTextProps
      ? html`<ds-text .text=${this.text}></ds-text>`
      : html`<slot @slotchange=${this._reflectIcon}></slot>`;

    if (this.href) {
      const disabled = this.splitDisabled;
      const target = this.target || (this.blank ? "_blank" : "");
      const rel = this.rel || (target === "_blank" ? "noopener noreferrer" : "");
      return html`<a
        part="control"
        ?primary=${this.primary}
        ?secondary=${this.secondary}
        href=${ifDefined(disabled ? undefined : this.href)}
        target=${ifDefined(disabled || !target ? undefined : target)}
        rel=${ifDefined(disabled || !rel ? undefined : rel)}
        role=${ifDefined(disabled ? "link" : undefined)}
        aria-disabled=${ifDefined(disabled ? "true" : undefined)}
        aria-label=${ifDefined(this.controlName)}
        @click=${this._handleClick}
      >${content}</a>`;
    }

    return html`
      <button
        part="control"
        type="button"
        ?primary=${this.primary}
        ?secondary=${this.secondary}
        ?disabled=${this.splitDisabled}
        aria-label=${ifDefined(this.controlName)}
        @click=${this._handleClick}
      >
        ${content}
      </button>
    `;
  }

  private _handleClick(e: Event) {
    if (this.splitDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
  }
}

define("ds-button", Button);

declare global {
  interface HTMLElementTagNameMap {
    "ds-button": Button;
  }
}
