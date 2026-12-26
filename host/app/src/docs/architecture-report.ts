import { html, nothing, type TemplateResult } from 'lit';
import { AppElement, defineElement } from '../lib/element';
import { treemap, type Tile } from './treemap';
import '@0001-labs/design-system-1/ds1/2-core/ds-button';
import '@0001-labs/design-system-1/ds1/2-core/ds-tag';
import '@0001-labs/design-system-1/ds1/3-unit/ds-tabs';
import './architecture-report.css';

type Status = [tone: string, label: string];
type Cell = string | { text?: string; sub?: string; status?: Status; muted?: boolean; bar?: number };
interface Focus { label: string; keys: string[]; all?: boolean }
interface Leaf { g: string; n: string; l: number; r: number; u: string[]; p: string[]; k: 'ship' | 'repo' }
interface Box { name: string; sub: string; meta: string; weight: number; reach?: [string, number][]; focus: Focus }
interface Tier { name: string; sub: string; groups?: { name: string; products: string[] }[]; ways?: { name: string; code: string; note: string }[]; boxes?: Box[] }
interface Candidate { id: string; title: string; status: Status; body: string; figures: [string, string][]; focus?: Focus }
type Block =
  | { type: 'text'; text: string; tone?: 'muted' | 'note' }
  | { type: 'heading'; text: string }
  | { type: 'figures'; items: { value: string; label: string }[] }
  | { type: 'table'; kind: 'compare' | 'sizes' | 'package'; columns: { label: string; sub?: string }[]; rows: Cell[][]; sub?: number[] }
  | { type: 'list'; items: Cell[] }
  | { type: 'layers'; tiers: Tier[]; around: { title: string; note: string; rows: { label: string; value: number }[]; foot: string }; legend: { label: string; items: [string, string][] } }
  | { type: 'map'; hint: string; views: { id: string; label: string; leaves: Leaf[] }[]; scopes: [string, string] }
  | { type: 'bars'; max: number; rows: { name: string; value: number; part: number; caption: string }[] }
  | { type: 'matrix'; columns: { label: string; thin?: boolean }[]; note: string; rows: { name: string; marks: number[]; note?: string }[]; foot: { label: string; counts: number[]; note: string } }
  | { type: 'candidates'; items: Candidate[] }
  | { type: 'tree'; name: string; files: [string, number][] };
interface Section { id?: string; title: string; blocks: Block[] }
interface Report { schema: 1; title: string; blocks: Block[]; sections: Section[] }
interface Folder { name: string; path: string; folders: Folder[]; files: [string, number][]; lines: number; count: number }

const count = (value: number) => value.toLocaleString('en-GB');
const key = (leaf: Leaf) => `${leaf.g}/${leaf.n}`;
const total = (leaves: Leaf[]) => leaves.reduce((sum, leaf) => sum + leaf.l, 0);
const reach = (leaf: Leaf) => leaf.k === 'repo' ? 'rx' : leaf.r === 0 ? 'r0' : leaf.r === 1 ? 'r1' : leaf.r <= 4 ? 'r2' : 'r3';
const carried = (leaf: Leaf) => leaf.k === 'repo' ? 'not shipped to products' : leaf.r === 0 ? 'no product carries it' : `carried by ${leaf.r} product${leaf.r === 1 ? '' : 's'}`;
const inline = (text: string) => text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map(part => part.startsWith('`') ? html`<code>${part.slice(1, -1)}</code>` : part.startsWith('**') ? html`<b>${part.slice(2, -2)}</b>` : part);
const status = ([tone, label]: Status) => html`<ds-tag class="arch-status" data-tone=${tone}>${label}</ds-tag>`;
const choice = (active: boolean, label: string, choose: () => void) => html`<ds-button control="host" ?active=${active} aria-pressed=${String(active)} @click=${choose}>${label}</ds-button>`;

function folders(files: [string, number][]): Folder {
  const root: Folder = { name: '', path: '', folders: [], files: [], lines: 0, count: 0 };
  for (const [path, lines] of files) {
    const parts = path.split('/');
    let folder = root;
    for (const part of parts.slice(0, -1)) {
      let next = folder.folders.find(child => child.name === part);
      if (!next) { next = { name: part, path: `${folder.path}${part}/`, folders: [], files: [], lines: 0, count: 0 }; folder.folders.push(next); }
      folder = next;
    }
    folder.files.push([parts.at(-1)!, lines]);
  }
  const weigh = (folder: Folder) => {
    folder.folders.forEach(weigh);
    folder.lines = folder.files.reduce((sum, [, lines]) => sum + Math.max(lines, 0), 0) + folder.folders.reduce((sum, child) => sum + child.lines, 0);
    folder.count = folder.files.length + folder.folders.reduce((sum, child) => sum + child.count, 0);
    folder.folders.sort((a, b) => b.lines - a.lines);
    folder.files.sort((a, b) => b[1] - a[1]);
  };
  weigh(root);
  return root;
}

