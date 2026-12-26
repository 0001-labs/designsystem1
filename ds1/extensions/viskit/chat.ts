import { css, html, nothing, svg, type TemplateResult } from 'lit';
import { symbols } from './workspace-glyphs';

export const chatStyles = css`
  .ws-chat { --ch-serif:"Inter Arrows", Georgia,'Times New Roman',Times,serif; --ch-ease:cubic-bezier(.165,.84,.44,1); font:400 14px/21px "Inter Arrows", system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; }
  .ws-chat svg { width:20px; height:20px; flex:none; stroke-width:1.2; }
  .ws-chat .ico { display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:8px; color:var(--ws-ink); }
  .ws-chat :where(p) { margin:0; }
  .ws-chat ds-icon { flex:none; }
  .ws-fill { flex:1; }
  .ws-text { min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }

  .ws-chat .ws-side { border-right:1px solid var(--ws-edge); }
  .ch-head { flex:none; display:flex; align-items:center; gap:2px; height:44px; padding-right:9px; }
  .ch-head .lights { width:auto; padding:0 9px 0 17px; gap:9px; }
  .ch-mode { display:flex; margin-left:auto; padding:1px; border-radius:7px; background:var(--ws-field); }
  .ws-chat .ch-mode .ico { width:34px; height:26px; border-radius:5px; }
  .ch-mode .ico.on { background:var(--ws-pop); box-shadow:0 0 0 .5px var(--ws-edge), 0 1px 2px #0000000f; }
  .ch-side .ws-actions { padding-top:11px; }
  .ch-row { display:flex; align-items:center; gap:4px; height:32px; margin:0 10px 2px; padding:0 2px; border-radius:8px; }
  .ws-chat .ch-row .ico { width:30px; }
  .ch-row.on { background:var(--ws-selected); }
  .ch-row.plain { padding-left:10px; }
  .ch-group { display:flex; align-items:center; gap:5px; height:28px; margin:20px 14px 4px; padding:0 4px; font-size:12px; line-height:20px; font-weight:520; color:var(--ws-muted); }
  .ws-chat :is(.ch-group, .ch-small, .ch-tool, .ch-chip) svg { width:12px; height:12px; }
  .ch-foot { flex:none; display:flex; align-items:center; gap:4px; height:44px; margin-top:auto; padding:0 9px 0 10px; }
  .ch-avatar { display:grid; place-items:center; flex:none; width:20px; height:20px; margin:0 5px; border-radius:50%; background:var(--ds-sharp-blue, #594dff); color:#fff; font-size:11px; line-height:1; font-weight:520; }
  .ch-plan { font-size:12px; color:var(--ws-muted); }
  .ch-small { display:grid; place-items:center; flex:none; width:12px; color:var(--ws-muted); }

  .ch-bar { flex:none; display:flex; align-items:center; gap:4px; height:44px; padding:0 8px 0 16px; }
  .ch-bar .lights { display:none; width:auto; padding:0 12px 0 0; }
  .ch-bar strong { font-weight:inherit; }
  .ch-scroll:focus-visible { outline:2px solid transparent; outline-offset:-2px; box-shadow:inset 0 -2px currentColor; }
  .ch-scroll { flex:1 1 0; min-height:0; overflow:auto; display:flex; flex-direction:column-reverse; scrollbar-width:none; }
  .ch-col { box-sizing:border-box; flex:none; width:100%; max-width:722px; margin:0 auto; padding:0 32px; }
  .ch-thread { display:flex; flex-direction:column; gap:16px; padding-bottom:24px; }
  .ch-greet { display:flex; align-items:center; justify-content:center; gap:10px; padding-bottom:24px; font:400 33px/38px var(--ch-serif); text-align:center; text-wrap:balance; }
  .ch-greet ds-icon { width:32px; height:32px; --ds-icon-size:32px; }
  .ch-bubble { align-self:flex-end; max-width:85%; padding:12px 16px; border-radius:12px; background:var(--ws-field); font-size:15px; line-height:21px; font-weight:400; overflow-wrap:anywhere; animation:ch-in .28s var(--ch-ease) both; }
  .ch-tool { display:flex; align-items:center; gap:6px; min-height:28px; font-size:13px; line-height:17px; font-weight:400; color:var(--ws-muted); animation:ch-in .28s var(--ch-ease) both; }
  .ch-tool ::slotted(*) { display:block; flex:none; width:16px; height:16px; }
  .ch-frame { margin-top:-8px; animation:ch-in .45s var(--ch-ease) both; overflow:hidden; border:1px solid var(--ws-line); border-radius:12px; }
  .ws-chat .ws-stage { flex:none; background:var(--ws-paper,var(--ws-main)); }
  .ws-chat .ws-stage ::slotted(*) { height:auto; }
  .ch-reply { font:400 15px/26.4px var(--ch-serif); white-space:pre-wrap; overflow-wrap:anywhere; animation:ch-in .28s var(--ch-ease) both; }
  .ch-mark { display:flex; align-items:center; height:28px; }
  .ch-mark ds-icon { width:24px; height:24px; }
  .ch-mark.busy ds-icon { animation:ch-pulse 1.3s ease-in-out infinite; }

  .ch-dock { padding-bottom:10px; }
  .ch-box { box-sizing:border-box; display:grid; grid-template:'entry entry' 1fr 'plus tools' 28px / 28px minmax(0,1fr); gap:8px 4px; min-height:104px; padding:8px; border-radius:16px; background:var(--ws-pop); box-shadow:0 4px 20px #00000013, 0 0 0 1px var(--ws-ring); }
  .ch-box.line { grid-template:'plus entry tools' minmax(28px,auto) / 28px minmax(0,1fr) auto; align-items:center; min-height:44px; }
  .ch-box > .ico { grid-area:plus; }
  .ch-entry { grid-area:entry; min-height:47.5px; padding:3.5px 8px 0; font-size:15px; line-height:21px; font-weight:400; white-space:pre-wrap; overflow-wrap:anywhere; }
  .ch-box.line .ch-entry { min-height:0; padding:0 4px; }
  .ch-entry.empty { color:var(--ws-muted); }
  .ch-entry.caret::after { content:''; display:inline-block; width:1px; height:18px; margin-left:1px; vertical-align:-3px; background:var(--ws-ink); animation:ch-blink 1s steps(1) infinite; }
  .ch-tools { grid-area:tools; display:flex; align-items:center; justify-content:flex-end; gap:4px; height:28px; }
  .ch-send, .ch-stop { display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:8px; animation:ch-pop .18s var(--ch-ease) both; }
  .ch-send { background:var(--ws-accent); color:#fff; }
  .ch-stop { background:var(--ws-ink); color:var(--ws-main); }
  .ch-meta { display:flex; align-items:center; gap:4px; height:28px; margin-top:8px; padding:0 6px; }
  .ch-chip { display:flex; align-items:center; gap:6px; height:28px; padding:0 10px; border-radius:8px; white-space:nowrap; }
  .ch-chip span { color:var(--ws-muted); }
  .ws-main[data-empty]::after { content:''; flex:1 1 0px; }
  .ws-main:not([data-empty]) .ch-dock { animation:ch-dock-in .45s var(--ch-ease) both; }

  @keyframes ch-in { from { transform:translateY(6px); } }
  @keyframes ch-dock-in { from { transform:translateY(-6px); opacity:0; } }
  @keyframes ch-pop { from { opacity:0; transform:scale(.8); } }
  @keyframes ch-pulse { 50% { opacity:.55; transform:scale(.82); } }
  @keyframes ch-blink { 50% { opacity:0; } }

  .ch-head .lights button, .gp-head .lights button { width:14px; height:14px; }
  .ch-head .ico { width:23px; }
  .ch-head .ico + .ico { color:var(--ws-muted); }
  .ch-side .ch-group { margin-top:16px; }
  .ch-pins { min-height:0; overflow:hidden; }
  .ch-fixed { flex:none; margin: auto 18px 0 16px; padding-top:8px; border-top:1px solid var(--ws-ring); }
  .ch-fixed .ch-row { margin-inline:-6px; }
  .ch-foot { margin-top:0; }
  .ch-head .ch-mode .ico { color:var(--ws-ink); }
  .ch-muted { color:var(--ws-muted); }
  .ch-pin { width:16px; height:16px; margin:0 7px; flex:none; background:var(--ws-accent); border-radius:6px; }
  .ch-sub { display:flex; align-items:center; gap:5px; }
  .ch-sub .ico { width:18px; height:18px; }
  .ws-chat .ch-side { min-height:0; }
  .ws-chat .ch-bubble { white-space:pre-wrap; }
  .ws-chat .ch-frame { flex:none; }
  .ws-chat .ch-dock { flex:none; }
  .ws-chat .ch-meta { overflow:hidden; }
  .ws-chat .ch-foot .ws-text { flex:0 1 auto; }
  .ch-recent { position:absolute; bottom:42px; align-self:center; display:flex; align-items:center; gap:6px; }
  .ch-recent svg { transform:rotate(180deg); width:16px; height:16px; }
  .ch-recent i { width:34px; height:25px; border-radius:5px; background:repeating-linear-gradient(var(--ws-pop) 0 5px,var(--ws-line) 5px 6px); border:1px solid var(--ws-line); box-shadow:-12px 1px var(--ws-field),12px 1px var(--ws-field); margin-right:14px; }
  .ws-chat .ws-main { position:relative; container-type:size; }
  @container (max-height:480px) { .ch-recent { display:none; } }
  @container (max-height:330px) { .ch-meta, .ch-bar { display:none; } .ch-greet { padding-bottom:12px; } }
  .ws-chat .ch-tools .ch-small { margin-inline:-3px 6px; }
  .ws-chat .ch-stop { border-radius:50%; }
  .ws-chat .ch-tools :is(.ch-small, .ch-send, .ch-stop) svg, .ch-row .ico:last-child svg { width:16px; height:16px; }
  .ws-chat .ch-bar { padding-inline-end:9px; }

  .gp { font:400 14px/22.75px "Inter Arrows", -apple-system,system-ui,'Segoe UI',sans-serif; letter-spacing:-.1px; --gp-bubble:#e7f3ff; --gp-text:#0a284b; }
  :host([appearance=dark]) .gp { --gp-bubble:#203c58; --gp-text:#e1efff; }
  .gp .ico { color:inherit; }
  .gp svg { width:16px; height:16px; stroke-width:1.12; }
  .gp .ws-side { border:0; color:var(--ws-ink); }
  .gp-head { display:flex; align-items:center; height:46px; padding:0 7px 0 16px; color:var(--ws-muted); gap:9px; }
  .gp-head .lights { width:auto; padding:0; gap:9px; }
  .gp-desktop .gp-head .lights button { border-color:#0002; background:linear-gradient(#d8d8d8,#e7e7e7); box-shadow:0 1px 2px #0001; }
  :host([appearance=dark]) .gp-head .lights button { background:linear-gradient(#505050,#606060); }
  .gp-title { display:flex; align-items:center; gap:6px; height:46px; padding:0 8px 0 16px; font-size:18px; font-weight:650; letter-spacing:-.55px; }
  .gp-title .ico { color:var(--ws-muted); }
  .gp .ws-actions { padding-top:7px; }
  .gp .ch-row { height:30px; margin:0 8px 1px; padding:0 8px; gap:8px; border-radius:10px; }
  .gp .ch-row .ico { width:16px; }
  .gp .ch-row.plain { padding-inline-start:24px; }
  .gp-desktop .ch-row.plain { padding-inline-start:32px; }
  .gp-desktop .ch-recents ~ .ch-row.plain { padding-inline-start:8px; }
  .gp-desktop .gp-head .lights { margin-right:5px; }
  .gp .ch-row.on { color:var(--ws-ink); background:var(--ws-selected); }
  .gp-desktop:has(.ch-stop) .ch-row.on::after { content:''; width:9px; height:9px; border-radius:50%; border:1.5px solid var(--ws-muted); border-right-color:var(--ws-line); flex:none; margin-left:auto; }
  .gp .ch-row.on .ws-text, .gp .ch-row.plain .ws-text { mask-image:linear-gradient(to left,transparent,#000 24px); padding-right:18px; text-overflow:clip; }
  .gp .ch-group { margin:17px 16px 5px; padding:0; font-size:14px; line-height:21px; font-weight:450; }
  .gp .ch-foot { margin-top:auto; padding:0 14px 0 16px; height:46px; color:var(--ws-muted); gap:6px; }
  .gp .ch-foot svg { width:24px; height:24px; overflow:visible; }
  .gp-meter { flex:none; display:flex; gap:16px; margin-left:auto; color:#a2a3a5; }
  .gp-ring circle { stroke:#686868; stroke-width:2; }
  .gp-ring rect { fill:#cdcdcd; stroke:none; }
  :host([appearance=dark]) .gp-ring circle { stroke:#ffffffb3; }
  :host([appearance=dark]) .gp-ring rect { fill:#ffffff66; }
  .gp .ch-avatar { width:18px; height:18px; margin:0; font-size:9px; }
  .gp .ws-main { background:var(--ws-main); }
  .gp .ch-bar { height:46px; font-size:13px; padding:0 10px 0 15px; gap:7px; }
  .gp .ch-bar strong { font-weight:550; }
  .gp .ch-col { max-width:800px; }
  .gp .ch-thread { gap:18px; padding-bottom:32px; }
  .gp .ch-tool { font-size:14px; line-height:22px; gap:8px; min-height:20px; }
  .gp .ch-tool svg { width:16px; height:16px; }
  .gp .ch-bubble { max-width:70%; background:var(--gp-bubble); color:var(--gp-text); border-radius:22px; padding:11px 16px; font:inherit; }
  .gp .ch-reply { font:inherit; }
  .gp .ch-frame { margin-top:0; border-radius:10px; border-color:var(--ws-line); }
  .gp .ch-greet { font:500 24px/28px "Inter Arrows",system-ui,sans-serif; padding-bottom:32px; }
  .gp-busy { color:var(--ws-muted); animation:ch-think 1.35s ease-in-out infinite; }
  @keyframes ch-think { 50% { opacity:.56; } }
  .gp .ch-dock { padding-bottom:16px; }
  .gp .ch-box { min-height:98px; border-radius:22px; padding:8px; box-shadow:0 0 0 1px var(--ws-line),0 2px 12px #00000008,0 3px 64px #00000008; }
  .gp .ch-entry { padding:5px 4px; min-height:36px; font-size:14px; line-height:22px; }
  .gp .ch-tools { gap:8px; font-size:13px; }
  .gp .ch-tools svg { width:16px; height:16px; }
  .gp .ch-stop,.gp .ch-send { background:var(--ws-ink); color:var(--ws-main); border-radius:50%; }
  .gp-desktop .ch-tools .ch-stop svg, .gp-desktop .ch-small svg { width:14px; height:14px; }
  .gp .ch-tools .ws-text { margin-inline-end:auto; color:var(--ws-muted); }
  .gp .ch-tools .ch-sub { flex-shrink:1; white-space:nowrap; overflow:hidden; }
  .gp .ch-dock .ico { flex:none; }
  .gp-desktop { background:var(--ws-side); }
  :host([appearance=light]) .gp-desktop { --ws-main:white; --ws-side:#fbfbfb; --ws-selected:#eeefef; --ws-ink:#191c1f; --ws-muted:#6e6e73; --ws-line:#00000012; }
  :host([appearance=light]) .gp-desktop .ws-side { color:#47494c; }
  .gp-desktop .ws-main { border-radius:12px 0 0 12px; box-shadow:0 0 0 .5px var(--ws-line); }
  .gp .ch-group { flex:none; }
  .gp-web .ws-side { border-right:1px solid var(--ws-edge); }
  .gp-web .gp-title { height:52px; font-size:20px; padding-inline-end:13px; }
  .gp-web .ws-actions { padding-top:8px; }
  .gp-web .ch-row { height:36px; margin:0 6px; padding:0 10px; line-height:20px; letter-spacing:-.15px; }
  .gp-web .ch-row .ico { width:20px; }
  .gp-web .ch-row svg { width:18px; height:18px; }
  .gp-web .ch-col { max-width:832px; }
  .gp-web .ws-main[data-empty] .ch-bar { display:none; }
  .gp-web .ch-dock { padding-bottom:8px; }
  .gp-web .ch-box { grid-template:'plus entry tools' minmax(34px,auto) / 36px minmax(0,1fr) auto; padding:8px 10px; align-items:center; min-height:52px; border-radius:28px; box-shadow:0 0 0 1px #0000000a,0 2px 8px #0000000a,0 4px 80px 8px #00000006; border:1px solid var(--ws-ring); }
  .gp-web .ch-box .ico { width:36px; }
  .gp-web .ch-box svg { width:22px; height:22px; }
  .gp-web .ch-entry { font-size:17px; line-height:24px; padding:0 6px; min-height:0; }
  .gp-web .ch-send { width:32px; height:32px; background:var(--ws-accent); color:white; }
  .gp-web .ch-send.idle { opacity:.4; }
  .gp-web .ch-bubble { background:var(--ws-field); color:inherit; }
  .gp-web .ch-greet { font-weight:400; letter-spacing:.07px; }
  @container viskit (max-width:900px) { .ch-bar .lights { display:flex; } .gp-desktop .ws-main { border-radius:0; } }
  @container (max-width:520px) {
    .ws-chat .ch-col { padding-inline:16px; }
    .ws-chat .ch-greet { font-size:24px; line-height:30px; }
    .ws-chat .ch-bubble { max-width:90%; }
    .ch-project,.ch-sub .ch-muted,.gp .ch-bar .ico:first-of-type { display:none; }
    .gp .ch-tools { gap:3px; }
  }
  @media (prefers-reduced-motion:reduce) { .ws-chat * { animation:none !important; transition:none !important; } }
`;

