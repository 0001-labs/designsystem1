import { css, html, nothing, type TemplateResult } from 'lit';
import type { WorkspaceKind } from './workspace-frame';
import { symbols } from './workspace-glyphs';

export const workspaceStyles = css`
  .ws svg { width:16px; height:16px; flex:none; }
  .ws-figma svg { width:14px; height:14px; }
  .ico { display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:6px; color:var(--ws-muted); }
  .ico.on { background:var(--ws-selected); color:var(--ws-ink); }
  .ws-fill { flex:1; }
  .ws-text { min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .ws-muted { color:var(--ws-muted); }
  .ws-bar { flex:none; display:flex; align-items:center; gap:2px; height:36px; padding:0 8px; }
  .ws-bar .lights { width:auto; padding:0 12px 0 4px; }
  .ws-main .ws-bar > .lights, .ws-pane .ws-bar > .lights { display:none; }
  .ws-row { display:flex; align-items:center; gap:8px; height:28px; margin:0 8px; padding:0 8px; border-radius:6px; }
  .ws-row .ico { width:16px; height:16px; color:inherit; }
  .ws-row.on { background:var(--ws-selected); }
  .ws-group { margin:16px 16px 4px; font-size:12px; color:var(--ws-muted); }
  .ws-foot { margin-top:auto; display:flex; align-items:center; gap:8px; height:48px; padding:0 16px; border-top:1px solid var(--ws-line); }
  .ws-claude .ws-side { font-size:14px; line-height:20px; }
  .ws-claude .ws-side .ws-bar { height:44px; }
  .ws-claude .ws-side .ws-actions { padding-top:4px; }
  .ws-claude .ws-row { height:28px; margin:0 6px; padding:0 10px; gap:10px; }
  .ws-claude .ws-row .ico { width:18px; height:18px; color:var(--ws-ink); }
  .ws-claude .ws-row .ico svg { width:18px; height:18px; }
  .ws-claude .ws-row .ws-text { flex:1; }
  .ws-claude .ws-row .ico.more { width:18px; color:var(--ws-muted); }
  .ws-claude .ws-group { display:flex; align-items:center; gap:4px; margin:20px 16px 6px; font-size:13px; }
  .ws-claude .ws-group svg { width:12px; height:12px; }
  .ws-mode { display:flex; gap:2px; padding:2px; margin-left:auto; border-radius:8px; background:var(--ws-field); }
  .ws-mode .ico { width:26px; height:24px; }
  .ws-claude .ws-foot { height:52px; border-top:0; }
  .ws-claude .ws-foot .ico { width:20px; height:20px; }
  .ws-plan { color:var(--ws-muted); }
  .ws-claude .ws-title { height:44px; border-bottom:0; gap:4px; }
  .ws-claude .ws-title strong { font-size:14px; }
  .ws-claude .ws-thread { padding:16px 28px; font-size:15px; line-height:24px; }
  .ws-claude .ws-input { min-height:44px; padding:0 6px; gap:6px; border-radius:14px; background:var(--ws-field); box-shadow:none; }
  .ws-claude .ws-input .ico { color:var(--ws-ink); }
  .ws-stop { display:grid; place-items:center; width:28px; height:28px; }
  .ws-claude .ws-stop svg { width:20px; height:20px; }
  .ws-claude .ws-meta { gap:20px; height:36px; font-size:13px; }
  .ws-claude .ws-meta b { font-weight:400; color:var(--ws-ink); }
  .ws-spin { width:14px; height:14px; border-radius:50%; border:2px solid var(--ws-line); border-top-color:#3b82f6; }
  .ws-claude .ws-pane-head { background:var(--ws-side); border-bottom:1px solid var(--ws-line); }
  .ws-claude .ws-pane-head .ws-bar { height:36px; gap:2px; }
  .ws-claude .ws-pane-head .ico { width:24px; }
  .ws-claude .ws-tab { gap:8px; height:30px; flex:0 1 auto; min-width:0; max-width:48%; padding:0 4px 0 10px; border-radius:8px; background:var(--ws-selected); }
  .ws-claude .ws-tab .ico { width:18px; height:18px; }
  .ws-favicon { flex:none; width:14px; height:14px; border-radius:3px; background:var(--ws-accent); }
  .ws-claude .ws-url { display:block; height:30px; line-height:30px; border-radius:15px; background:var(--ws-main); }
  .ws-avatar { display:grid; place-items:center; flex:none; width:22px; height:22px; border-radius:50%; background:var(--ds-sharp-blue, #594dff); color:#fff; font-size:11px; font-weight:600; }
  .ws-title { border-bottom:1px solid var(--ws-line); padding-left:16px; }
  .ws-title strong { font-weight:500; }
  .ws-thread { flex:1; min-height:0; overflow:hidden; display:flex; flex-direction:column; justify-content:flex-end; gap:16px; padding:20px 24px; font-size:14px; line-height:22px; }
  .ws-thread p { margin:0; }
  .ws-bubble { align-self:flex-end; max-width:85%; padding:8px 14px; border-radius:14px; background:var(--ws-field); }
  .ws-composer { flex:none; padding:0 16px 8px; }
  .ws-input { display:flex; align-items:center; gap:4px; min-height:40px; padding:0 4px 0 6px; border:1px solid var(--ws-line); border-radius:12px; background:var(--ws-main); box-shadow:0 1px 4px #0000000d; }
  .ws-input .ws-text { flex:1; color:var(--ws-muted); }
  .ws-meta { display:flex; justify-content:flex-end; gap:16px; height:28px; align-items:center; font-size:12px; color:var(--ws-muted); }
  .ws-tab { display:flex; align-items:center; height:28px; padding:0 10px; border-radius:6px; }
  .ws-url { flex:1; min-width:0; display:flex; align-items:center; height:28px; padding:0 12px; margin-left:4px; border-radius:8px; background:var(--ws-field); }
  .ws-url:empty::before { content:attr(data-placeholder); color:var(--ws-muted); }
  .ws-chip { display:flex; align-items:center; gap:4px; height:28px; padding:0 6px 0 10px; border:1px solid var(--ws-line); border-radius:8px; }
  .ws-chip .ico { width:16px; height:16px; }

  .ws-codex .ws-bubble { border-radius:18px; }
  .ws-codex .ws-input { flex-wrap:wrap; min-height:88px; align-content:space-between; padding:12px 8px 8px 16px; border-radius:20px; }
  .ws-codex .ws-input > .ws-text { flex-basis:100%; }
  .ws-send { display:grid; place-items:center; width:28px; height:28px; border-radius:50%; background:var(--ws-accent); color:var(--ws-main); }
  .ws-codex .ws-meta { justify-content:flex-start; padding-left:8px; }
  .ws-codex .ws-meta span { display:flex; align-items:center; gap:4px; }
  .ws-codex .ws-meta .ico { width:14px; height:14px; }
  .ws-codex .ws-pane-head { display:flex; align-items:center; border-bottom:1px solid var(--ws-line); }

  .ws-figma .ws-top { gap:4px; padding-right:8px; }
  .ws-figma .ws-top .lights { padding-right:8px; }
  .ws-figma .ws-tab { height:28px; gap:8px; background:var(--ws-main); font-weight:500; }
  .ws-figma .ico { width:24px; height:24px; border-radius:5px; }
  .ws-head { flex:none; display:flex; align-items:center; gap:8px; height:48px; padding:0 8px 0 12px; border-bottom:1px solid var(--ws-line); }
  .ws-head strong { display:block; font-weight:600; }
  .ws-tabs { flex:none; display:flex; align-items:center; gap:12px; height:40px; padding:0 16px; border-bottom:1px solid var(--ws-line); color:var(--ws-muted); }
  .ws-tabs b { font-weight:600; color:var(--ws-ink); }
  .ws-section { flex:none; padding:8px 0; border-bottom:1px solid var(--ws-line); }
  .ws-section > header { display:flex; align-items:center; height:32px; padding:0 8px 0 16px; font-weight:600; }
  .ws-section > header > span:first-child { flex:1; }
  .ws-figma .ws-row { height:28px; margin:0 8px; gap:6px; }
  .ws-figma .ws-row.child { padding-left:28px; }
  .ws-fields { display:grid; grid-template-columns:1fr 1fr; gap:8px; padding:0 16px 8px; }
  .ws-field { display:flex; align-items:center; gap:6px; height:24px; padding:0 8px; border-radius:5px; background:var(--ws-field); font-variant-numeric:tabular-nums; }
  .ws-field i { font-style:normal; color:var(--ws-muted); }
  .ws-swatch { width:14px; height:14px; border-radius:3px; background:#fff; box-shadow:inset 0 0 0 1px #0002; }
  .ws-share { height:24px; padding:0 10px; border-radius:5px; background:var(--ws-accent); color:#fff; font-weight:500; line-height:24px; }
  .ws-frame-name { position:absolute; left:40px; top:20px; color:var(--ws-muted); }
  .ws-handle { position:absolute; width:7px; height:7px; border:1px solid #0d99ff; background:#fff; z-index:1; }
  .ws-size { position:absolute; left:50%; bottom:64px; translate:-50% 0; padding:0 4px; border-radius:2px; background:var(--ws-accent); color:#fff; white-space:nowrap; }
  .ws-size:empty { display:none; }
  .ws-tools { position:absolute; left:50%; bottom:12px; translate:-50% 0; display:flex; align-items:center; gap:2px; height:40px; padding:0 4px; border-radius:12px; background:var(--ws-side); box-shadow:0 2px 8px #0000001f, 0 0 0 1px #0000000d; }
  .ws-tools .ico { width:32px; height:32px; border-radius:8px; color:var(--ws-ink); }
  .ws-tools .ico.on { background:var(--ws-accent); color:#fff; }
  .ws-tools hr { width:1px; height:20px; margin:0 4px; border:0; background:var(--ws-line); }

  @container (max-width:900px) { .ws-claude .ws-main .ws-bar > .lights, .ws-codex .ws-main .ws-bar > .lights { display:flex; } .ws-title .extra { display:none; } }
  @container (max-width:520px) { .ws-claude .ws-pane .ws-bar > .lights, .ws-codex .ws-pane .ws-bar > .lights { display:flex; } }
`;

