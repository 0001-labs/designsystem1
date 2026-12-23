import { define } from "../../../1-root/define";
import { sheet } from "../../../1-root/sheets";

import { LitElement, html } from "lit";
import styles from "./styles/ds-container.css?inline";

declare global {
  interface CustomElementRegistry {
    define(name: string, constructor: typeof LitElement): void;
  }
  var customElements: CustomElementRegistry;
}

export class Container extends LitElement {
  static styles = sheet(styles);

  render() {
    return html`<slot></slot>`;
  }
}

define("ds-container", Container);

declare global {
  interface HTMLElementTagNameMap {
    "ds-container": Container;
  }
}
