import { SlotContent } from "../1-root/light-dom";

import { LitElement, html, nothing, type PropertyValues } from "lit";
import { followWords, getText } from "../1-root/words";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { attachOverlay, type Drawer } from "../1-root/attach-overlay";
import { hideHeaderOnScroll, markCurrentLink, visibleViewLabels } from "../1-root/header";
import { provideIcons } from "../2-core/ds-icon";
import closeIcon from "../x-icon/close.svg?raw";
import menuIcon from "../x-icon/menu.svg?raw";
import overlay from "../1-root/overlay.css?inline";
import headerRules from "../1-root/inner/header.css?inline";
import buttonsRules from "../1-root/inner/buttons.css?inline";
import dialogRules from "../1-root/inner/dialog.css?inline";
import styles from "./styles/ds-header.css?inline";

provideIcons({ close: closeIcon, menu: menuIcon });

export const MENU_LABEL = "Menu";

export interface HeaderView {
  href: string;
  label: string;
  icon: string;
  current?: boolean;
}

export class Header extends LitElement {
  static properties = {
    views: { attribute: false },
    variant: { type: String, reflect: true },
    brand: { type: String },
    href: { type: String },
    label: { type: String },
    literal: { type: Boolean, reflect: true },
    sticky: { type: Boolean, reflect: true },
    hideOnScroll: { type: Boolean, attribute: "hide-on-scroll", reflect: true },
  };

  static styles = [metrics, sheet(overlay), sheet(headerRules), sheet(buttonsRules), sheet(dialogRules), sheet(styles)];

  declare views?: readonly HeaderView[];
  declare variant: "site" | "app";
  declare brand: string | undefined;
  declare href: string;
  declare label: string | undefined;
  declare literal: boolean;
  declare sticky: boolean;
  declare hideOnScroll: boolean;

  private viewSize?: ResizeObserver;
  private stopScroll?: () => void;
  private drawer: Drawer | null = null;
  private readonly slots = new SlotContent(this);

  constructor() {
    super();
    followWords(this);
    this.variant = "site";
    this.href = "/";
    this.literal = false;
    this.sticky = false;
    this.hideOnScroll = false;
  }

  get menuOpen(): boolean {
    return this.drawer?.isOpen ?? false;
  }

  openMenu(): void { this.drawer?.open(); }