function controls(family?: 'claude' | 'chatgpt', base?: string) {
  const { ico, glyph } = symbols(family, base);
  const row = (name: string | null, text: string, on = false, child = false) => html`<div class=${['ws-row', on ? 'on' : '', child ? 'child' : ''].join(' ')}>${name ? ico(name) : nothing}<span class="ws-text">${text}</span></div>`;
  return { ico, glyph, row };
}

export interface WorkspaceOptions {
  assetBase?: string;
  kind: WorkspaceKind; label: string; address: string; username: string; prompt: string; reply: string; model: string; project: string; pageTitle: string;
  items: string[];
  stageSize: { width: number; height: number } | null;
  lights: () => TemplateResult;
}

const thread = (o: WorkspaceOptions) => html`<div class="ws-thread">${o.prompt ? html`<p class="ws-bubble">${o.prompt}</p>` : nothing}${o.reply ? html`<p>${o.reply}</p>` : nothing}</div>`;
const stage = html`<div class="ws-stage" part="stage"><slot></slot></div>`;

function claude(o: WorkspaceOptions) {
  const { glyph, ico, row } = controls('claude', o.assetBase);
  const [name, plan] = o.username.split(' · ');
  const initial = (name.trim()[0] ?? 'A').toUpperCase();
  const [model, effort] = o.model.split(/ (?=Low$|Medium$|High$|Max$)/);
  return html`<div class="ws ws-claude">
    <div class="ws-side">
      <div class="ws-bar">${o.lights()}${ico('sidebar')}${ico('back')}${ico('forward')}<span class="ws-mode">${ico('chatPair')}${ico('code', true)}</span></div>
      <div class="ws-actions">${row('plus', 'New')}${row('search', 'Search')}${row('stack', 'Artifacts')}${row('clock', 'Scheduled')}${row('plug', 'Plugins')}</div>
      <p class="ws-group">${o.project || 'Sessions'}${o.project ? glyph('chevron') : nothing}</p>
      <div class="ws-row on"><span class="ws-text">${o.label}</span><span class="ico more">${glyph('more')}</span></div>${o.items.map(item => row(null, item))}
      <div class="ws-foot"><span class="ws-avatar">${initial}</span><span class="ws-text">${name}${plan ? html`<span class="ws-plan"> · ${plan}</span>` : nothing}</span>${ico('chevron')}<span class="ws-fill"></span>${ico('gear')}</div>
    </div>
    <div class="ws-main">
      <div class="ws-bar ws-title">${o.lights()}<strong class="ws-text">${o.label}</strong>${ico('chevron')}<span class="ws-fill"></span>${ico('list', false, true)}${ico('terminal', false, true)}${ico('diff', false, true)}${ico('globe', true)}${ico('folder', false, true)}${ico('more')}</div>
      ${thread(o)}
      <div class="ws-composer"><div class="ws-input">${ico('plus')}<span class="ws-text">⏎ to send, ⌘⏎ to queue for later</span><span class="ws-stop" role="img" aria-label="Stop">${glyph('stop')}</span>${ico('mic')}</div><div class="ws-meta">${model ? html`<span><b>${model}</b>${effort ? html` ${effort}` : nothing}</span>` : nothing}<b>Auto</b><span class="ws-spin" aria-hidden="true"></span></div></div>
    </div>
    <section class="ws-pane">
      <div class="ws-pane-head">
        <div class="ws-bar">${o.lights()}<span class="ws-tab"><span class="ws-favicon"></span><span class="ws-text">${o.pageTitle || (o.address ? hostOf(o.address) : 'New tab')}</span>${ico('close')}</span>${ico('plus')}${ico('split', false, true)}${ico('more', false, true)}<span class="ws-fill"></span>${ico('pip', false, true)}${ico('expand', false, true)}${ico('close')}</div>
        <div class="ws-bar">${ico('back')}${ico('forward')}${ico('reload')}<span class="ws-url ws-text" data-placeholder="Type a URL">${o.address ? o.address.replace(/^https?:\/\//, '') : ''}</span>${ico('point')}</div>
      </div>
      ${stage}
    </section>
  </div>`;
}

