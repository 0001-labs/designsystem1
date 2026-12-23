import { LitElement, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { getText } from "../1-root/words";
import { CutFades } from "../1-root/cut-fade";
import "../1-root/tooltips";
import "../2-core/ds-button";
import { provideIcons } from "../2-core/ds-icon";
import chevronLeftIcon from "../x-icon/chevron-left.svg?raw";
import chevronRightIcon from "../x-icon/chevron-right.svg?raw";
import rightIcon from "../x-icon/right.svg?raw";
import "./ds-row";
import styles from "./styles/ds-sidebar.css?inline";

provideIcons({ "chevron-left": chevronLeftIcon, "chevron-right": chevronRightIcon, right: rightIcon });

export interface SidebarItem {
  id: string;
  label: string;
  icon?: string;
  depth?: number;
  href?: string;
  expanded?: boolean;
  current?: boolean;
  disabled?: boolean;
  meta?: string;
  detail?: string;
  afterSlot?: string;
  action?: { id: string; label: string; icon?: string; disabled?: boolean };
  reorderable?: boolean;
}

export interface SidebarMoveDetail { id: string; targetId: string; position: "before" | "after"; }

export class Sidebar extends LitElement {
  static properties = {
    items: { attribute: false },
    label: { type: String },
    empty: { type: String },
    expandIcon: { type: String, attribute: "expand-icon" },
    collapseIcon: { type: String, attribute: "collapse-icon" },
    narrow: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    expandLabel: { type: String, attribute: "expand-label" },
    collapseLabel: { type: String, attribute: "collapse-label" },
  };
  declare items: SidebarItem[];
  declare label: string;
  declare empty: string;
  declare expandIcon?: string;
  declare collapseIcon?: string;
  declare narrow: boolean;
  declare reorderable: boolean;
  declare variant?: "cms";
  declare collapsed: boolean;
  declare expandLabel: string;
  declare collapseLabel: string;
  private dragId?: string;
  static styles = [metrics, sheet(styles)];
  protected readonly cuts = new CutFades(this, { selector: ".name" });

  constructor() {
    super();
    this.items = [];
    this.label = "Navigation";
    this.empty = "No items";
    this.narrow = false;
    this.reorderable = false;
    this.collapsed = false;
    this.expandLabel = "Show sidebar";
    this.collapseLabel = "Hide sidebar";
  }

  private resizeObserver?: ResizeObserver;
  private fontsReady = false;

  connectedCallback() {
    super.connectedCallback();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver ??= new ResizeObserver(() => this.markCutLabels());
      this.resizeObserver.observe(this);
    }
    const fonts = this.fontsReady ? undefined : document.fonts?.ready;
    if (fonts) void fonts.then(() => { this.fontsReady = true; this.markCutLabels(); });
  }

  disconnectedCallback() {
    this.clearDrag();
    this.resizeObserver?.disconnect();
    super.disconnectedCallback();
  }

  private focusedId?: string;

  willUpdate() {
    this.focusedId = (this.shadowRoot?.activeElement as HTMLElement | null | undefined)?.dataset.item;
  }

  private keepFocus() {
    if (!this.focusedId || this.shadowRoot?.activeElement) return;
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    if (!active || active === this.ownerDocument.body) this.focusItem(this.focusedId);
  }

  updated() {
    this.keepFocus();
    this.markCutLabels();
    if (this.dragId && !this.canMove(this.items.find(item => item.id === this.dragId))) this.clearDrag();
  }

  private markCutLabels() {
    const labels = new Map(this.items.map(item => [item.id, item.label]));
    this.renderRoot.querySelectorAll<HTMLElement>("[data-item]").forEach(control => {
      const name = control.querySelector<HTMLElement>(".name");
      const label = labels.get(control.dataset.item ?? "");
      if (label && name && name.scrollWidth > name.clientWidth) control.dataset.tooltip = label;
      else delete control.dataset.tooltip;
    });
  }

  private request(name: string, detail: object): boolean {
    return this.dispatchEvent(new CustomEvent(`sidebar-${name}`, { detail, bubbles: true, composed: true, cancelable: true }));
  }

  private toggle(item: SidebarItem) {
    if (item.disabled) return;
    this.request("toggle", { id: item.id, expanded: !item.expanded });
  }

  private activate(event: MouseEvent, item: SidebarItem) {
    if (item.disabled) { event.preventDefault(); return; }
    if (item.href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (!item.href && item.expanded !== undefined) { this.toggle(item); return; }
    if (!this.request("activate", { id: item.id })) event.preventDefault();
  }

  focusItem(id: string) {
    this.row(id)?.focus();
  }

  scrollToCurrent() {
    this.renderRoot.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }

  private row(id: string) {
    return [...this.renderRoot.querySelectorAll<HTMLElement>("[data-item]")].find(row => row.dataset.item === id);
  }

  private canMove(item?: SidebarItem): item is SidebarItem {
    return Boolean(this.reorderable && item && !item.disabled && item.reorderable !== false);
  }

  private parent(item: SidebarItem): string | undefined {
    const depth = item.depth ?? 0;
    return this.items.slice(0, this.items.indexOf(item)).reverse().find(row => (row.depth ?? 0) < depth)?.id;
  }

  private moveAllowed(source?: SidebarItem, target?: SidebarItem): boolean {
    return this.canMove(source) && this.canMove(target) && source.id !== target.id &&
      (source.depth ?? 0) === (target.depth ?? 0) && this.parent(source) === this.parent(target);
  }

  private clearDrag() {
    this.dragId = undefined;
    this.renderRoot.querySelectorAll("[data-drop]").forEach(row => row.removeAttribute("data-drop"));
  }

  private dragStart(event: DragEvent, item: SidebarItem) {
    if (!this.canMove(item) || !event.dataTransfer || event.composedPath().some(node =>
      node instanceof HTMLElement && (node.classList.contains("action") || node.classList.contains("disclosure")))) {
      event.preventDefault(); return;
    }
    this.dragId = item.id;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
  }

  private dragOver(event: DragEvent, target: SidebarItem) {
    this.renderRoot.querySelectorAll("[data-drop]").forEach(row => row.removeAttribute("data-drop"));
    if (!this.moveAllowed(this.items.find(item => item.id === this.dragId), target)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    const row = event.currentTarget as HTMLElement;
    const bounds = row.getBoundingClientRect();
    row.dataset.drop = event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
  }

  private drop(event: DragEvent, target: SidebarItem) {
    const source = this.items.find(item => item.id === this.dragId);
    const position = (event.currentTarget as HTMLElement).dataset.drop;
    if (this.moveAllowed(source, target) && (position === "before" || position === "after")) {
      event.preventDefault();
      this.request("move", { id: source!.id, targetId: target.id, position } satisfies SidebarMoveDetail);
    }
    this.clearDrag();
  }

  private navigate(event: KeyboardEvent, item: SidebarItem) {
    if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && this.canMove(item) && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const siblings = this.items.filter(row => this.moveAllowed(item, row) || row.id === item.id);
      const target = siblings[siblings.indexOf(item) + (event.key === "ArrowUp" ? -1 : 1)];
      if (target) this.request("move", { id: item.id, targetId: target.id, position: event.key === "ArrowUp" ? "before" : "after" } satisfies SidebarMoveDetail);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = this.items.indexOf(item);
    let target: SidebarItem | undefined;
    const available = this.items.filter(row => !row.disabled);
    const position = available.indexOf(item);
    const rtl = getComputedStyle(this).direction === "rtl";
    const [inwards, outwards] = rtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    if (event.key === "ArrowDown") target = available[Math.min(position + 1, available.length - 1)];
    else if (event.key === "ArrowUp") target = available[Math.max(position - 1, 0)];
    else if (event.key === "Home") target = available[0];
    else if (event.key === "End") target = available[available.length - 1];
    else if (event.key === inwards) {
      if (item.expanded === false) this.toggle(item);
      else if (item.expanded && (this.items[index + 1]?.depth ?? 0) > (item.depth ?? 0)) target = this.items[index + 1];
    } else if (event.key === outwards) {
      if (item.expanded) this.toggle(item);
      else target = this.items.slice(0, index).reverse().find(row => (row.depth ?? 0) < (item.depth ?? 0) && !row.disabled);
    } else return;
    event.preventDefault();
    if (target && !target.disabled) this.focusItem(target.id);
  }

  private renderDisclosure(item: SidebarItem) {
    return item.expanded !== undefined ? html`
            <ds-button control="slotted" icon class="disclosure" ?disabled=${item.disabled}>
              <button type="button" aria-label=${getText(item.expanded ? "Collapse {label}" : "Expand {label}", { label: item.label })}
                aria-expanded=${item.expanded} @click=${() => this.toggle(item)}>
                <ds-icon type=${(item.expanded ? this.collapseIcon : this.expandIcon) || "right"} aria-hidden="true" ?data-open=${item.expanded && !this.collapseIcon}></ds-icon>
              </button>
            </ds-button>` : nothing;
  }

  private toggleCms() {
    const collapsed = !this.collapsed;
    if (this.request("collapse", { collapsed })) this.collapsed = collapsed;
  }

  focusToggle() {
    this.renderRoot.querySelector<HTMLButtonElement>(".cms-toggle > button")?.focus();
  }

  private renderCms() {
    const label = getText(this.collapsed ? this.expandLabel : this.collapseLabel);
    return html`
      <div class="cms-heading" part="heading">
        <div class="cms-title" ?hidden=${this.collapsed}><slot name="header"></slot></div>
        <ds-button class="cms-toggle" control="slotted" plain icon>
          <button type="button" aria-label=${label} aria-expanded=${!this.collapsed} aria-controls="cms-links cms-footer cms-account"
            data-tooltip=${label} @click=${this.toggleCms}><ds-icon type=${this.collapsed ? "chevron-right" : "chevron-left"} aria-hidden="true"></ds-icon></button>
        </ds-button>
      </div>
      <nav class="cms-links" part="navigation" id="cms-links" aria-label=${this.label} ?hidden=${this.collapsed}><slot></slot></nav>
      <div class="cms-footer" part="footer" id="cms-footer" ?hidden=${this.collapsed}><slot name="footer"></slot></div>
      <div class="cms-account" part="account" id="cms-account" ?hidden=${this.collapsed}><slot name="account"></slot></div>
    `;
  }

  render() {
    if (this.variant === "cms") return this.renderCms();
    return html`<slot name="header"></slot><nav aria-label=${this.label}>
      ${repeat(this.items, item => item.id, item => html`
        <ds-row class="row" ?data-current=${item.current} ?data-disabled=${item.disabled}
          style=${`--depth:${Math.max(0, item.depth ?? 0)}`}
          draggable=${this.canMove(item) ? "true" : "false"}
          @dragstart=${(event: DragEvent) => this.dragStart(event, item)}
          @dragover=${(event: DragEvent) => this.dragOver(event, item)}
          @dragleave=${(event: DragEvent) => { if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) (event.currentTarget as HTMLElement).removeAttribute("data-drop"); }}
          @drop=${(event: DragEvent) => this.drop(event, item)}
          @dragend=${() => this.clearDrag()}>
          <ds-button control="slotted" class="choice" ?disabled=${item.disabled}>
            ${item.href && !item.disabled ? html`
              <a href=${item.href} draggable=${ifDefined(this.reorderable ? "false" : undefined)} data-item=${item.id} aria-current=${ifDefined(item.current ? "page" : undefined)}
                @click=${(event: MouseEvent) => this.activate(event, item)}
                @keydown=${(event: KeyboardEvent) => this.navigate(event, item)}><span class="name">${item.icon ? html`<ds-icon type=${item.icon} aria-hidden="true"></ds-icon>` : nothing}${item.label}${item.detail ? html`<span class="detail">${item.detail}</span>` : nothing}</span></a>` : html`
              <button type="button" data-item=${item.id} ?disabled=${item.disabled}
                aria-expanded=${ifDefined(item.expanded === undefined ? undefined : String(item.expanded))}
                aria-current=${ifDefined(item.current ? "page" : undefined)}
                @click=${(event: MouseEvent) => this.activate(event, item)}
                @keydown=${(event: KeyboardEvent) => this.navigate(event, item)}><span class="name">${item.icon ? html`<ds-icon type=${item.icon} aria-hidden="true"></ds-icon>` : nothing}${item.label}${item.detail ? html`<span class="detail">${item.detail}</span>` : nothing}</span></button>`}
          </ds-button>
          ${this.renderDisclosure(item)}
          <span class="spacer" aria-hidden="true"></span>
          ${item.meta ? html`<span class="meta">${item.meta}</span>` : nothing}
          ${item.action ? html`<ds-button control="slotted" ?fit=${!item.action.icon} ?icon=${Boolean(item.action.icon)} class="action" ?disabled=${item.disabled || item.action.disabled}><button type="button"
            aria-label=${`${item.action.label}: ${item.label}`}
            @click=${() => { if (!item.disabled && !item.action?.disabled) this.request("action", { id: item.id, action: item.action!.id }); }}>${item.action.icon ? html`<ds-icon type=${item.action.icon} aria-hidden="true"></ds-icon>` : item.action.label}</button></ds-button>` : nothing}
        </ds-row>${item.afterSlot ? html`<slot name=${item.afterSlot}></slot>` : nothing}`)}
      ${this.items.length ? nothing : html`<p class="empty" role="status">${getText(this.empty)}</p>`}
    </nav><slot name="footer"></slot>`;
  }
}

define("ds-sidebar", Sidebar);
declare global { interface HTMLElementTagNameMap { "ds-sidebar": Sidebar } }
