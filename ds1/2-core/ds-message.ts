import { SlotContent } from "../1-root/light-dom";

import { reportFailure, type Failure } from "../1-root/failures";
import { LitElement, html, nothing, type PropertyValues } from "lit";
import { followWords, getText } from "../1-root/words";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { CutFades } from "../1-root/cut-fade";
import { provideIcons } from "./ds-icon";
import bellIcon from "../x-icon/bell.svg?raw";
import checkIcon from "../x-icon/check.svg?raw";
import closeIcon from "../x-icon/close.svg?raw";
import infoIcon from "../x-icon/info.svg?raw";
import warningIcon from "../x-icon/warning.svg?raw";
import { ToastStack } from "../1-root/toast-stack";
import { VISIBLE_TOASTS, type ToastPosition } from "../1-root/toast-queue";
import { appBannerPlacement, appStoreUrl, closeAppBanner, ensureSmartAppBanner, openApp, type AppBannerOptions, type AppBannerPlacement } from "../1-root/app-banner";
export { toast as message } from "../1-root/toast-queue";
export type { ToastOptions as MessageOptions, ToastId as MessageId } from "../1-root/toast-queue";
export type MessageMedium = "inline" | "banner" | "toast" | "assistant" | "app";
import noticeRules from "../1-root/inner/notice.css?inline";
import buttonsRules from "../1-root/inner/buttons.css?inline";
import styles from "./styles/ds-message.css?inline";

provideIcons({ bell: bellIcon, check: checkIcon, close: closeIcon, info: infoIcon, warning: warningIcon });

export type MessageTone = "neutral" | "success" | "warning" | "danger";
const TONES: readonly MessageTone[] = ["neutral", "success", "warning", "danger"];
export const MESSAGE_ICONS: Readonly<Record<MessageTone, string>> = {
  neutral: "info",
  success: "check",
  warning: "warning",
  danger: "warning",
};

export interface MessageDismissDetail { tone: MessageTone }

export class Message extends LitElement {
  static properties = {
    failure: { attribute: false },
    expand: { type: Boolean },
    visibleToasts: { type: Number, attribute: "visible-toasts" },
    richColors: { type: Boolean, attribute: "rich-colors" },
    contained: { type: Boolean },
    label: { type: String },
    closeLabel: { type: String, attribute: "close-label" },
    medium: { type: String, reflect: true },
    position: { type: String },
    duration: { type: Number },
    closeButton: { type: Boolean, attribute: "close-button" },
    tone: { type: String, reflect: true },
    heading: { type: String },
    text: { type: String },
    literal: { type: Boolean, reflect: true },
    icon: { type: String },
    dismissible: { type: Boolean, reflect: true },
    banner: { type: Boolean, reflect: true },
    src: { type: String },
    appId: { type: String, attribute: "app-id" },
    appUrl: { type: String, attribute: "app-url" },
    open: { type: String },
    remember: { type: String },
    preview: { type: Boolean },
  };

  static styles = [metrics, sheet(noticeRules), sheet(buttonsRules), sheet(styles)];
  protected readonly cuts = new CutFades(this, { selector: ".ds-notice__title, .ds-notice__text" });

  declare failure: Failure | undefined;
  private reportedFailure = "";

  declare expand: boolean;
  declare visibleToasts: number;
  declare richColors: boolean;
  declare contained: boolean;
  declare label: string;
  declare closeLabel: string;
  declare medium: MessageMedium;
  declare position: ToastPosition;
  declare duration: number;
  declare closeButton: boolean;
  protected dismissEvent = "ds-message-dismiss";

  declare tone: MessageTone;
  declare heading: string | undefined;
  declare text: string | undefined;
  declare literal: boolean;
  declare icon: string | undefined;
  declare dismissible: boolean;
  declare banner: boolean;
  declare src: string | undefined;
  declare appId: string | undefined;
  declare appUrl: string | undefined;
  declare open: string | undefined;
  declare remember: string | undefined;
  declare preview: boolean;
  private placement: AppBannerPlacement = "none";
  private toasts?: ToastStack;

