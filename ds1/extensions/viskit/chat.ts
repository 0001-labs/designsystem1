import { css, html, nothing, type TemplateResult } from 'lit';
import { glyph, ico } from './workspace-glyphs';

export const chatStyles = css`
  .ws-claude-chat { --ch-serif:"Inter Arrows", Georgia,'Times New Roman',Times,serif; --ch-ease:cubic-bezier(.165,.84,.44,1); font:435 14px/21px "Inter Arrows", system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; }
  .ws-claude-chat svg { width:20px; height:20px; flex:none; stroke-width:1.2; }
  .ws-claude-chat .ico { display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:8px; color:var(--ws-ink); }
  .ws-claude-chat :where(p) { margin:0; }
  .ws-claude-chat ds-icon { flex:none; }
  .ws-fill { flex:1; }
  .ws-text { min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }

  .ws-claude-chat .ws-side { border-right:1px solid var(--ws-edge); }
  .ch-head { flex:none; display:flex; align-items:center; gap:2px; height:44px; padding-right:9px; }
  .ch-head .lights { width:auto; padding:0 10px 0 14px; }
  .ch-mode { display:flex; margin-left:auto; padding:1px; border-radius:7px; background:var(--ws-field); }
  .ws-claude-chat .ch-mode .ico { width:34px; height:26px; border-radius:5px; }
  .ch-mode .ico.on { background:var(--ws-pop); box-shadow:0 0 0 .5px var(--ws-edge), 0 1px 2px #0000000f; }
  .ch-side nav { padding-top:5px; }
  .ch-row { display:flex; align-items:center; gap:4px; height:32px; margin:0 9px 2px 8px; padding:0 2px; border-radius:8px; }
  .ws-claude-chat .ch-row .ico { width:30px; }
  .ch-row.on { background:var(--ws-selected); }
  .ch-row.plain { padding-left:10px; }
  .ch-group { display:flex; align-items:center; gap:5px; height:28px; margin:20px 14px 4px; padding:0 4px; font-size:12px; line-height:20px; font-weight:520; color:var(--ws-muted); }
  .ws-claude-chat :is(.ch-group, .ch-small, .ch-tool, .ch-chip) svg { width:12px; height:12px; }
  .ch-foot { flex:none; display:flex; align-items:center; gap:4px; height:44px; margin-top:auto; padding:0 9px 0 10px; }
  .ch-avatar { display:grid; place-items:center; flex:none; width:20px; height:20px; margin:0 5px; border-radius:50%; background:var(--ws-accent); color:#fff; font-size:11px; line-height:1; font-weight:520; }
  .ch-plan { font-size:12px; color:var(--ws-muted); }
  .ch-small { display:grid; place-items:center; flex:none; width:12px; color:var(--ws-muted); }

  .ch-bar { flex:none; display:flex; align-items:center; gap:4px; height:44px; padding:0 8px 0 16px; }
  .ch-bar .lights { display:none; width:auto; padding:0 12px 0 0; }
  .ch-bar strong { font-weight:inherit; }
  .ch-scroll { flex:1 1 0; min-height:0; overflow:hidden; display:flex; flex-direction:column; justify-content:flex-end; }
  .ch-col { box-sizing:border-box; flex:none; width:100%; max-width:896px; margin:0 auto; padding:0 64px; }
  .ch-thread { display:flex; flex-direction:column; gap:16px; padding-bottom:24px; }
  .ch-greet { display:flex; align-items:center; justify-content:center; gap:10px; padding-bottom:24px; font:360 28.64px/34.4px var(--ch-serif); text-align:center; text-wrap:balance; }
  .ch-greet ds-icon { width:29px; height:29px; }
  .ch-bubble { align-self:flex-end; max-width:85%; padding:12px 16px; border-radius:12px; background:var(--ws-field); font-size:15px; line-height:21px; font-weight:400; overflow-wrap:anywhere; animation:ch-in .28s var(--ch-ease) both; }
  .ch-tool { display:flex; align-items:center; gap:6px; min-height:28px; font-size:13px; line-height:17px; font-weight:400; color:var(--ws-muted); animation:ch-in .28s var(--ch-ease) both; }
  .ch-tool ::slotted(*) { display:block; flex:none; width:16px; height:16px; }
  .ch-frame { margin-top:-8px; animation:ch-in .45s var(--ch-ease) both; overflow:hidden; border:1px solid var(--ws-line); border-radius:12px; }
  .ws-claude-chat .ws-stage { flex:none; background:var(--ws-paper,var(--ws-main)); }
  .ws-claude-chat .ws-stage ::slotted(*) { height:auto; }
  .ch-reply { font:400 15px/26.4px var(--ch-serif); white-space:pre-wrap; overflow-wrap:anywhere; animation:ch-in .28s var(--ch-ease) both; }
  .ch-mark { display:flex; align-items:center; height:28px; }
  .ch-mark ds-icon { width:24px; height:24px; }
  .ch-mark.busy ds-icon { animation:ch-pulse 1.3s ease-in-out infinite; }

  .ch-dock { padding-bottom:10px; }
  .ch-box { box-sizing:border-box; display:grid; grid-template:'entry entry' 1fr 'plus tools' 28px / 28px minmax(0,1fr); gap:8px 4px; min-height:103px; padding:8px; border-radius:14px; background:var(--ws-pop); box-shadow:0 4px 20px #00000013, 0 0 0 1px var(--ws-ring); }
  .ch-box.line { grid-template:'plus entry tools' minmax(28px,auto) / 28px minmax(0,1fr) auto; align-items:center; min-height:44px; }
  .ch-box > .ico { grid-area:plus; }
  .ch-entry { grid-area:entry; min-height:47.5px; padding:3.5px 8px 0; font-size:15px; line-height:21px; font-weight:400; white-space:pre-wrap; overflow-wrap:anywhere; }
  .ch-box.line .ch-entry { min-height:0; padding:0 4px; }
  .ch-entry.empty { color:var(--ws-faint); }
  .ch-entry.caret::after { content:''; display:inline-block; width:1px; height:18px; margin-left:1px; vertical-align:-3px; background:var(--ws-ink); animation:ch-blink 1s steps(1) infinite; }
  .ch-tools { grid-area:tools; display:flex; align-items:center; justify-content:flex-end; gap:4px; height:28px; }
  .ch-send, .ch-stop { display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:8px; animation:ch-pop .18s var(--ch-ease) both; }
  .ch-send { background:var(--ws-accent); color:#fff; }
  .ch-stop { background:var(--ws-ink); }
  .ch-stop i { width:10px; height:10px; border-radius:2px; background:var(--ws-main); }
  .ch-meta { display:flex; align-items:center; gap:4px; height:28px; margin-top:8px; padding:0 6px; }
  .ch-chip { display:flex; align-items:center; gap:6px; height:28px; padding:0 10px; border-radius:8px; white-space:nowrap; }
  .ch-chip span { color:var(--ws-muted); }
  .ws-main[data-empty]::after { content:''; flex:1 1 0px; }
  .ws-main:not([data-empty]) .ch-dock { animation:ch-dock-in .45s var(--ch-ease) both; }

  @keyframes ch-in { from { opacity:0; transform:translateY(6px); } }
  @keyframes ch-dock-in { from { transform:translateY(-6px); opacity:0; } }
  @keyframes ch-pop { from { opacity:0; transform:scale(.8); } }
  @keyframes ch-pulse { 50% { opacity:.55; transform:scale(.82); } }
  @keyframes ch-blink { 50% { opacity:0; } }

  @container (max-width:900px) { .ch-bar .lights { display:flex; } .ch-col { padding:0 32px; } }
  @container (max-width:520px) { .ch-col { padding:0 16px; } .ch-greet { font-size:24px; line-height:30px; } .ch-meta .ch-project { display:none; } }
  @media (prefers-reduced-motion:reduce) { .ws-claude-chat * { animation:none !important; transition:none !important; } }
`;