export interface ChatOptions {
  assetBase?: string;
  kind?: string; label: string; username: string; greeting: string; prompt: string; draft: string; tool: string; reply: string; model: string; project: string;
  items: string[]; busy: boolean; app: boolean;
  lights: () => TemplateResult;
}

const recent = (text: string, current = false) => html`<div class=${current ? 'ch-row plain on' : 'ch-row plain'}><span class="ws-text">${text}</span></div>`;
const meter = svg`<svg class="gp-ring" viewBox="2.5 2.5 27 27"><circle cx="16" cy="16" r="12.5"/><rect x="11.877" y="11.877" width="8.246" height="8.246" rx="1.58" transform="rotate(45 16 16)"/></svg>`;
const mark = html`<ds-icon type="app-claude" aria-hidden="true"></ds-icon>`;
function controls(claude: boolean, base?: string) {
  const { ico, glyph } = symbols(claude ? 'claude' : 'chatgpt', base);
  const down = html`<span class="ch-small">${glyph('chevron')}</span>`;
  return { ico, glyph, down };
}

function sidebar(o: ChatOptions, empty: boolean, claude: boolean, web: boolean, title: string, { ico, glyph, down }: ReturnType<typeof controls>) {
  const row = (icon: string, text: string, on = false) => html`<div class=${on ? 'ch-row on' : 'ch-row'}>${ico(icon)}<span class="ws-text">${text}</span></div>`;
  const [name = '', plan] = o.username.split(' · ');
  const initials = name.trim().split(/\s+/).slice(0, claude ? 1 : 2).map(word => word[0]).join('').toUpperCase();
  const history = html`<p class="ch-group ch-recents">Recents</p>${!empty && !o.project ? recent(o.label, true) : nothing}${o.items.map(item => recent(item))}`;
  return html`<div class="ws-side ch-side" part="sidebar">
    ${claude ? html`<div class="ch-head">${o.lights()}${ico('sidebar')}${ico('back')}${ico('forward')}<span class="ch-mode">${ico('chatPair', true)}${ico('code')}</span></div>
      <div class="ws-actions">${row('compose','New chat',empty)}<div class="ch-row">${ico('plus')}Create<span class="ws-fill"></span>${ico('next')}</div></div>
      <div class="ch-pins">
        ${o.project ? html`<p class="ch-group">Pinned</p><div class="ch-row"><i class="ch-pin"></i><span class="ws-text">${o.project}</span></div>` : nothing}
        ${history}${!empty && o.project ? recent(o.label,true) : nothing}<div class="ch-row plain ch-muted">Show all</div>
      </div>
      <div class="ch-fixed">${row('archive','Projects')}${row('library','Your library')}${row('menu','Explore')}${row('search','Search')}</div>`
    : html`${web ? nothing : html`<div class="gp-head">${o.lights()}${ico('sidebar')}<span class="ws-fill"></span>${ico('back')}${ico('forward')}</div>`}
      <div class="gp-title">${title}${web ? nothing : down}<span class="ws-fill"></span>${web ? ico('sidebar') : html`${ico('filter')}${ico('search')}`}</div>
      <div class="ws-actions">${row('compose','New chat')}${web ? row('image','Images') : html`${row('dot','Dot')}${row('spaces','Space')}`}${row('plug','Plugins')}${row('menu','More')}</div>
      <div class="ch-pins">
        ${o.project ? html`<p class="ch-group">Projects</p>${row('folder',o.project)}${empty ? nothing : recent(o.label,true)}` : nothing}
        ${history}
      </div>`}
    <div class="ch-foot"><span class="ch-avatar">${initials}</span><span class="ws-text">${name}${plan ? html`<span class="ch-plan"> · ${plan}</span>` : nothing}</span>${claude ? down : web ? nothing : html`<span class="gp-meter" aria-hidden="true">${meter}${glyph('skydive')}</span>`}</div>
  </div>`;
}

