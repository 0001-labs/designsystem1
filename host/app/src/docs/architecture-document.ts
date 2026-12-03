import { html } from 'lit';
import { AppElement, defineElement } from '../lib/element';
import { createEditor } from '../../../../website/src/vendor/aa/aa.js';
import { defineAaDiagram, diagramAtom } from '../../../../website/src/vendor/aa/diagram.js';
import './architecture-report';

defineAaDiagram();

export class ArchitectureDocument extends AppElement {
  static properties = { error: { state: true }, loaded: { state: true } };
  declare error: string;
  declare loaded: boolean;
  #request?: AbortController;
  #editor?: { destroy?: () => void };
  constructor() { super(); this.error = ''; this.loaded = false; }
  override connectedCallback() { super.connectedCallback(); void this.load(); window.addEventListener('ds1:access-invalidated', this.clear); }
  override disconnectedCallback() { this.#request?.abort(); this.#editor?.destroy?.(); window.removeEventListener('ds1:access-invalidated', this.clear); super.disconnectedCallback(); }
  clear = () => { this.#request?.abort(); this.#editor?.destroy?.(); this.#editor = undefined; this.loaded = false; this.error = 'Reload to sign in again and view the architecture.'; };
  async load() {
    this.#request?.abort();
    const request = this.#request = new AbortController();
    this.error = ''; this.loaded = false;
    try {
      const response = await fetch('/api/reports/architecture', { credentials: 'same-origin', cache: 'no-store', signal: request.signal });
      if (!response.ok) throw new Error((await response.json().catch(() => null))?.error || 'The architecture could not be loaded.');
      const text = await response.text();
      if (request.signal.aborted) return;
      this.loaded = true;
      await this.updateComplete;
      const host = this.querySelector<HTMLElement>('[data-architecture]');
      if (!host) return;
      this.#editor?.destroy?.();
      this.#editor = createEditor(host, { value: text, readOnly: true, toolbar: false, menus: false, atoms: [diagramAtom] });
    } catch (error) { if (!request.signal.aborted) this.error = error instanceof Error ? error.message : 'The architecture could not be loaded.'; }
  }
  override render() {
    return html`<ds1-architecture-report></ds1-architecture-report><div class="architecture-document not-content" data-ds-not-prose>
      ${this.error ? html`<p role="alert">${this.error}</p><ds-button @click=${() => void this.load()}>Try again</ds-button>`
        : this.loaded ? html`<div data-architecture></div>`
        : html`<p role="status">Reading the architecture…</p>`}
    </div>`;
  }
}
defineElement('ds1-architecture-document', ArchitectureDocument);
