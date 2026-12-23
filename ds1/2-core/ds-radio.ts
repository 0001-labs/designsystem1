import { LitElement, html } from "lit";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { CutFades } from "../1-root/cut-fade";
import styles from "./styles/ds-radio.css?inline";

export class Radio extends LitElement {
  static properties = {
    choice: { type: Boolean, reflect: true },
    compact: { type: Boolean, reflect: true },
    preview: { type: Boolean, reflect: true },
    label: { type: String },
  };
  static styles = [metrics, sheet(styles)];
  protected readonly cuts = new CutFades(this, { selector: ".label" });
  declare choice: boolean;
  declare compact: boolean;
  declare preview: boolean;
  declare label: string;
  private named = false;
  constructor() { super(); this.choice = false; this.compact = false; this.preview = false; this.label = ""; }
  protected updated() {
    const control = this.querySelector<HTMLInputElement>(":scope > input");
    if (!control) return;
    if (this.label && (this.named || !control.hasAttribute("aria-label") && !control.labels?.length)) { control.setAttribute("aria-label", this.label); this.named = true; }
    else if (!this.label && this.named) { control.removeAttribute("aria-label"); this.named = false; }
  }
  focus(options?: FocusOptions) { this.querySelector<HTMLInputElement>(":scope > input")?.focus(options); }
  render() {
    return html`<slot @slotchange=${() => this.updated()}></slot>${this.choice ? html`<span class="face" aria-hidden="true">${this.preview ? html`<span class="preview"><slot name="preview"></slot></span>` : null}<span class="label">${this.label}</span></span>` : null}`;
  }
}
define("ds-radio", Radio);
declare global { interface HTMLElementTagNameMap { "ds-radio": Radio } }
