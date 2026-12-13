import { LitElement, html, nothing, unsafeCSS, type PropertyValues } from "lit";
import { define } from "../1-root/define";
import { getText } from "../1-root/words";
import metrics from "../1-root/component-metrics.css?inline";
import overlay from "../1-root/overlay.css?inline";
import inner from "../1-root/inner-controls.css?inline";
import "../2-core/ds-icon";
import { startAppScale, type AppGridAnchor } from "./app-scale";
import type { ViewLayout } from "./ds-page";
import "./ds-page";
import "./ds-app-switch";
import type { AppLink } from "./ds-app-switch";
import styles from "./styles/ds-app.css?inline";

export type { AppLink } from "./ds-app-switch";

export class App extends LitElement {
  static properties = {
    name: { type: String, reflect: true },
    home: { type: String },
    layout: { type: String, reflect: true },
    navWidth: { type: Number, attribute: "nav-width" },
    asideWidth: { type: Number, attribute: "aside-width" },
    resizeKey: { type: String, attribute: "resize-key" },
    drawerLabel: { type: String, attribute: "drawer-label" },
    fixedScale: { type: Boolean, attribute: "fixed-scale" },
    gridAnchor: { type: String, attribute: "grid-anchor" },
    flush: { type: Boolean, reflect: true },
    flow: { type: Boolean, reflect: true },
    apps: { type: Array },
    hasNav: { state: true },
    hasActions: { state: true },
    narrow: { state: true },
  };

  declare name: string;
  declare home: string;
  declare layout: ViewLayout;
  declare navWidth: number;
  declare asideWidth: number;
  declare resizeKey: string | undefined;
  declare drawerLabel: string | undefined;
  declare fixedScale: boolean;
  declare gridAnchor: AppGridAnchor | undefined;
  declare flush: boolean;
  declare flow: boolean;
  declare apps: AppLink[];
  private declare hasNav: boolean;
  private declare hasActions: boolean;
  private declare narrow: boolean;

  static styles = [unsafeCSS(metrics), unsafeCSS(overlay), unsafeCSS(inner), unsafeCSS(styles)];

  constructor() {
    super();
    this.name = "";
    this.home = "/";
    this.layout = "inspector";
    this.navWidth = 12;
    this.asideWidth = 12;
    this.fixedScale = false;
    this.flush = false;
    this.flow = false;
    this.apps = [];
    this.hasNav = false;
    this.hasActions = false;
    this.narrow = false;
  }

  private readonly relabel = () => this.requestUpdate();
  private readonly measure = () => {
    this.narrow = this.view?.stacked ?? false;
    this.toggleAttribute("data-narrow", this.narrow);
  };
  private resizing: ResizeObserver | null = null;

  connectedCallback() {
    super.connectedCallback();
    if (!this.fixedScale) startAppScale({ anchor: this.gridAnchor });
    window.addEventListener("language-changed", this.relabel);
    window.addEventListener("translations-loaded", this.relabel);
    this.resizing = typeof ResizeObserver === "function" ? new ResizeObserver(this.measure) : null;
    this.slotted?.observe(this, { childList: true, attributes: true, subtree: true, attributeFilter: ["hidden", "slot"] });
    if (this.hasUpdated) {
      this.observeBar();
      this.syncSlots();
    }
  }

  protected updated(changed: PropertyValues<this>) {
    if (changed.has("gridAnchor") && !this.fixedScale) startAppScale({ anchor: this.gridAnchor ?? "top" });
  }

  disconnectedCallback() {
    window.removeEventListener("language-changed", this.relabel);
    window.removeEventListener("translations-loaded", this.relabel);
    this.resizing?.disconnect();
    this.resizing = null;
    this.slotted?.disconnect();
    super.disconnectedCallback();
  }

  get view() {
    return this.renderRoot?.querySelector("ds-view") ?? null;
  }

  get page() {
    return this.view;
  }

  protected async getUpdateComplete(): Promise<boolean> {
    const done = await super.getUpdateComplete();
    await this.view?.updateComplete;
    return done;
  }

  openDrawer(): void { this.view?.openDrawer(); }
  closeDrawer(): void { this.view?.closeDrawer(); }

  scrollToStart(): void {
    if (this.flow) { window.scrollTo({ top: 0, left: 0 }); return; }
    const page = this.view;
    page?.scrollTo({ top: 0, left: 0 });
    page?.shadowRoot?.querySelector('[part="main"]')?.scrollTo({ top: 0, left: 0 });
  }

  private readonly syncSlots = () => {
    this.hasNav = !!this.querySelector(':scope > [slot="nav"]:not([hidden])');
    this.hasActions = !!this.querySelector(':scope > [slot="actions"]:not([hidden])');
  };
  private readonly slotted = typeof MutationObserver === "function" ? new MutationObserver(this.syncSlots) : null;

  private observeBar() {
    this.resizing?.observe(this.renderRoot.querySelector(".bar")!, { box: "border-box" });
  }

  protected firstUpdated() {
    this.observeBar();
    this.syncSlots();
    const page = this.view;
    if (page) page.drawerToggle = this.renderRoot.querySelector<HTMLElement>('[part="menu"]');
  }

  render() {
    const menu = getText(this.drawerLabel || "Menu") || this.drawerLabel || "Menu";
    const menuShown = this.hasNav || (this.narrow && this.hasActions);
    return html`
      <header class="bar" part="bar">
        <slot name="brand">${this.apps.length ? html`<ds-app-switch exportparts="switch, brand, apps" name=${this.name} home=${this.home} .apps=${this.apps}></ds-app-switch>` : html`<a class="ds-button brand" part="brand" href=${this.home}>${this.name}</a>`}</slot>
        <div class="bar-content"><slot name="bar"></slot></div>
        ${this.narrow ? nothing : html`<div class="actions" part="actions"><slot name="actions" @slotchange=${this.syncSlots}></slot></div>`}
        <button class="ds-button ds-button--icon ds-overlay__toggle menu" part="menu" type="button" aria-label=${menu} aria-expanded="false" ?hidden=${!menuShown}>
          ${menuShown ? html`<ds-icon type="menu" size="large" aria-hidden="true"></ds-icon><ds-icon type="close" size="large" aria-hidden="true"></ds-icon>` : nothing}
        </button>
      </header>
      <ds-view
        part="page"
        exportparts="nav, header, main, aside, footer, drawer, resize, resize-aside"
        layout=${this.layout}
        nav-width=${this.navWidth}
        aside-width=${this.asideWidth}
        resize-key=${this.resizeKey || `ds-app:${this.name || "app"}`}
        drawer-label=${this.drawerLabel || "Menu"}
        ?flush=${this.flush}
        ?fill=${!this.flow}
        resizable
        divided
        drawer
      >
        <slot name="nav" slot="nav" @slotchange=${this.syncSlots}></slot>
        ${this.narrow ? html`<slot name="actions" slot="nav" @slotchange=${this.syncSlots}></slot>` : nothing}
        <slot name="header" slot="header"></slot>
        <slot></slot>
        <slot name="aside" slot="aside"></slot>
        <slot name="footer" slot="footer"></slot>
      </ds-view>
    `;
  }
}

define("ds-app", App);

declare global {
  interface HTMLElementTagNameMap {
    "ds-app": App;
  }
}
