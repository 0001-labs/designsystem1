import { LitElement, html } from "lit";
import styles from "./styles/ds-gap.css?inline";
import { define } from "../../../1-root/define";
import { sheet } from "../../../1-root/sheets";

export class Gap extends LitElement {
  static properties = {
    size: { type: String, reflect: true },
  };

  declare size: "01" | "025" | "05" | "08" | "1" | "2" | "3" | "4" | "8" | "12" | undefined;

  static styles = sheet(styles);

  render() {
    return html``;
  }
}

define("ds-gap", Gap);

declare global {
  interface HTMLElementTagNameMap {
    "ds-gap": Gap;
  }
}
