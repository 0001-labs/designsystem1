import { css, html, nothing } from 'lit';
import type { ChatOptions } from './chat';
import { symbols } from './workspace-glyphs';

export const phoneChatStyles = css`
  .pc { --pc-ease:cubic-bezier(.165,.84,.44,1); --pc-glass:#ffffffd9; position:relative; display:flex; flex-direction:column; height:100%; min-height:0; overflow:hidden; background:var(--ws-main); color:var(--ws-ink); font:400 17px/24px "Inter Arrows", -apple-system,BlinkMacSystemFont,system-ui,sans-serif; letter-spacing:-.36px; }
  :host([appearance=light]) .pc { --ws-main:#fff; }
  :host([appearance=dark]) .pc { --ws-main:#000; --ws-field:#262626; --pc-glass:#262626d9; }
  .pc p { margin:0; }
  .pc svg { width:22px; height:22px; flex:none; stroke-width:1.2; }
  .pc .ico { display:grid; place-items:center; flex:none; width:44px; height:44px; }
  .pc-text { min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .pc-bar { flex:none; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px; padding:calc(var(--ds-phone-top,0px) + 4px) 16px 8px; }
  .pc-glass { display:flex; justify-self:start; border-radius:22px; background:var(--pc-glass); box-shadow:0 2px 14px #0000000f,0 0 0 .5px var(--ws-line); }
  .pc-glass:last-child { justify-self:end; }
  .pc-title { display:flex; align-items:center; gap:4px; min-width:0; max-width:210px; font-weight:600; }
  .pc-title svg { width:14px; height:14px; color:var(--ws-muted); }
  .pc-scroll { flex:1 1 0; min-height:0; overflow:auto; display:flex; flex-direction:column-reverse; scrollbar-width:none; }
  .pc-scroll:focus-visible { outline:2px solid transparent; outline-offset:-2px; box-shadow:inset 0 -2px currentColor; }
  .pc-thread { flex:none; display:flex; flex-direction:column; gap:16px; margin-bottom:auto; padding:12px 16px 20px; }
  .pc-greet { margin-block:auto; padding:0 32px; font-size:28px; line-height:34px; letter-spacing:-.6px; text-align:center; text-wrap:balance; }
  .pc-bubble { align-self:flex-end; max-width:80%; padding:10px 16px; border-radius:22px; background:var(--ws-field); white-space:pre-wrap; overflow-wrap:anywhere; animation:pc-in .28s var(--pc-ease) both; }
  .pc-tool { display:flex; align-items:center; gap:8px; min-height:24px; font-size:15px; line-height:20px; color:var(--ws-muted); animation:pc-in .28s var(--pc-ease) both; }
  .pc-tool svg { width:18px; height:18px; }
  .pc-tool ::slotted(*) { display:block; flex:none; width:18px; height:18px; }
  .pc-app { flex:none; overflow:hidden; border:1px solid var(--ws-line); border-radius:16px; animation:pc-in .45s var(--pc-ease) both; }
  .pc .ws-stage { flex:none; background:var(--ws-paper,var(--ws-main)); }
  .pc .ws-stage ::slotted(*) { height:auto; }
  .pc-reply { white-space:pre-wrap; overflow-wrap:anywhere; animation:pc-in .28s var(--pc-ease) both; }
  .pc-actions { display:flex; gap:18px; color:var(--ws-muted); }
  .pc-actions svg { width:18px; height:18px; }
  .pc-busy { color:var(--ws-muted); animation:pc-think 1.35s ease-in-out infinite; }
  .pc-dock { flex:none; padding:4px 12px calc(var(--ds-phone-bottom,0px) + 8px); }
  .pc-box { display:grid; grid-template:'plus entry tools' minmax(44px,auto) / auto minmax(0,1fr) auto; align-items:center; padding:4px; border-radius:26px; background:var(--pc-glass); box-shadow:0 2px 20px #00000014,0 0 0 .5px var(--ws-line); }
  .pc-box.tall { grid-template:'entry entry' minmax(40px,auto) 'plus tools' 44px / minmax(0,1fr) auto; }
  .pc-start { grid-area:plus; display:flex; align-items:center; min-width:0; }
  .pc-model { font-size:15px; line-height:20px; color:var(--ws-muted); }
  .pc-entry { grid-area:entry; padding:8px 4px; white-space:pre-wrap; overflow-wrap:anywhere; }
  .pc-box.tall .pc-entry { padding:10px 12px 4px; }
  .pc-entry.empty { color:var(--ws-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pc-entry.caret::after { content:''; display:inline-block; width:2px; height:21px; margin-left:1px; vertical-align:-4px; background:var(--ws-accent); animation:pc-blink 1s steps(1) infinite; }
  .pc-tools { grid-area:tools; display:flex; align-items:center; }
  .pc-send { display:grid; place-items:center; flex:none; width:36px; height:36px; margin:4px; border-radius:50%; background:var(--ws-ink); color:var(--ws-main); }
  .pc-send svg { width:18px; height:18px; }
  .pc-home { position:absolute; bottom:8px; left:50%; width:134px; height:5px; margin-left:-67px; border-radius:3px; background:currentColor; opacity:var(--ds-phone-home,0); }
  @keyframes pc-in { from { transform:translateY(6px); } }
  @keyframes pc-think { 50% { opacity:.56; } }
  @keyframes pc-blink { 50% { opacity:0; } }
  @media (prefers-reduced-motion:reduce) { .pc * { animation:none !important; } }
`;

