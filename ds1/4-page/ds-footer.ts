import { LitElement, html, nothing } from "lit";
import { SlotContent } from "../1-root/light-dom";
import { followWords, getText } from "../1-root/words";
import { define } from "../1-root/define";
import { metrics, sheet } from "../1-root/sheets";
import { CutFades } from "../1-root/cut-fade";
import headingsRules from "../1-root/inner/headings.css?inline";
import footerRules from "../1-root/inner/footer.css?inline";
import buttonsRules from "../1-root/inner/buttons.css?inline";
import styles from "./styles/ds-footer.css?inline";

export interface FooterLink {
  label: string;
  href?: string;
  external?: boolean;
  current?: boolean;
  icon?: string;
}

export type FooterIcons = "row" | "stack";

export interface FooterColumn {
  heading?: string;
  href?: string;
  links: FooterLink[];
  width?: number;
  icons?: FooterIcons;
}

export type FooterPreference = "language" | "theme" | "shape";
const PREFERENCES: readonly FooterPreference[] = ["language", "theme", "shape"];
const DEFAULT_PREFERENCES: readonly FooterPreference[] = ["language", "theme"];

export function footerColumnWidth(width: unknown): number {
  const squares = Math.round(Number(width));
  return Number.isFinite(squares) && squares >= 1 ? squares : 8;
}

export function footerPreferences(value: string | null | undefined): FooterPreference[] {
  if (value == null || value === "false") return [];
  const named = value.split(/[\s,]+/).filter(Boolean);
  if (!named.length || named.includes("true")) return [...DEFAULT_PREFERENCES];
  return PREFERENCES.filter(name => named.includes(name));
}

let cycle: Promise<unknown> | undefined;

export class Footer extends LitElement {
  static properties = {
    brand: { type: String },
    href: { type: String },
    tagline: { type: String },
    columns: { type: Array },
    label: { type: String },
    owner: { type: String },
    year: { type: Number },
    policies: { type: Array },
    preferences: { type: String },
    literal: { type: Boolean, reflect: true },
  };

  static styles = [metrics, sheet(headingsRules), sheet(footerRules), sheet(buttonsRules), sheet(styles)];
  protected readonly cuts = new CutFades(this, { selector: ".ds-footer__links > li > *, .ds-footer__heading > a" });
  private readonly slots = new SlotContent(this);

  declare brand: string | undefined;
  declare href: string;
  declare tagline: string | undefined;
  declare columns: FooterColumn[];
  declare label: string | undefined;
  declare owner: string | undefined;
  declare year: number | undefined;
  declare policies: FooterLink[];
  declare preferences: string | null | undefined;
  declare literal: boolean;

  constructor() {
    super();
    followWords(this);
    this.href = "/";
    this.columns = [];
    this.policies = [];
    this.literal = false;
  }

  protected willUpdate() {
    if (footerPreferences(this.preferences).length) cycle ??= import("../2-core/ds-cycle");
  }

  private words(value: string | undefined): string {
    if (!value) return "";
    return this.literal ? value : getText(value) || value;
  }

  private iconLink(link: FooterLink) {
    return html`<li><a href=${link.href} aria-label=${this.words(link.label)} aria-current=${link.current ? "page" : nothing}
      target=${link.external ? "_blank" : nothing} rel=${link.external ? "noopener noreferrer" : nothing}><span class="ds-icon" aria-hidden="true" style=${`--ds-icon: url("${link.icon}")`}></span></a></li>`;
  }

  private anchor(link: FooterLink, className?: string) {
    return html`<a class=${className ?? nothing} href=${link.href!} aria-current=${link.current ? "page" : nothing}
      target=${link.external ? "_blank" : nothing} rel=${link.external ? "noopener noreferrer" : nothing}>${this.words(link.label)}</a>`;
  }

  private link(link: FooterLink) {
    return html`<li>${link.href ? this.anchor(link) : html`<span>${this.words(link.label)}</span>`}</li>`;
  }

  private column(column: FooterColumn) {
    const stack = column.icons === "stack";
    const icons = column.links.filter(link => link.icon && link.href);
    const lines = column.links.filter(link => !(link.icon && link.href));
    const width = footerColumnWidth(column.width);
    const heading = column.heading ? this.words(column.heading) : "";
    if (stack) {
      return html`<div class="ds-footer__column ds-footer__column--stack" part="column">
        <ul class="ds-footer__icons" part="icons" aria-label=${heading || nothing}>${icons.map(link => this.iconLink(link))}</ul>
        ${lines.length ? html`<ul class="ds-footer__links">${lines.map(link => this.link(link))}</ul>` : nothing}
      </div>`;
    }
    return html`<div class="ds-footer__column" part="column" style=${width === 8 ? nothing : `--ds-footer-column-width: ${width}`}>
      ${heading
        ? html`<h2 class="ds-footer__heading" part="heading">${column.href ? html`<a href=${column.href}>${heading}</a>` : heading}</h2>`
        : nothing}
      ${icons.length ? html`<ul class="ds-footer__icons" part="icons">${icons.map(link => this.iconLink(link))}</ul>` : nothing}
      <ul class="ds-footer__links">${lines.map(link => this.link(link))}</ul>
    </div>`;
  }

  render() {
    const columns = (Array.isArray(this.columns) ? this.columns : []).filter(column => column && Array.isArray(column.links));
    const preferences = footerPreferences(this.preferences);
    const hasPreferences = preferences.length > 0 || this.slots.has("preferences");
    const owner = this.owner ? this.words(this.owner) : this.words(this.brand);
    const year = Number.isFinite(this.year) ? this.year : new Date().getFullYear();
    const brandSlotted = this.slots.has("brand");
    const hasBrand = brandSlotted || Boolean(this.brand) || Boolean(this.tagline);
    const policies = (Array.isArray(this.policies) ? this.policies : []).filter(link => link && link.href);
    const list = columns.map(column => this.column(column));
    return html`<footer class="ds-footer" part="footer">
      <div class="ds-footer__brand" part="brand" ?hidden=${!hasBrand}>
        <slot name="brand" @slotchange=${this.slots.changed}>${this.brand ? html`<a class="ds-footer__mark" href=${this.href || "/"}>${this.words(this.brand)}</a>` : nothing}</slot>
        ${this.tagline ? html`<p class="ds-footer__tagline" part="tagline">${this.words(this.tagline)}</p>` : nothing}
      </div>
      ${columns.length
        ? this.label
          ? html`<nav class="ds-footer__columns" part="columns" aria-label=${this.words(this.label)}>${list}</nav>`
          : html`<div class="ds-footer__columns" part="columns">${list}</div>`
        : nothing}
      <div class="ds-footer__base" part="base">
        <p class="ds-footer__legal" part="legal"><slot name="legal">${owner ? `© ${year} ${owner}` : `© ${year}`}</slot></p>
        ${policies.length
          ? html`<ul class="ds-footer__policies" part="policies">${policies.map(link => html`<li>${this.anchor(link, "ds-button ds-button--secondary")}</li>`)}</ul>`
          : nothing}
        <div class="ds-footer__preferences" part="preferences" ?hidden=${!hasPreferences}>
          ${preferences.map(type => html`<ds-cycle type=${type} label=${type === "shape" ? "Shape" : nothing}></ds-cycle>`)}
          <slot name="preferences" @slotchange=${this.slots.changed}></slot>
        </div>
      </div>
    </footer>`;
  }
}

define("ds-footer", Footer);

declare global {
  interface HTMLElementTagNameMap {
    "ds-footer": Footer;
  }
}