export function chat(o: ChatOptions) {
  const kind = o.kind ?? 'claude-chat';
  const claude = kind === 'claude-chat', web = kind === 'chatgpt-web', codex = kind === 'codex-chat';
  const icons = controls(claude, o.assetBase);
  const { ico, glyph, down } = icons;
  const title = claude ? 'Claude' : codex ? 'Codex' : 'ChatGPT';
  const effort = o.model.match(/ (Extra High|High|Low|Medium|Max)$/)?.[1];
  const model = effort ? o.model.slice(0, -effort.length - 1) : o.model;
  const modelLabel = model ? html`<span class="ch-sub">${model}${effort ? html`<span class="ch-muted">${effort}</span>` : nothing}</span>` : nothing;
  const empty = !o.prompt && !o.tool && !o.reply && !o.app && !o.busy;
  const greeting = o.greeting || (claude ? 'How can I help?' : 'Where should we begin?');
  const placeholder = claude ? empty ? 'How can I help you today?' : 'Reply to Claude' : codex ? 'Work with Codex' : 'Ask ChatGPT';
  return html`<div class=${`ws ws-chat ws-${kind} ${claude ? '' : web ? 'gp gp-web' : 'gp gp-desktop'}`}>
    ${sidebar(o, empty, claude, web, title, icons)}
    <div class="ws-main" ?data-empty=${empty}>
      <div class="ch-bar" part="titlebar">
        ${web ? nothing : o.lights()}
        ${empty ? nothing : html`<strong class="ws-text">${o.label}</strong>${down}`}
        <span class="ws-fill"></span>
        ${claude ? ico(empty ? 'ghost' : 'more') : html`${ico('share')}${ico('details')}${ico('right')}`}
      </div>
      <div class="ch-scroll" part="conversation" tabindex="0" role="group" aria-label=${o.label || title}>
        ${empty ? html`<p class="ch-col ch-greet" part="greeting">${claude ? mark : nothing}<span>${greeting}</span></p>` : html`<div class="ch-col ch-thread">
          ${o.prompt ? html`<p class="ch-bubble" part="prompt">${o.prompt}</p>` : nothing}
          ${o.tool ? html`<p class="ch-tool" part="tool"><slot name="tool-icon">${claude ? nothing : glyph('monitor')}</slot><span class="ws-text">${o.tool}</span>${claude ? glyph('detail') : nothing}</p>` : nothing}
          ${o.app ? html`<div class="ch-frame" part="app"><div class="ws-stage" part="stage"><slot></slot></div></div>` : nothing}
          ${o.reply ? html`<p class="ch-reply" part="reply">${o.reply}</p>` : nothing}
          ${claude && (o.busy || o.reply) ? html`<p class=${o.busy ? 'ch-mark busy' : 'ch-mark'}>${mark}</p>` : nothing}
          ${!claude && o.busy && !o.reply && !o.app ? html`<p class="gp-busy" part="thinking">Thinking</p>` : nothing}
        </div>`}
      </div>
      <div class="ch-col ch-dock">
        <div class=${claude && !empty ? 'ch-box line' : 'ch-box'} part="composer">
          <p class=${o.draft ? 'ch-entry caret' : 'ch-entry empty'} part="draft">${o.draft || placeholder}</p>
          ${ico('plus')}
          <div class="ch-tools">
            ${!claude && !web ? html`<span class="ws-text">${codex ? 'Approve for me' : ''}</span>${modelLabel}` : nothing}
            ${ico('mic')}${claude ? html`<span class="ch-small">${glyph('dictation')}</span>` : nothing}
            ${o.busy ? html`<span class="ch-stop" role="img" aria-label="Stop">${glyph('stop')}</span>` : o.draft || web ? html`<span class=${o.draft ? 'ch-send' : 'ch-send idle'} role="img" aria-label="Send">${glyph('up')}</span>` : ico('wave')}
          </div>
        </div>
        ${claude ? html`<div class="ch-meta"><span class="ch-chip ch-project">${o.project || 'Project or folder'}${down}</span><span class="ws-fill"></span>${modelLabel}<span class="ch-chip">Auto</span></div>` : nothing}
      </div>
      ${claude && empty ? html`<div class="ch-recent"><i></i>Recents${glyph('up')}</div>` : nothing}
    </div>
  </div>`;
}