function codex(o: WorkspaceOptions) {
  const { glyph, ico, row } = controls('chatgpt', o.assetBase);
  return html`<div class="ws ws-codex">
    <div class="ws-side">
      <div class="ws-bar">${o.lights()}<span class="ws-fill"></span>${ico('sidebar')}</div>
      <div class="ws-actions">${row('compose', 'New thread')}${row('bolt', 'Automations')}${row('book', 'Skills')}</div>
      <p class="ws-group">Threads</p>
      ${row(null, o.label, true)}${o.items.map(item => row(null, item))}
      <div class="ws-foot">${ico('gear')}<span class="ws-text">Settings</span></div>
    </div>
    <div class="ws-main">
      <div class="ws-bar ws-title">${o.lights()}<strong class="ws-text">${o.label}</strong><span class="ws-fill"></span><span class="ws-chip">Open${ico('chevron')}</span><span class="ws-chip">Commit${ico('chevron')}</span>${ico('diff')}</div>
      ${thread(o)}
      <div class="ws-composer">
        <div class="ws-input"><span class="ws-text">Ask for follow-up changes</span>${ico('plus')}${o.model ? html`<span class="ws-chip">${o.model}${ico('chevron')}</span>` : nothing}<span class="ws-fill"></span>${ico('mic')}<span class="ws-send">${glyph('up')}</span></div>
        <div class="ws-meta"><span>${ico('laptop')}Local</span><span>${ico('branch')}main</span></div>
      </div>
    </div>
    <section class="ws-pane">
      <div class="ws-pane-head ws-bar">${o.lights()}${ico('back')}${ico('forward')}${ico('reload')}<span class="ws-url ws-text" data-placeholder="Preview">${o.address}</span></div>
      ${stage}
    </section>
  </div>`;
}