  private ownRole: string | null = null;
  private readonly slots = new SlotContent(this);
  private readonly slotChanged = () => { this.slots.changed(); this.cuts.measure(); };

  constructor() {
    super();
    followWords(this);
    this.expand = false;
    this.visibleToasts = VISIBLE_TOASTS;
    this.richColors = false;
    this.contained = false;
    this.label = "Messages";
    this.closeLabel = "Close";
    this.medium = "inline";
    this.position = "bottom-right";
    this.duration = Infinity;
    this.closeButton = true;
    this.tone = "neutral";
    this.literal = false;
    this.dismissible = false;
    this.banner = false;
    this.preview = false;
  }

  get resolvedTone(): MessageTone {
    return TONES.includes(this.tone) ? this.tone : "neutral";
  }

  connectedCallback() {
    super.connectedCallback();
    this.syncRole();
    this.syncToasts();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.toasts?.disconnect();
  }

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (changed.has("tone") || changed.has("medium")) this.syncRole();
    this.syncToasts();
    if (this.medium === "app") this.place();
    else if (changed.get("medium") === "app") this.hidden = false;
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (this.medium === "toast") this.toasts?.render();
    if (!this.failure || this.hidden || this.medium === "toast" || this.medium === "app") {
      this.reportedFailure = "";
      return;
    }
    const key = JSON.stringify(this.failure);
    if (key !== this.reportedFailure) {
      this.reportedFailure = key;
      reportFailure(this.failure);
    }
  }

  private get app(): AppBannerOptions {
    return { appId: this.appId, appUrl: this.appUrl, open: this.open, key: this.remember };
  }

  private place() {
    this.placement = this.preview ? "drawn" : appBannerPlacement(this.app);
    if (this.placement === "safari") ensureSmartAppBanner(this.app);
    this.hidden = this.placement !== "drawn";
    const name = this.words(this.heading) || this.querySelector('[slot="heading"]')?.textContent?.trim();
    if (name && this.getAttribute("aria-label") !== name) this.setAttribute("aria-label", name);
  }

  private syncRole() {
    if (!this.isConnected) return;
    const current = this.getAttribute("role");
    if (current !== null && current !== this.ownRole) return;
    this.ownRole = this.medium === "toast" ? "presentation" : this.medium === "app" ? "region" : this.resolvedTone === "danger" ? "alert" : "status";
    if (current !== this.ownRole) this.setAttribute("role", this.ownRole);
  }

  private syncToasts() {
    if (!this.isConnected) return;
    if (this.medium !== "toast") {
      this.toasts?.disconnect();
      return;
    }
    this.toasts ??= new ToastStack(() => ({
      position: this.position,
      expand: this.expand,
      visibleToasts: this.visibleToasts,
      duration: this.duration,
      closeButton: this.closeButton,
      richColors: this.richColors,
      contained: this.contained,
      label: this.words(this.label),
      closeLabel: this.words(this.closeLabel),
      icon: type => Object.assign(document.createElement("ds-icon"), { type }),
    }));
    this.toasts.connect();
  }

  private words(value: string | undefined): string {
    if (!value) return "";
    return this.literal ? value : getText(value) || value;
  }

  dismiss(): boolean {
    const event = new CustomEvent<MessageDismissDetail>(this.dismissEvent, {
      bubbles: true, composed: true, cancelable: true, detail: { tone: this.resolvedTone },
    });
    if (!this.dispatchEvent(event)) return false;
    if (this.medium === "app" && !this.preview) closeAppBanner(this.app);
    const next = this.matches(":focus-within") ? this.neighbour() : undefined;
    this.hidden = true;
    next?.focus();
    return true;
  }

  private neighbour(): HTMLElement | undefined {
    const reachable = Array.from(this.ownerDocument.body.querySelectorAll<HTMLElement>("*")).filter(element =>
      !this.contains(element) && (element.tabIndex >= 0 || element.shadowRoot?.delegatesFocus) && !element.closest("[inert], [hidden]") && element.getClientRects().length > 0);
    return reachable.find(element => this.compareDocumentPosition(element) & this.DOCUMENT_POSITION_FOLLOWING) ?? reachable.reverse().find(element => this.compareDocumentPosition(element) & this.DOCUMENT_POSITION_PRECEDING);
  }

  private openApp(event: MouseEvent) {
    if (!this.open || this.preview) return;
    event.preventDefault();
    openApp(this.app);
  }

  private renderApp() {
    const heading = this.words(this.heading);
    const text = this.words(this.text);
    const changed = () => this.requestUpdate();
    return html`<div class="ds-notice ds-notice--app" part="message notice">
      <span class="ds-notice__picture" part="picture" aria-hidden="true">
        <slot name="icon" @slotchange=${changed}>${this.src ? html`<img src=${this.src} alt="">` : nothing}</slot>
      </span>
      <div class="ds-notice__title" part="title"><slot name="heading" @slotchange=${changed}>${heading}</slot></div>
      <div class="ds-notice__text" part="text"><slot @slotchange=${changed}></slot>${this.slots.has("") ? nothing : text}</div>
      <a class="ds-button ds-button--primary ds-notice__open" part="open" href=${appStoreUrl(this.app) || this.open || nothing} @click=${(event: MouseEvent) => this.openApp(event)}>${getText("Open") || "Open"}</a>
      <button class="ds-button ds-button--icon ds-notice__dismiss" part="dismiss" type="button" aria-label=${this.words(this.closeLabel || "Close")} @click=${() => this.dismiss()}>
        <ds-icon type="close" aria-hidden="true"></ds-icon>
      </button>
    </div>`;
  }

  render() {
    if (this.medium === "toast") return html`${this.toasts?.host}`;
    if (this.medium === "app") return this.placement === "drawn" ? this.renderApp() : nothing;
    const tone = this.resolvedTone;
    const heading = this.words(this.heading);
    const text = this.words(this.text);
    const hasHeading = Boolean(heading) || this.slots.has("heading");
    const slottedText = this.slots.has("");
    const hasText = Boolean(text) || slottedText;
    const hasActions = this.slots.has("actions");
    return html`<div class="ds-notice${tone === "neutral" ? "" : ` ds-notice--${tone}`}${(this.banner || this.medium === "banner") ? " ds-notice--banner" : ""}" part="message notice">
      <span class="ds-notice__mark" part="mark" aria-hidden="true">
        <slot name="icon" @slotchange=${this.slotChanged}><ds-icon size="large" .type=${this.icon || MESSAGE_ICONS[tone]}></ds-icon></slot>
      </span>
      <div class="ds-notice__title" part="title" ?hidden=${!hasHeading}><slot name="heading" @slotchange=${this.slotChanged}>${heading}</slot></div>
      <div class="ds-notice__text" part="text" ?hidden=${!hasText}><slot @slotchange=${this.slotChanged}></slot>${slottedText ? nothing : text}</div>
      <div class="ds-notice__actions" part="actions" ?hidden=${!hasActions}><slot name="actions" @slotchange=${this.slotChanged}></slot></div>
      ${this.dismissible
        ? html`<button class="ds-button ds-button--icon ds-notice__dismiss" part="dismiss" type="button" aria-label=${this.words(this.closeLabel || "Close")} @click=${() => this.dismiss()}>
            <ds-icon type="close" aria-hidden="true"></ds-icon>
          </button>`
        : nothing}
    </div>`;
  }
}

define("ds-message", Message);

declare global {
  interface HTMLElementTagNameMap {
    "ds-message": Message;
  }
}