  closeMenu(): void { this.drawer?.close(); }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate();
  }

  disconnectedCallback() {
    this.viewSize?.disconnect();
    this.viewSize = undefined;
    this.stopScroll?.();
    this.stopScroll = undefined;
    this.drawer?.destroy();
    this.drawer = null;
    super.disconnectedCallback();
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("views") && this.views && this.drawer) {
      this.drawer.destroy();
      this.drawer = null;
    }
  }

  protected firstUpdated() {
    if (!this.views) markCurrentLink(this.links());
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (this.isConnected && this.hideOnScroll) this.stopScroll ??= hideHeaderOnScroll(this);
    else if (this.stopScroll) {
      this.stopScroll();
      this.stopScroll = undefined;
    }
    this.viewSize?.disconnect();
    if (this.views) {
      if (!this.isConnected) return;
      const nav = this.renderRoot.querySelector<HTMLElement>('[part="nav"]')!;
      if (typeof ResizeObserver !== "undefined") {
        this.viewSize ??= new ResizeObserver(this.fitViews);
        this.viewSize.observe(nav);
        for (const element of nav.querySelectorAll("ds-icon, [part=view-label]")) this.viewSize.observe(element);
      }
      this.fitViews();
      return;
    }
    if (this.drawer) return;
    const root = this.renderRoot;
    const toggle = root.querySelector<HTMLElement>('[part="toggle"]');
    const panel = root.querySelector<HTMLDialogElement>('[part="drawer"]');
    if (!toggle || !panel) return;
    this.drawer = attachOverlay({
      toggle,
      panel,
      content: () => [...root.querySelectorAll(':is([part="nav"], [part="actions"]):not([hidden])')],
      onToggle: open => this.dispatchEvent(new CustomEvent("ds-header-menu", { bubbles: true, composed: true, detail: { open } })),
    });
  }

  private words(value: string | undefined): string {
    if (!value) return "";
    return this.literal ? value : getText(value) || value;
  }

  private links(): HTMLAnchorElement[] {
    return [...this.children].filter((child): child is HTMLAnchorElement => child.localName === "a" && !child.hasAttribute("slot"));
  }

  private onNavChange = () => {
    markCurrentLink(this.links());
    this.slots.changed();
  };

  private fitViews = () => {
    if (!this.isConnected || !this.views) return;
    const nav = this.renderRoot.querySelector<HTMLElement>('[part="nav"]')!;
    const links = [...nav.querySelectorAll("a")];
    if (!links.length || !nav.clientWidth) return;
    const current = links.findIndex(link => link.hasAttribute("aria-current"));
    const gap = parseFloat(getComputedStyle(nav).columnGap);
    const room = nav.clientWidth - gap * (links.length - 1) - links.reduce((sum, link) => sum + link.querySelector("ds-icon")!.offsetWidth, 0);
    const visible = visibleViewLabels(links.map(link => link.querySelector<HTMLElement>("[part=view-label]")!.offsetWidth), current, room);
    links.forEach((link, i) => link.toggleAttribute("data-icon-only", !visible[i]));
    const target = links.find(link => link.matches(":focus")) ?? links[current];
    if (!target || nav.scrollWidth <= nav.clientWidth) return;
    const bounds = nav.getBoundingClientRect();
    const item = target.getBoundingClientRect();
    if (item.width > bounds.width) {
      nav.scrollLeft += getComputedStyle(nav).direction === "rtl" ? item.right - bounds.right : item.left - bounds.left;
    } else if (item.left < bounds.left) nav.scrollLeft += item.left - bounds.left;
    else if (item.right > bounds.right) nav.scrollLeft += item.right - bounds.right;
  };

  private openView(event: MouseEvent, view: HeaderView) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (!this.dispatchEvent(new CustomEvent("ds-header-navigate", { detail: view, bubbles: true, composed: true, cancelable: true }))) event.preventDefault();
  }

  private viewLink(view: HeaderView) {
    const label = this.words(view.label);
    return html`<a part="view" href=${view.href} aria-label=${label} aria-current=${view.current ? "page" : nothing}
      title=${label} @click=${(event: MouseEvent) => this.openView(event, view)}>
      <ds-icon type=${view.icon} size="large" aria-hidden="true"></ds-icon><span><span part="view-label">${label}</span></span>
    </a>`;
  }

  render() {
    const menu = getText(MENU_LABEL) || MENU_LABEL;
    const close = getText("Close") || "Close";
    const hasNav = this.slots.has("");
    const hasActions = this.slots.has("actions");
    const brand = this.slots.has("brand")
      ? html`<span class="ds-header__brand" part="brand"><slot name="brand" @slotchange=${this.slots.changed}></slot></span>`
      : this.brand
        ? html`<a class="ds-header__brand" part="brand" href=${this.href || "/"}>${this.words(this.brand)}</a>`
        : html`<slot name="brand" @slotchange=${this.slots.changed}></slot>`;
    if (this.views) {
      const row = html`${brand}
        <nav part="nav" aria-label=${this.words(this.label || "Navigation")}>${this.views.map(view => this.viewLink(view))}</nav>
        <div part="actions" ?hidden=${!hasActions}><slot name="actions" @slotchange=${this.slots.changed}></slot></div>`;
      return this.slot === "bar"
        ? html`<div class="ds-header views" part="header">${row}</div>`
        : html`<header class="ds-header views" part="header">${row}</header>`;
    }
    return html`<header class="ds-header${this.variant === "app" ? " ds-header--app" : ""}${this.sticky || this.hideOnScroll ? " ds-header--sticky" : ""}" part="header">
      ${brand}
      <nav class="ds-header__nav" part="nav" id="nav" aria-label=${this.label ? this.words(this.label) : nothing} ?hidden=${!hasNav}><slot @slotchange=${this.onNavChange}></slot></nav>
      <div class="ds-header__actions" part="actions" ?hidden=${!hasActions}><slot name="actions" @slotchange=${this.slots.changed}></slot></div>
      <button class="ds-button ds-button--icon ds-header__toggle" part="toggle" type="button" aria-label=${menu} aria-controls="drawer" ?hidden=${!hasNav && !hasActions}>
        <ds-icon type="menu" size="large" aria-hidden="true"></ds-icon><ds-icon type="close" size="large" aria-hidden="true"></ds-icon>
      </button>
      <dialog class="ds-overlay ds-overlay--screen" part="drawer" id="drawer" aria-label=${menu}>
        <div class="ds-overlay__bar"><button class="ds-button ds-button--icon ds-overlay__close" part="close" type="button" aria-label=${close}>
          <ds-icon type="close" size="large" aria-hidden="true"></ds-icon>
        </button></div>
      </dialog>
    </header>`;
  }
}

define("ds-header", Header);

declare global {
  interface HTMLElementTagNameMap {
    "ds-header": Header;
  }
}
