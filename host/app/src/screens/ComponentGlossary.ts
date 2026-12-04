import { html } from "lit";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import "@0001-labs/design-system-1/ds1/1-root/controls.css";
import "@0001-labs/design-system-1/ds1/3-unit/ds-tabs";
import "@0001-labs/design-system-1/ds1/4-page/ds-app";
import codes from "../../../../shared/component-codes.json";
import { ALL_LAYERS } from "../../../../shared/component-directory";
import { AppElement, defineElement } from "../lib/element";
import { button } from "../lib/ui";
import "./component-adoption.css";

export class ComponentGlossary extends AppElement {
  static properties = { document: { type: Boolean }, ids: { attribute: false }, signOut: { attribute: false }, query: { state: true }, layer: { state: true } };
  declare document: boolean;
  declare ids: Record<string, string>;
  declare signOut: () => Promise<void>;
  declare query: string;
  declare layer: number;

  constructor() {
    super();
    this.document = false;
    this.ids = {};
    this.signOut = async () => {};
    this.query = "";
    this.layer = ALL_LAYERS[0]!.number;
  }

  override render() {
    const selected = ALL_LAYERS.find(entry => entry.number === this.layer)!;
    const layerCodes = codes.filter(code => selected.entries.some(entry => code.url === `https://designsystem1.com${entry.href}`)).map(entry => ({ ...entry, idv1: this.ids[entry.id] ?? "" }));
    const matches = layerCodes.filter(entry => `${entry.idv1} ${entry.label} ${entry.version}`.toLowerCase().includes(this.query.trim().toLowerCase())).sort((a, b) => a.idv1.localeCompare(b.idv1));
    const glossary = html`<section class=${this.document ? "adoption-glossary" : "adoption"}>
      <ds-tabs aria-label="Component layers">
        ${ALL_LAYERS.map(entry => html`<ds-button control="slotted" ?active=${this.layer === entry.number}><button type="button" id=${`glossary-layer-${entry.number}`} role="tab"
          aria-selected=${String(this.layer === entry.number)} aria-controls="glossary-layer-panel" tabindex=${this.layer === entry.number ? 0 : -1}
          @click=${() => { this.layer = entry.number; }}>${entry.name}</button></ds-button>`)}
      </ds-tabs>
      <section id="glossary-layer-panel" role="tabpanel" aria-labelledby=${`glossary-layer-${this.layer}`} tabindex="0">
        <div class="adoption-controls">
          <label>Find an IDv1 or component <input class="ds-input" type="search" .value=${live(this.query)} @input=${(event: Event) => { this.query = (event.target as HTMLInputElement).value; }} /></label>
        </div>
        <p role="status">${matches.length} of ${layerCodes.length} ${selected.name} components</p>
        <table class="ds-table"><thead><tr><th scope="col">IDv1</th><th scope="col">Component</th><th scope="col">Version</th></tr></thead>
          <tbody>${repeat(matches, entry => entry.id, entry => html`<tr><td style="font-family: var(--ds-typeface-mono, var(--typeface-mono))">${entry.idv1}</td><td><a href=${entry.url}>${entry.label}</a></td><td>${entry.version}</td></tr>`)}</tbody>
        </table>
      </section>
    </section>`;
    return this.document ? glossary : html`<ds-app name="Component glossary" home="#glossary" class="adoption-frame">
      <p slot="bar" class="adoption-eyebrow"><a href="#adoption">Component adoption</a> · Private</p>
      <div slot="actions">${button("Sign out", () => void this.signOut(), { secondary: false })}</div>
      <main>${glossary}</main>
    </ds-app>`;
  }
}
defineElement("ds1-component-glossary", ComponentGlossary);
