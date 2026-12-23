import { LitElement, html } from "lit";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import styles from "./styles/ds-tag.css?inline";

export class Tag extends LitElement {
  static styles = [metrics, sheet(styles)];
  render() { return html`<span class="frame" part="frame"><span class="words"><slot></slot></span></span>`; }
}
define("ds-tag", Tag);
declare global { interface HTMLElementTagNameMap { "ds-tag": Tag } }