export interface ChatOptions {
  label: string; username: string; greeting: string; prompt: string; draft: string; tool: string; reply: string; model: string; project: string;
  items: string[]; busy: boolean; app: boolean;
  lights: () => TemplateResult;
}

const row = (name: string, text: string, on = false) => html`<div class=${on ? 'ch-row on' : 'ch-row'}>${ico(name)}<span class="ws-text">${text}</span></div>`;
const mark = html`<ds-icon type="app-claude" aria-hidden="true"></ds-icon>`;

export function chat(o: ChatOptions) {
  const [name, plan] = o.username.split(' · ');
  const initial = (name.trim()[0] ?? 'A').toUpperCase();
  const [model, effort] = o.model.split(/ (?=Low$|Medium$|High$|Max$)/);
  const empty = !o.prompt && !o.tool && !o.reply && !o.app;
  return html`<div class="ws ws-claude-chat">
    <aside class="ws-side ch-side">
      <div class="ch-head">${o.lights()}${ico('sidebar')}${ico('back')}${ico('forward')}<span class="ch-mode">${ico('chat', true)}${ico('code')}</span></div>
      <nav>${row('plus', 'New', empty)}${row('search', 'Search')}${row('case', 'Projects')}${row('stack', 'Artifacts')}${row('clock', 'Scheduled')}${row('brush', 'Design')}${row('plug', 'Plugins')}</nav>
      <p class="ch-group">Recents${glyph('chevron')}</p>
      ${empty ? nothing : html`<div class="ch-row plain on"><span class="ws-text">${o.label}</span></div>`}${o.items.map(item => html`<div class="ch-row plain"><span class="ws-text">${item}</span></div>`)}
      <div class="ch-foot"><span class="ch-avatar">${initial}</span><span class="ws-text">${name}${plan ? html`<span class="ch-plan"> · ${plan}</span>` : nothing}</span><span class="ch-small">${glyph('chevron')}</span><span class="ws-fill"></span>${ico('laptop')}</div>
    </aside>
    <div class="ws-main" ?data-empty=${empty}>
      <div class="ch-bar">${o.lights()}${empty ? nothing : html`<strong class="ws-text">${o.label}</strong><span class="ch-small">${glyph('chevron')}</span>`}<span class="ws-fill"></span>${ico('more')}</div>
      <div class="ch-scroll">
        ${empty ? html`<p class="ch-col ch-greet">${mark}<span>${o.greeting}</span></p>` : html`<div class="ch-col ch-thread">
          ${o.prompt ? html`<p class="ch-bubble">${o.prompt}</p>` : nothing}
          ${o.tool ? html`<p class="ch-tool"><slot name="tool-icon"></slot><span class="ws-text">${o.tool}</span>${glyph('forward')}</p>` : nothing}
          ${o.app ? html`<div class="ch-frame"><div class="ws-stage" part="stage"><slot></slot></div></div>` : nothing}
          ${o.reply ? html`<p class="ch-reply">${o.reply}</p>` : nothing}
          ${o.busy || o.reply ? html`<p class=${`ch-mark${o.busy ? ' busy' : ''}`}>${mark}</p>` : nothing}
        </div>`}
      </div>
      <div class="ch-col ch-dock">
        <div class=${`ch-box${empty ? '' : ' line'}`}>
          <p class=${`ch-entry${o.draft ? ' caret' : ' empty'}`}>${o.draft || (empty ? 'Type / for skills' : 'Reply to Claude')}</p>
          ${ico('plus')}
          <div class="ch-tools">${ico('mic')}${o.busy ? html`<span class="ch-stop" aria-label="Stop"><i></i></span>` : o.draft ? html`<span class="ch-send" aria-label="Send">${glyph('up')}</span>` : ico('wave')}</div>
        </div>
        <div class="ch-meta">${o.project ? html`<span class="ch-chip ch-project">${o.project}${glyph('chevron')}</span>` : nothing}<span class="ws-fill"></span>${model ? html`<span class="ch-chip">${model}${effort ? html`<span>${effort}</span>` : nothing}</span>` : nothing}</div>
      </div>
    </div>
  </div>`;
}