function figma(o: WorkspaceOptions) {
  const { ico, row } = controls();
  const size = o.stageSize;
  const field = (name: string, value: string | number) => html`<span class="ws-field"><i>${name}</i>${value}</span>`;
  const section = (title: string, body: TemplateResult | typeof nothing = nothing) => html`<section class="ws-section"><header><span>${title}</span>${ico('plus')}</header>${body}</section>`;
  const handles = ['left:36.5px;top:36.5px', 'right:36.5px;top:36.5px', 'left:36.5px;bottom:84.5px', 'right:36.5px;bottom:84.5px'];
  return html`<div class="ws ws-figma">
    <div class="ws-top">${o.lights()}${ico('home')}<span class="ws-tab"><span class="ws-text">${o.label}</span>${ico('close')}</span>${ico('plus')}</div>
    <div class="ws-side">
      <div class="ws-head">${ico('menu')}<span class="ws-text ws-fill"><strong class="ws-text">${o.label}</strong><span class="ws-muted">Drafts</span></span>${ico('sidebar')}</div>
      <div class="ws-tabs"><b>File</b><span>Assets</span></div>
      ${section('Pages', row(null, 'Page 1', true))}
      <section class="ws-section"><header><span>Layers</span></header>${row('frame', 'Desktop', true)}${o.items.map(item => row('layer', item, false, true))}</section>
    </div>
    <div class="ws-main">
      <span class="ws-frame-name">Desktop</span>
      ${stage}
      ${handles.map(place => html`<span class="ws-handle" style=${place}></span>`)}
      <span class="ws-size">${size ? `${size.width} × ${size.height}` : ''}</span>
      <div class="ws-tools">${ico('cursor', true)}${ico('frame')}${ico('rect')}${ico('pen')}${ico('text')}${ico('comment')}<hr>${ico('code')}</div>
    </div>
    <div class="ws-pane">
      <div class="ws-head"><span class="ws-avatar">${(o.username.trim()[0] ?? 'A').toUpperCase()}</span><span class="ws-fill"></span>${ico('play')}<span class="ws-share">Share</span></div>
      <div class="ws-tabs"><b>Design</b><span>Prototype</span><span class="ws-fill"></span><span>100%</span></div>
      <section class="ws-section"><header><span>Frame</span>${ico('chevron')}</header><div class="ws-fields">${field('X', 0)}${field('Y', 0)}${field('W', size?.width ?? 1440)}${field('H', size?.height ?? 900)}</div></section>
      <section class="ws-section"><header><span>Appearance</span></header><div class="ws-fields">${field('', '100%')}${field('', 0)}</div></section>
      ${section('Fill', html`<div class="ws-fields"><span class="ws-field"><span class="ws-swatch"></span>FFFFFF</span>${field('', '100%')}</div>`)}
      ${section('Stroke')}${section('Effects')}${section('Export')}
    </div>
  </div>`;
}

const hostOf = (address: string) => address.replace(/^[a-z]+:\/\//, '').replace(/\/.*$/, '');

export function workspace(o: WorkspaceOptions) {
  return o.kind === 'figma' ? figma(o) : o.kind === 'codex' ? codex(o) : claude(o);
}
