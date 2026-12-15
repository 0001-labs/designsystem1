import { LitElement, html, nothing, unsafeCSS } from "lit";
import { define } from "../1-root/define";
import { menuPointer } from "../1-root/menu-hover";
import { getText } from "../1-root/words";
import metrics from "../1-root/component-metrics.css?inline";
import overlay from "../1-root/overlay.css?inline";
import inner from "../1-root/inner-controls.css?inline";
import styles from "./styles/ds-app-switch.css?inline";

export interface AppLink {
  name: string;
  href: string;
}

export class AppSwitch extends LitElement {
  static properties = {
    name: { type: String, reflect: true },
    home: { type: String },
    apps: { type: Array },
    open: { state: true },
  };

  static styles = [unsafeCSS(metrics), unsafeCSS(overlay), unsafeCSS(inner), unsafeCSS(styles)];

  declare name: string;
  declare home: string;
  declare apps: AppLink[];
  private declare open: boolean;
  private timer = 0;
  private touched = false;
  private readonly relabel = () => this.requestUpdate();

  constructor() {
    super();
    this.name = "";
    this.home = "/";
    this.apps = [];
    this.open = false;
  }

  connectedCallback() {
    super.connectedCallback();
    menuPointer(this.ownerDocument);
    window.addEventListener("language-changed", this.relabel);
    window.addEventListener("translations-loaded", this.relabel);
  }

  disconnectedCallback() {
    window.removeEventListener("language-changed", this.relabel);
    window.removeEventListener("translations-loaded", this.relabel);
    clearTimeout(this.timer);
    super.disconnectedCallback();
  }

  focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part="brand"]')?.focus(options);
  }

  private show = () => { clearTimeout(this.timer); this.open = true; };
  private hide = (later = false) => {
    clearTimeout(this.timer);
    if (later) this.timer = window.setTimeout(() => { this.open = false; }, 150);
    else this.open = false;
  };

  render() {
    const brand = html`<a
      class="ds-button brand"
      part="brand"
      href=${this.home}
      aria-expanded=${this.apps.length ? (this.open ? "true" : "false") : nothing}
      aria-controls=${this.apps.length ? "apps" : nothing}
      @pointerdown=${(event: PointerEvent) => { this.touched = event.pointerType === "touch"; }}
      @click=${(event: MouseEvent) => {
        if (!this.apps.length || !this.touched || this.open) return;
        event.preventDefault();
        this.show();
      }}
    >${this.name}</a>`;
    if (!this.apps.length) return brand;
    const here = typeof location === "undefined" ? "" : location.origin;
    return html`<div
      class="switch"
      part="switch"
      @pointerenter=${(event: PointerEvent) => { if (menuPointer(this.ownerDocument).entered(event)) this.show(); }}
      @pointerleave=${(event: PointerEvent) => { if (event.pointerType !== "touch") this.hide(true); }}
      @focusin=${this.show}
      @focusout=${(event: FocusEvent) => { if (!this.renderRoot.contains(event.relatedTarget as Node | null)) this.hide(); }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key !== "Escape" || !this.open) return;
        event.preventDefault();
        this.hide();
        this.focus();
      }}
    >
      ${brand}
      <nav class="ds-menu apps" part="apps" id="apps" aria-label=${getText("Apps") || "Apps"} ?hidden=${!this.open}>
        ${this.apps.map(app => html`<a class="ds-menu__item" href=${app.href} aria-current=${sameOrigin(app.href, here) ? "page" : nothing}>${app.name}</a>`)}
      </nav>
    </div>`;
  }
}

function sameOrigin(href: string, origin: string): boolean {
  try { return new URL(href, origin || undefined).origin === origin; } catch { return false; }
}

define("ds-app-switch", AppSwitch);

declare global {
  interface HTMLElementTagNameMap {
    "ds-app-switch": AppSwitch;
  }
}