export type ChatTurn = Pick<ChatOptions, 'prompt' | 'tool' | 'reply'> & { appDuration?: number };
export type ChatState = Pick<ChatOptions, 'draft' | 'prompt' | 'tool' | 'busy' | 'app' | 'reply'>;

export function chatScene(frame: ChatState, turn: ChatTurn) {
  const split = (text: string, granularity: 'word' | 'grapheme') =>
    Array.from(new Intl.Segmenter(undefined, { granularity }).segment(text), part => part.index + part.segment.length);
  const letters = split(turn.prompt, 'grapheme');
  const words = split(turn.reply, 'word');
  const sent = 1100 + 38 * letters.length + 480;
  const called = sent + 900;
  const opened = called + 420;
  const shown = opened + Math.max(0, turn.appDuration ?? 1800);
  const answered = shown + words.length * 46;
  const durationMs = answered + 4800;
  const setTime = (ms: number) => {
    const at = Math.max(0, Math.min(ms, durationMs));
    const typed = Math.floor((at - 1100) / 38);
    const said = Math.floor((at - shown) / 46);
    frame.draft = at >= sent || typed < 0 ? '' : turn.prompt.slice(0, letters[typed] ?? turn.prompt.length);
    frame.prompt = at < sent ? '' : turn.prompt;
    frame.busy = at >= sent && at < answered;
    frame.tool = at < called ? '' : turn.tool;
    frame.app = at >= opened;
    frame.reply = said < 0 ? '' : turn.reply.slice(0, words[said] ?? turn.reply.length);
    return { progress: at < opened ? 0 : at >= shown ? 1 : (at - opened) / (shown - opened), elapsed: at - shown };
  };
  return { durationMs, setTime };
}
