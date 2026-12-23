import { LitElement, html, nothing, type PropertyValues } from "lit";
import { define } from "../1-root/define";
import { SlotContent } from "../1-root/light-dom";
import { metrics, sheet } from "../1-root/sheets";
import card from "../1-root/card.css?inline";
import styles from "./styles/ds-card.css?inline";

const squares = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : undefined;

const PADDING: Record<string, string> = {
  none: "0px",
  small: "calc(var(--ds-unit) / 2)",
  medium: "var(--ds-unit)",
  large: "calc(var(--ds-unit) * 2)",
};

export class Card extends LitElement {
  static properties = {
    href: { type: String, reflect: true },
    interactive: { type: Boolean, reflect: true },
    tone: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    width: { type: Number, reflect: true },
    height: { type: Number, reflect: true },
    mediaHeight: { type: Number, attribute: "media-height", reflect: true },
    padding: { type: String, reflect: true },
    media: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  static styles = [metrics, sheet(card), sheet(styles)];

  declare href: string | undefined;
  declare interactive: boolean;
  declare tone: string | undefined;
  declare variant: "filled" | "outlined";
  declare width: number | undefined;
  declare height: number | undefined;
  declare mediaHeight: number | undefined;
  declare padding: "none" | "small" | "medium" | "large";
  declare media: "start" | "center" | "bleed";
  declare disabled: boolean;
  private readonly slots = new SlotContent(this);

  constructor() {
    super();
    this.interactive = false;
    this.variant = "filled";
    this.padding = "medium";
    this.media = "start";
    this.disabled = false;
  }

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    const width = squares(this.width);
    const height = squares(this.height);
    if (width) this.style.setProperty("--ds-card-width", `calc(var(--ds-unit) * ${width})`);
    else this.style.removeProperty("--ds-card-width");
    if (height) this.style.setProperty("--ds-card-height", `calc(var(--ds-unit) * ${height})`);
    else this.style.removeProperty("--ds-card-height");
    const mediaHeight = squares(this.mediaHeight);
    if (mediaHeight) this.style.setProperty("--ds-card-media-height", `calc(var(--ds-unit) * ${mediaHeight})`);
    else this.style.removeProperty("--ds-card-media-height");
    this.style.setProperty("--ds-card-padding", PADDING[this.padding] ?? PADDING.medium);
  }

  private press(event: Event) {
    if (!this.interactive || this.disabled) return;
    if (event instanceof KeyboardEvent) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (event.repeat) return;
    }
    this.dispatchEvent(new CustomEvent("ds-card-press", { bubbles: true, composed: true }));
  }

  render() {
    const tone = this.tone || nothing;
    const media = this.media === "center" || this.media === "bleed" ? ` ds-card__media--${this.media}` : "";
    const parts = html`
      <span class="ds-card__label" part="label" ?hidden=${!this.slots.has("label")}><slot name="label" @slotchange=${this.slots.changed}></slot></span>
      <span class="ds-card__title" part="title" ?hidden=${!this.slots.has("title")}><slot name="title" @slotchange=${this.slots.changed}></slot></span>
      <div class="ds-card__body" part="body"><slot></slot></div>
      <div class="ds-card__media${media}${squares(this.mediaHeight) ? " ds-card__media--fixed" : ""}" part="media" ?hidden=${!this.slots.has("media")}><slot name="media" @slotchange=${this.slots.changed}></slot></div>`;
    const className = `ds-card${this.variant === "outlined" ? " ds-card--outlined" : ""}`;
    if (this.href && !this.disabled) {
      return html`<a class=${className} part="card" href=${this.href} data-tone=${tone}>${parts}</a>`;
    }
    if (this.interactive) {
      return html`<div
        class=${className}
        part="card"
        role="button"
        tabindex=${this.disabled ? -1 : 0}
        aria-disabled=${this.disabled ? "true" : nothing}
        data-interactive
        data-tone=${tone}
        @click=${this.press}
        @keydown=${this.press}
      >${parts}</div>`;
    }
    return html`<div class=${className} part="card" data-tone=${tone}>${parts}</div>`;
  }
}

define("ds-card", Card);

declare global {
  interface HTMLElementTagNameMap {
    "ds-card": Card;
  }
}
