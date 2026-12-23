import { LitElement, html } from "lit";
import { define } from "../../../1-root/define";
import { sheet } from "../../../1-root/sheets";
import { followWords, getText } from "../../../1-root/words";
import styles from "./styles/ds-loading.css?inline";

export const LOADING_LABEL = "Loading";

export const LOADING_CONTROLS =
  "button, [role='button'], ds-button, .ds-button, ds-input, ds-select, .ds-field, .ds-input, .ds-select";

export function inLoadingControl(element: Element): boolean {
  let node: Element | null = element.parentElement ?? hostOf(element);
  while (node) {
    if (node.closest(LOADING_CONTROLS)) return true;
    node = hostOf(node);
  }
  return false;
}

function hostOf(element: Element): Element | null {
  const root = element.getRootNode();
  return root instanceof ShadowRoot ? root.host : null;
}

export class LoadingIndicator extends LitElement {
  static properties = {
    label: { type: String },
    variant: { type: String },
    gradient: { type: Boolean, reflect: true },
    inControl: { state: true },
  };
  static styles = sheet(styles);
  declare label: string;
  declare variant: string;
  declare gradient: boolean;
  declare inControl: boolean;
  constructor() {
    super();
    followWords(this);
    this.label = "";
    this.variant = "bar";
    this.gradient = false;
    this.inControl = false;
  }
  connectedCallback() {
    super.connectedCallback();
    this.inControl = inLoadingControl(this);
  }
  render() {
    const label = this.label || getText(LOADING_LABEL) || LOADING_LABEL;
    return html`<span class="ds-loading" data-variant=${this.variant} ?data-gradient=${this.gradient} data-context=${this.inControl ? "control" : "page"} role="status" aria-label=${label} aria-busy="true"><span class="ds-loading__fill" aria-hidden="true"></span></span>`;
  }
}
define("ds-loading", LoadingIndicator);
