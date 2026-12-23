import { SlotContent } from "../1-root/light-dom";
import { LitElement, html, nothing } from "lit";
import { followWords, getText } from "../1-root/words";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { provideIcons } from "./ds-icon";
import checkIcon from "../x-icon/check.svg?raw";
import empty from "../1-root/empty.css?inline";
import styles from "./styles/ds-empty.css?inline";

provideIcons({ check: checkIcon });

export const EMPTY_HEADING = "Nothing here yet";

export class Empty extends LitElement {
  static properties = {
    heading: { type: String },
    text: { type: String },
    literal: { type: Boolean, reflect: true },
    icon: { type: String },
    centered: { type: Boolean, reflect: true },
    level: { type: Number },
    tone: { type: String, reflect: true },
  };

  static styles = [metrics, sheet(empty), sheet(styles)];

  declare heading: string | undefined;
  declare text: string | undefined;
  declare literal: boolean;
  declare icon: string | undefined;
  declare centered: boolean;
  declare level: number | undefined;
  declare tone: "done" | undefined;

  private readonly slots = new SlotContent(this);

  constructor() {
    super();
    followWords(this);
    this.literal = false;
    this.centered = true;
  }

  private words(value: string | undefined): string {
    if (!value) return "";
    return this.literal ? value : getText(value) || value;
  }

  render() {
    const heading = this.heading ? this.words(this.heading) : getText(EMPTY_HEADING) || EMPTY_HEADING;
    const text = this.words(this.text);
    const done = this.tone === "done";
    const icon = this.icon || (done ? "check" : "");
    const hasIcon = Boolean(icon) || this.slots.has("icon");
    const slottedText = this.slots.has("");
    const hasText = Boolean(text) || slottedText;
    const hasActions = this.slots.has("actions");
    const level = this.level && this.level >= 1 && this.level <= 6 ? Math.round(this.level) : undefined;
    return html`<div class="ds-empty${this.centered ? " ds-empty--centered" : " ds-empty--start"}${done ? " ds-empty--done" : ""}" part="empty">
      <div class="ds-empty__heading" part="heading">
      <div class="ds-empty__icon" part="icon" aria-hidden="true" ?hidden=${!hasIcon}>
        <slot name="icon" @slotchange=${this.slots.changed}>${icon ? html`<ds-icon size=${done ? "small" : "large"} .type=${icon}></ds-icon>` : nothing}</slot>
      </div>
      <div class="ds-empty__title" part="title" role=${level ? "heading" : nothing} aria-level=${level ?? nothing}>
        <slot name="heading" @slotchange=${this.slots.changed}>${heading}</slot>
      </div>
      </div>
      <div class="ds-empty__text" part="text" ?hidden=${!hasText}><slot @slotchange=${this.slots.changed}></slot>${slottedText ? nothing : text}</div>
      <div class="ds-empty__actions" part="actions" ?hidden=${!hasActions}><slot name="actions" @slotchange=${this.slots.changed}></slot></div>
    </div>`;
  }
}

define("ds-empty", Empty);

declare global {
  interface HTMLElementTagNameMap {
    "ds-empty": Empty;
  }
}