export function phoneChat(o: ChatOptions) {
  const { ico, glyph } = symbols('chatgpt', o.assetBase);
  const title = o.kind === 'codex-chat' ? 'Codex' : 'ChatGPT';
  const empty = !o.prompt && !o.tool && !o.reply && !o.app && !o.busy;
  const finished = o.reply && !o.busy;
  return html`<div class="pc">
    <div class="pc-bar" part="titlebar">
      <span class="pc-glass">${ico('lines')}</span>
      <span class="pc-title"><span class="pc-text">${empty ? title : o.label || title}</span>${glyph('chevron')}</span>
      <span class="pc-glass">${empty ? ico('temporary') : html`${ico('compose')}${ico('more')}`}</span>
    </div>
    <div class="pc-scroll" part="conversation" tabindex="0" role="group" aria-label=${o.label || title}>
      ${empty ? html`<p class="pc-greet" part="greeting">${o.greeting || 'Where should we begin?'}</p>` : html`<div class="pc-thread">
        ${o.prompt ? html`<p class="pc-bubble" part="prompt">${o.prompt}</p>` : nothing}
        ${o.tool ? html`<p class="pc-tool" part="tool"><slot name="tool-icon">${glyph('monitor')}</slot><span class="pc-text">${o.tool}</span></p>` : nothing}
        ${o.app ? html`<div class="pc-app" part="app"><div class="ws-stage" part="stage"><slot></slot></div></div>` : nothing}
        ${o.reply ? html`<p class="pc-reply" part="reply">${o.reply}</p>` : nothing}
        ${finished ? html`<div class="pc-actions" aria-hidden="true">${['copy', 'good', 'bad', 'share', 'more'].map(name => glyph(name))}</div>` : nothing}
        ${o.busy && !o.reply && !o.app ? html`<p class="pc-busy" part="thinking">Thinking</p>` : nothing}
      </div>`}
    </div>
    <div class="pc-dock">
      <div class=${o.model ? 'pc-box tall' : 'pc-box'} part="composer">
        <p class=${o.draft ? 'pc-entry caret' : 'pc-entry empty'} part="draft">${o.draft || (title === 'Codex' ? 'Work with Codex' : 'Ask ChatGPT')}</p>
        <div class="pc-start">${ico('plus')}${o.model ? html`<span class="pc-model pc-text">${o.model}</span>` : nothing}</div>
        <div class="pc-tools">${ico('mic')}${o.busy
          ? html`<span class="pc-send" role="img" aria-label="Stop">${glyph('stop')}</span>`
          : html`<span class="pc-send" role="img" aria-label=${o.draft ? 'Send' : 'Voice'}>${glyph(o.draft ? 'up' : 'wave')}</span>`}</div>
      </div>
    </div>
    <i class="pc-home" aria-hidden="true"></i>
  </div>`;
}