export class ArchitectureReport extends AppElement {
  static properties = { report: { state: true }, error: { state: true }, view: { state: true }, all: { state: true }, selected: { state: true }, hover: { state: true }, filter: { state: true }, open: { state: true }, size: { state: true } };
  declare report: Report | null;
  declare error: string;
  declare view: string;
  declare all: boolean;
  declare selected: Leaf | null;
  declare hover: Leaf | null;
  declare filter: { label: string; keys: ReadonlySet<string> } | null;
  declare open: ReadonlySet<string>;
  declare size: { width: number; height: number };
  #request?: AbortController;
  #candidates: Candidate[] = [];
  #tree?: Folder;
  #tiles?: { for: string; tiles: Tile<Leaf>[] };
  #watched?: Element;
  #resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry!.contentRect;
    if (Math.round(width) !== this.size.width || Math.round(height) !== this.size.height) this.size = { width: Math.round(width), height: Math.round(height) };
  });

  constructor() { super(); this.report = null; this.error = ''; this.view = 'now'; this.all = false; this.selected = null; this.hover = null; this.filter = null; this.open = new Set(); this.size = { width: 0, height: 0 }; }
  override connectedCallback() { super.connectedCallback(); void this.load(); window.addEventListener('ds1:access-invalidated', this.clear); }
  override disconnectedCallback() { this.#request?.abort(); this.#resize.disconnect(); this.#watched = undefined; window.removeEventListener('ds1:access-invalidated', this.clear); super.disconnectedCallback(); }
  override updated() {
    const map = this.querySelector('.arch-map') ?? undefined;
    if (map === this.#watched) return;
    this.#resize.disconnect();
    if (map) this.#resize.observe(map);
    this.#watched = map;
  }
  clear = () => { this.#request?.abort(); this.report = null; this.error = 'Reload to sign in again and view the architecture.'; };
  async load() {
    this.#request?.abort();
    const request = this.#request = new AbortController();
    this.report = null; this.error = '';
    try {
      const response = await fetch('/api/reports/architecture-report', { credentials: 'same-origin', cache: 'no-store', signal: request.signal });
      const report = await response.json();
      if (!response.ok) throw new Error(report.error || 'The architecture could not be loaded.');
      if (report.schema !== 1 || !Array.isArray(report.blocks) || !Array.isArray(report.sections)) throw new Error('The architecture format is not supported.');
      if (request.signal.aborted) return;
      const blocks = [...report.blocks, ...report.sections.flatMap((section: Section) => section.blocks)] as Block[];
      this.#candidates = blocks.flatMap(block => block.type === 'candidates' ? block.items.filter(item => item.focus) : []);
      const tree = blocks.find(block => block.type === 'tree');
      this.#tree = tree?.type === 'tree' ? folders(tree.files) : undefined;
      this.#tiles = undefined;
      this.report = report;
    } catch (error) { if (!request.signal.aborted) this.error = error instanceof Error ? error.message : 'The architecture could not be loaded.'; }
  }

  #show(focus: Focus, now = false) {
    if (now) this.#look('now');
    if (focus.all) this.all = true;
    this.filter = { label: focus.label, keys: new Set(focus.keys) };
    void this.updateComplete.then(() => this.querySelector('.arch-map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  #look(view: string) { if (view === this.view) return; this.view = view; this.selected = null; this.hover = null; }
  #leaves(block: Extract<Block, { type: 'map' }>) {
    const leaves = (block.views.find(view => view.id === this.view) ?? block.views[0]!).leaves;
    return this.all ? leaves : leaves.filter(leaf => leaf.k === 'ship');
  }

  #cell(cell: Cell) {
    if (typeof cell === 'string') return inline(cell);
    if (cell.bar !== undefined) return html`<span class="arch-meter" style=${`width:${cell.bar}%`}></span>`;
    return html`${cell.status ? status(cell.status) : nothing}${inline(cell.text ?? '')}`;
  }
  #table(block: Extract<Block, { type: 'table' }>) {
    const head = html`<thead><tr>${block.columns.map(column => html`<th scope="col">${column.label}${column.sub ? html`<span>${column.sub}</span>` : nothing}</th>`)}</tr></thead>`;
    const rows = block.rows.map((row, index) => html`<tr class=${block.sub?.includes(index) ? 'sub' : ''}>${row.map((cell, column) => column === 0 && block.kind === 'compare'
      ? html`<th scope="row">${this.#cell(cell)}</th>`
      : html`<td class=${typeof cell !== 'string' && cell.muted ? 'same' : typeof cell !== 'string' && cell.bar !== undefined ? 'arch-meter-cell' : ''}>${this.#cell(cell)}</td>`)}</tr>`);
    return html`<div class="arch-scroll"><table class=${`arch-table arch-${block.kind}`}>${head}<tbody>${rows}</tbody></table></div>`;
  }
  #layers(block: Extract<Block, { type: 'layers' }>) {
    const most = Math.max(...block.around.rows.map(row => row.value), 1);
    const box = (item: Box) => html`<button type="button" class="arch-box" style=${`--grow:${item.weight}`} @click=${() => this.#show(item.focus, true)}>
      <b>${item.name}</b><span class="arch-meta">${item.sub}</span><span class="arch-meta arch-num">${item.meta}</span>
      ${item.reach ? html`<span class="arch-reach" aria-hidden="true">${item.reach.map(([name, share]) => html`<i class=${name} style=${`width:${share}%`}></i>`)}</span>` : nothing}
    </button>`;
    return html`<div class="arch-stack">
      <div class="arch-tiers">${block.tiers.map(tier => html`<div class="arch-tier">
        <div class="arch-tier-name"><h3>${tier.name}</h3><small>${tier.sub}</small></div>
        ${tier.groups ? html`<div class="arch-groups">${tier.groups.map(group => html`<div class="arch-chips"><ds-tag class="arch-strong">${group.name}</ds-tag>${group.products.map(product => html`<ds-tag>${product}</ds-tag>`)}</div>`)}</div>`
          : tier.ways ? html`<div class="arch-ways">${tier.ways.map(way => html`<div class="arch-way"><b>${way.name}</b><code>${way.code}</code><span class="arch-meta">${way.note}</span></div>`)}</div>`
          : html`<div class="arch-boxes">${tier.boxes?.map(box)}</div>`}
      </div>`)}</div>
      <aside class="arch-around" aria-label=${block.around.title}>
        <h3>${block.around.title}</h3><p class="arch-small arch-muted">${block.around.note}</p>
        ${block.around.rows.map(row => html`<div class="arch-around-row"><span>${row.label}</span><b class="arch-num">${count(row.value)}</b><span class="arch-track"><i style=${`width:${(row.value / most) * 100}%`}></i></span></div>`)}
        <p class="arch-small arch-muted">${block.around.foot}</p>
      </aside>
    </div>
    <div class="arch-legend"><span class="arch-muted">${block.legend.label}</span>${block.legend.items.map(([name, label]) => html`<span><i class=${`arch-swatch ${name}`}></i>${label}</span>`)}</div>`;
  }
  #map(block: Extract<Block, { type: 'map' }>) {
    const leaves = this.#leaves(block);
    const stamp = `${this.view}|${this.all}|${this.size.width}|${this.size.height}`;
    if (this.#tiles?.for !== stamp) this.#tiles = { for: stamp, tiles: treemap(leaves, leaf => [...leaf.g.split(' · '), leaf.n], leaf => leaf.l, this.size.width, this.size.height) };
    const filter = this.filter;
    const hits = filter ? leaves.filter(leaf => filter.keys.has(key(leaf))) : [];
    const shown = this.hover ?? this.selected;
    return html`<div class="arch-mapbar">
      <ds-tabs role="group" aria-label="When" wrap>${block.views.map(view => choice(this.view === view.id, view.label, () => this.#look(view.id)))}</ds-tabs>
      <ds-tabs role="group" aria-label="What the map shows" wrap>${block.scopes.map((label, index) => choice(this.all === Boolean(index), label, () => { this.all = Boolean(index); }))}</ds-tabs>
    </div>
    <div class="arch-filter">${filter
      ? html`<span><b>${filter.label}</b> · ${hits.length} ${hits.length === 1 ? 'part' : 'parts'}, ${count(total(hits))} lines</span><ds-button control="host" @click=${() => { this.filter = null; }}>Clear</ds-button>`
      : html`<span class="arch-muted">${block.hint}</span>`}</div>
    <div class="arch-mapwrap">
      <div class=${`arch-map${filter ? ' filtering' : ''}`} role="group" aria-label="Treemap of source files">${this.#tiles.tiles.map(tile => {
        const place = `left:${tile.x}px;top:${tile.y}px;width:${tile.w}px;`;
        const leaf = tile.item;
        if (!leaf) return tile.w < 30 ? nothing : html`<div class=${`arch-group${tile.depth === 2 ? ' sub' : ''}`} style=${place}>${tile.depth === 1 ? `${tile.name}  ${count(tile.value)}` : tile.name}</div>`;
        return html`<button type="button" class=${`arch-cell ${reach(leaf)}${leaf === this.selected ? ' sel' : ''}${filter?.keys.has(key(leaf)) ? ' hit' : ''}`} style=${`${place}height:${tile.h}px`}
          aria-label=${`${leaf.n}, ${count(leaf.l)} lines, ${carried(leaf)}`}
          @mouseenter=${() => { this.hover = leaf; }} @focus=${() => { this.hover = leaf; }} @mouseleave=${() => { this.hover = null; }} @blur=${() => { this.hover = null; }} @click=${() => { this.selected = leaf; }}>
          ${tile.w > 34 && tile.h > 15 ? html`<span>${leaf.n.replace(/^[0-9]-[a-z]+\//, '')}</span>` : nothing}${tile.w > 34 && tile.h > 31 ? html`<span class="arch-muted arch-num">${count(leaf.l)}</span>` : nothing}
        </button>`;
      })}</div>
      <aside class="arch-detail" aria-live="polite">${shown ? this.#detail(shown) : html`<h3>Nothing selected</h3><p class="arch-small arch-muted">Point at or press a block in the map.</p>`}</aside>
    </div>`;
  }
  #detail(leaf: Leaf) {
    const links = this.#candidates.filter(item => item.focus!.keys.includes(key(leaf)));
    return html`<h3>${leaf.n}</h3><span class="arch-small arch-muted">${leaf.g}</span>
      <div class="arch-figure"><b>${count(leaf.l)}</b><span>lines</span></div>
      ${leaf.k === 'repo' ? html`<p class="arch-small">Not copied into products. It lives beside the library.</p>`
        : !leaf.u.length ? html`<p class="arch-small arch-none">No product carries it.</p>`
        : html`<span class="arch-small">Carried by ${leaf.u.length} product${leaf.u.length === 1 ? '' : 's'}</span><div class="arch-chips">${leaf.u.map(product => html`<ds-tag>${product}</ds-tag>`)}</div>`}
      ${leaf.p.length ? html`<div class="arch-path">${leaf.p.map(path => html`<div>ds1/${path}</div>`)}</div>` : nothing}
      ${links.map(item => html`<a class="ds-link arch-small" href=${`#${item.id}`} @click=${(event: Event) => { event.preventDefault(); this.querySelector(`#${item.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>→ ${item.title}</a>`)}`;
  }
  #bars(block: Extract<Block, { type: 'bars' }>) {
    return html`<div class="arch-bars">${block.rows.map(row => html`<div class="arch-bar">
      <span class="arch-bar-name">${row.name}</span>
      <span class="arch-bar-track" role="img" aria-label=${row.caption}><span class="arch-bar-fill" style=${`width:${(row.value / block.max) * 100}%`}></span>${row.part ? html`<span class="arch-bar-part" style=${`left:${((row.value - row.part) / block.max) * 100}%;width:${(row.part / block.max) * 100}%`}></span>` : nothing}</span>
      <span class="arch-bar-caption">${row.caption}</span>
    </div>`)}<div class="arch-axis"><span></span><div>${[0, block.max / 2, block.max].map(value => html`<span>${count(value)}</span>`)}</div><span></span></div></div>`;
  }
  #matrix(block: Extract<Block, { type: 'matrix' }>) {
    return html`<div class="arch-scroll"><table class="arch-matrix">
      <thead><tr><th></th>${block.columns.map(column => html`<th scope="col" class=${column.thin ? 'thin' : ''}><div>${column.label}</div></th>`)}<th scope="col" class="sep"><div>${block.note}</div></th></tr></thead>
      <tbody>${block.rows.map(row => html`<tr><th scope="row">${row.name}</th>${block.columns.map((column, index) => html`<td>${row.marks.includes(index) ? html`<i role="img" aria-label=${`takes ${column.label}`}></i>` : nothing}</td>`)}<td class="sep pin">${row.note ?? ''}</td></tr>`)}</tbody>
      <tfoot><tr><th scope="row">${block.foot.label}</th>${block.foot.counts.map((value, index) => html`<td class=${block.columns[index]?.thin ? 'thin' : ''}>${value}</td>`)}<td class="sep pin">${block.foot.note}</td></tr></tfoot>
    </table></div>`;
  }
  #candidatesList(block: Extract<Block, { type: 'candidates' }>) {
    return html`<ol class="arch-candidates">${block.items.map(item => html`<li id=${item.id}>
      <div class="arch-candidate"><div class="arch-candidate-head"><h3>${item.title}</h3>${status(item.status)}</div><p>${inline(item.body)}</p></div>
      <div class="arch-candidate-figures">${item.figures.map(([label, value]) => html`<div><span class="arch-muted">${label}</span><b class="arch-num">${value}</b></div>`)}
        ${item.focus ? html`<ds-button control="host" @click=${() => this.#show(item.focus!)}>Show in the map</ds-button>` : nothing}</div>
    </li>`)}</ol>`;
  }
  #folder(folder: Folder): TemplateResult {
    const most = Math.max(0, ...folder.folders.map(child => child.lines), ...folder.files.map(([, lines]) => lines));
    const share = (lines: number) => `width:${most > 0 && lines > 0 ? Math.max(2, (lines / most) * 100) : 0}%`;
    return html`${folder.folders.map(child => {
      const open = this.open.has(child.path);
      return html`<button type="button" class="arch-row arch-folder" aria-expanded=${String(open)} @click=${() => { const next = new Set(this.open); if (open) next.delete(child.path); else next.add(child.path); this.open = next; }}>
        <span class="arch-name">${child.name}/<ds-icon type="chevron-right" aria-hidden="true"></ds-icon></span><span class="arch-track"><i style=${share(child.lines)}></i></span><span class="arch-count">${count(child.lines)} · ${child.count} ${child.count === 1 ? 'file' : 'files'}</span>
      </button>${open ? html`<div class="arch-children">${this.#folder(child)}</div>` : nothing}`;
    })}${folder.files.map(([name, lines]) => html`<div class="arch-row"><span class="arch-name">${name}</span><span class="arch-track"><i style=${share(lines)}></i></span><span class="arch-count">${lines < 0 ? 'binary' : count(lines)}</span></div>`)}`;
  }
  #files(block: Extract<Block, { type: 'tree' }>) {
    const root = this.#tree!;
    const paths = (folder: Folder): string[] => folder.folders.flatMap(child => [child.path, ...paths(child)]);
    return html`<div class="arch-tree">
      <div class="arch-tree-head"><b>${block.name}</b><span class="arch-count">${count(root.lines)} lines · ${root.count} files</span>
        <ds-button control="host" @click=${() => { this.open = new Set(this.open.size ? [] : paths(root)); }}>${this.open.size ? 'Close all' : 'Open all'}</ds-button></div>
      ${this.#folder(root)}
    </div>`;
  }
  #block(block: Block): unknown {
    switch (block.type) {
      case 'text': return html`<p class=${block.tone === 'note' ? 'arch-note arch-small' : block.tone === 'muted' ? 'arch-muted' : ''}>${inline(block.text)}</p>`;
      case 'heading': return html`<h3>${block.text}</h3>`;
      case 'figures': return html`<div class="arch-figures">${block.items.map(item => html`<div class="arch-figure"><b>${item.value}</b><span>${item.label}</span></div>`)}</div>`;
      case 'table': return this.#table(block);
      case 'list': return html`<ul class="arch-list">${block.items.map(item => html`<li>${this.#cell(item)}</li>`)}</ul>`;
      case 'layers': return this.#layers(block);
      case 'map': return this.#map(block);
      case 'bars': return this.#bars(block);
      case 'matrix': return this.#matrix(block);
      case 'candidates': return this.#candidatesList(block);
      case 'tree': return this.#files(block);
    }
  }
  override render() {
    const report = this.report;
    return html`<div class="architecture-report not-content" data-ds-not-prose>
      ${this.error ? html`<p role="alert">${this.error}</p><ds-button @click=${() => void this.load()}>Try again</ds-button>`
        : !report ? html`<p role="status">Reading the architecture…</p>`
        : html`<header class="arch-lede">${report.blocks.map(block => this.#block(block))}</header>
          ${report.sections.map(section => html`<section id=${section.id ?? nothing} class=${section.blocks.some(block => block.type === 'map') ? 'arch-map-section' : ''}><h2>${section.title}</h2>${section.blocks.map(block => this.#block(block))}</section>`)}`}
    </div>`;
  }
}
defineElement('ds1-architecture-report', ArchitectureReport);
