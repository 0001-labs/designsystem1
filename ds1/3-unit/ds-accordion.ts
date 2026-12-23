import { LitElement, html } from "lit";
import "../2-core/ds-text";
import { provideIcons } from "../2-core/ds-icon";
import chevronDownIcon from "../x-icon/chevron-down.svg?raw";
import { define } from "../1-root/define";
import { hasSlottedContent } from "../1-root/light-dom";
import { metrics, sheet } from "../1-root/sheets";
import styles from "./styles/ds-accordion.css?inline";

provideIcons({ "chevron-down": chevronDownIcon });

export class Accordion extends LitElement {
  static properties = {
    summary: { type: String },
    details: { type: String },
    literal: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    control: { type: String, reflect: true },
    icon: { type: String, reflect: true },
    _hasSlottedContent: { type: Boolean, state: true },
  };

  declare summary: string;
  declare details: string;
  declare literal: boolean;
  declare open: boolean;
  declare control: string;
  declare icon: string;
  declare _hasSlottedContent: boolean;

  constructor() {
    super();
    this.summary = "";
    this.details = "";
    this.literal = false;
    this.open = false;
    this.control = "native";
    this.icon = "chevron-down";
    this._hasSlottedContent = false;
    this.addEventListener("click", event => {
      if (this.control !== "slotted") return;
      const trigger = this.querySelector<HTMLButtonElement>(':scope > [slot="trigger"] > button');
      if (!trigger || trigger.disabled || event.defaultPrevented || !event.composedPath().includes(trigger)) return;
      this.requestToggle(!this.open);
    });
  }

  private requestToggle(open: boolean) {
    const request = new CustomEvent("ds-accordion-toggle", { detail: { open }, bubbles: true, composed: true, cancelable: true });
    if (this.dispatchEvent(request)) this.open = open;
  }

  private nativeToggle(event: Event) {
    const panel = event.currentTarget as HTMLDetailsElement;
    if (panel.open === this.open) return;
    this.requestToggle(panel.open);
    if (panel.open !== this.open) panel.open = this.open;
  }

  private syncFrame = () => {
    if (this.control !== "slotted") return;
    const trigger = this.querySelector<HTMLButtonElement>(':scope > [slot="trigger"] > button');
    const content = this.querySelector<HTMLElement>(':scope > [slot="details"]');
    if (trigger) trigger.setAttribute("aria-expanded", String(this.open));
    if (content) {
      if (!this.open && content.contains(this.ownerDocument.activeElement)) trigger?.focus({preventScroll: true});
      content.hidden = !this.open;
    }
  };
  willUpdate() { if (!this.hasUpdated) this._hasSlottedContent = hasSlottedContent(this, "details"); }
  updated() { this.syncFrame(); }

  static styles = [metrics, sheet(styles)];

  private _handleSlotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const assignedNodes = slot.assignedNodes({ flatten: true });
    const hasContent = assignedNodes.some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
    );
    this._hasSlottedContent = hasContent;
  }

  render() {
    if (this.control === "slotted") return html`<div class="header"><slot name="trigger" @slotchange=${this.syncFrame}></slot><slot name="actions"></slot></div><slot name="details" @slotchange=${this.syncFrame}></slot>`;
    return html`
      <details ?open=${this.open} @toggle=${this.nativeToggle}>
        <summary part="summary">
          <span class="summaryRow" part="row">
            <slot class="summaryText" name="summary"><ds-text .text=${this.summary} ?literal=${this.literal}></ds-text></slot>
            <ds-icon class="chevron" type=${this.icon} size="large" aria-hidden="true"></ds-icon>
          </span>
        </summary>

        <div class="detailsBody" part="details">
          <slot name="details" @slotchange=${this._handleSlotChange}></slot>
          ${!this._hasSlottedContent
            ? html`<ds-text
                class="detailsText"
                .text=${this.details}
                ?literal=${this.literal}
              ></ds-text>`
            : ""}
        </div>
      </details>
    `;
  }
}

define("ds-accordion", Accordion);

declare global {
  interface HTMLElementTagNameMap {
    "ds-accordion": Accordion;
  }
}
