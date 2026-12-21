import { html } from 'lit';
import type { ProductVersion } from '../../../../shared/dash';
import { AppElement, defineElement } from '../lib/element';
import { button } from '../lib/ui';
import { formatDateTime, formatNumber } from '@0001-labs/design-system-1/ds1/1-root/i18n';
import '@0001-labs/design-system-1/ds1/2-core/ds-stat';
import '@0001-labs/design-system-1/ds1/2-core/ds-tag';
import '@0001-labs/design-system-1/ds1/2-core/ds-text';

interface LivePage { origin: string; path: string; version: string; components: string[]; first: string; seen: string }
interface Live { releases: string[]; pages: LivePage[]; products: ProductVersion[] | null }
interface Site { origin: string; versions: string[]; behind: number | null; pages: number; seen: string }

export class DashLive extends AppElement {
  static properties = { live: { state: true }, error: { state: true } };
  declare live: Live | null;
  declare error: string;
  #request?: AbortController;
  constructor() { super(); this.live = null; this.error = ''; }
  override connectedCallback() { super.connectedCallback(); void this.load(); }
  override disconnectedCallback() { this.#request?.abort(); super.disconnectedCallback(); }
  async load() {
    this.#request?.abort(); const request = this.#request = new AbortController();
    this.error = '';
    try {
      const response = await fetch('/api/live', { cache: 'no-store', signal: request.signal });
      if (response.status === 401 || response.status === 403) throw new Error('Live use is private to the studio owner. Reload to sign in again.');
      if (!response.ok) throw new Error('Live use could not be read. Try again.');
      const live = await response.json() as Live;
      if (!request.signal.aborted) this.live = live;
    } catch (error) { if (!request.signal.aborted) this.error = (error as Error).message; }
  }
  behind(version: string): number | null {
    const releases = this.live!.releases, index = releases.indexOf(version);
    return index < 0 || !releases.length ? null : releases.length - 1 - index;
  }
  lag(behind: number | null) { return behind === null ? html`<ds-text literal tone="muted">Unknown</ds-text>` : behind ? html`<ds-text literal tone=${behind > 3 ? 'danger' : 'warning'}>${behind} behind</ds-text>` : html`<ds-text literal>Latest</ds-text>`; }
  override render() {
    return html`<div class="dash-feedback">
      ${this.error ? html`<ds-text literal tone="danger" wrap role="alert">${this.error}</ds-text>${button('Try again', () => void this.load())}` : !this.live ? html`<ds-text literal role="status">Reading live use…</ds-text>` : this.figures(this.live)}
    </div>`;
  }
  figures({ releases, pages, products }: Live) {
    const latest = releases.at(-1) ?? '';
    const names = new Set(products?.map(product => product.name));
    const behind = new Set(products?.filter(product => product.version !== latest).map(product => product.name));
    const sites: Site[] = [...new Set(pages.map(page => page.origin))].map(origin => {
      const own = pages.filter(page => page.origin === origin);
      const paths = new Set(own.map(page => page.path)).size;
      const versions = [...new Set(own.map(page => page.version))].sort((a, b) => releases.indexOf(a) - releases.indexOf(b));
      const lags = versions.map(version => this.behind(version));
      return { origin, versions, behind: lags.includes(null) ? null : Math.max(...(lags as number[])), pages: paths, seen: own.map(page => page.seen).sort().at(-1)! };
    }).sort((a, b) => (b.behind ?? -1) - (a.behind ?? -1) || a.origin.localeCompare(b.origin));
    const current = sites.filter(site => site.behind === 0).length;
    const ordered = [...pages].sort((a, b) => a.origin.localeCompare(b.origin) || a.path.localeCompare(b.path));
    return html`
      <div class="dash-stats">
        <ds-stat label="Latest release" figure=${latest || 'Unknown'}></ds-stat>
        <ds-stat label="Products" figure=${products ? formatNumber(names.size) : '—'} caption=${products && latest ? `${formatNumber(names.size - behind.size)} on the latest` : 'Versions unavailable'}></ds-stat>
        <ds-stat label="Sites reporting" figure=${formatNumber(sites.length)} caption=${`${formatNumber(current)} on the latest`}></ds-stat>
        <ds-stat label="Pages" figure=${formatNumber(new Set(pages.map(page => page.origin + page.path)).size)} caption=${`${formatNumber(new Set(pages.filter(page => this.behind(page.version) === 0).map(page => page.origin + page.path)).size)} on the latest`}></ds-stat>
        <ds-stat label="Components in use" figure=${formatNumber(new Set(pages.flatMap(page => page.components)).size)}></ds-stat>
      </div>
      <ds-text literal size="heading" role="heading" aria-level="2">Products</ds-text>
      ${products ? html`<ds-text literal tone="muted" wrap>Versions come from each product’s dependencies. Sites report their running version when someone visits.</ds-text>
      <div class="ds-table-scroll"><table class="ds-table"><thead><tr><th>Product</th><th>Version</th><th>Up to date</th><th>Reports</th></tr></thead><tbody>
      ${[...products].sort((a, b) => (this.behind(b.version) ?? 99) - (this.behind(a.version) ?? 99) || a.name.localeCompare(b.name)).map(product => html`<tr><td>${product.name}</td><td>${product.version}</td><td>${this.lag(this.behind(product.version))}</td><td>${this.behind(product.version) === null || !releases.includes('0.6.22') ? 'Unknown' : releases.indexOf(product.version) >= releases.indexOf('0.6.22') ? 'Yes' : html`<ds-text literal tone="muted">Too old</ds-text>`}</td></tr>`)}
      </tbody></table></div>` : html`<ds-text literal tone="muted" wrap>Product versions are unavailable.</ds-text>`}
      <ds-text literal size="heading" role="heading" aria-level="2">Sites</ds-text>
      ${pages.length ? '' : html`<ds-text literal tone="muted" wrap>No page has reported yet.</ds-text>`}
      <div class="ds-table-scroll"><table class="ds-table"><thead><tr><th>Site</th><th>Version</th><th>Up to date</th><th>Pages</th><th>Last seen</th></tr></thead><tbody>
      ${sites.map(site => html`<tr><td><a class="ds-link" href=${site.origin} target="_blank" rel="noopener">${new URL(site.origin).host}</a></td><td>${site.versions.join(', ')}</td><td>${this.lag(site.behind)}</td><td>${formatNumber(site.pages)}</td><td>${formatDateTime(site.seen)}</td></tr>`)}
      </tbody></table></div>
      <ds-text literal size="heading" role="heading" aria-level="2">Pages</ds-text>
      <div class="ds-table-scroll"><table class="ds-table"><thead><tr><th>Page</th><th>Version</th><th>Up to date</th><th>Components</th><th>Last seen</th></tr></thead><tbody>
      ${ordered.map(page => html`<tr><td><a class="ds-link" href=${page.origin + page.path.replaceAll(':id', '')} target="_blank" rel="noopener">${new URL(page.origin).host}${page.path}</a></td><td>${page.version}</td><td>${this.lag(this.behind(page.version))}</td><td><div class="dash-live-tags">${page.components.map(tag => html`<ds-tag>${tag.replace(/^ds-/, '')}</ds-tag>`)}</div></td><td>${formatDateTime(page.seen)}</td></tr>`)}
      </tbody></table></div>
      `;
  }
}
defineElement('ds1-dash-live', DashLive);
