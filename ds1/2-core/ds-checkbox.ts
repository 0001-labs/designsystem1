import { LitElement, html } from "lit";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import check from "../x-icon/check.svg?raw";
import styles from "./styles/ds-checkbox.css?inline";

export class Checkbox extends LitElement {
  static styles = [metrics, sheet(styles), sheet(`:host { --ds-checkbox-mark: url("data:image/svg+xml,${encodeURIComponent(check)}"); }`)];
  focus(options?: FocusOptions) { this.querySelector<HTMLInputElement>(":scope > input")?.focus(options); }
  render() { return html`<slot></slot>`; }
}

define("ds-checkbox", Checkbox);
declare global { interface HTMLElementTagNameMap { "ds-checkbox": Checkbox } }
