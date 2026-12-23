import { css, html, nothing } from 'lit';
import type { DsAppChrome } from './app-chrome';

export const mailStyles = css`
  .mail {
    --paper: #fff;
    --ink: #151516;
    --muted: #696970;
    --line: #3c3c4329;
    --glass: #ffffffcf;
    display: grid;
    position: relative;
    height: 100%;
    grid-template-rows: auto minmax(0, 1fr);
    padding-top: var(--ds-app-chrome-inset-top, 62px);
    background: var(--paper);
    color: var(--ink);
    font: 400 17px/22px "Inter Arrows", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
    letter-spacing: -.36px;
    overflow: hidden;
  }
  :host([appearance=dark]) .mail {
    --paper: #000;
    --ink: #f5f5f7;
    --muted: #adadb2;
    --line: #dedee333;
    --glass: #29292cdc;
  }
  .mail::after { content:''; position:absolute; bottom:8px; left:50%; width:134px; height:5px; margin-left:-67px; border-radius:4px; background:var(--ink); }
  .mail [part=navigation], .mail [part=toolbar] { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:4px 16px 8px; }
  .mail [part=toolbar] { position:absolute; inset:auto 0 0; padding:14px 20px 34px; background:linear-gradient(transparent,var(--paper) 92%); pointer-events:none; }
  .mail .glass {
    display:flex; align-items:center; pointer-events:auto; padding:2px; background:var(--glass);
    border-radius:40px; backdrop-filter:blur(22px) saturate(1.5);
    box-shadow:0 2px 14px #0001,0 0 0 .5px var(--line),inset 0 1px 1px #ffffff38;
  }
  .mail button { width:44px; height:44px; border-radius:50%; color:var(--ink); }
  .mail button:enabled { cursor:pointer; }
  .mail button:enabled:active { background:var(--line); }
  .mail ds-icon { width:25px; height:25px; }
  .mail [part=toolbar] .glass:first-child { gap:clamp(0px,4vw,18px); padding:4px 12px; }
  .mail [part=toolbar] .glass:last-child { padding:4px; }
  .mail article { overflow:auto; overscroll-behavior:contain; padding:4px 0 112px; scroll-padding-bottom:110px; scrollbar-width:none; }
  .mail header { margin-inline:20px; border-bottom:1px solid var(--line); padding:10px 0 15px; }
  .mail summary { list-style:none; cursor:pointer; display:grid; align-items:center; grid-template-columns:48px minmax(0,1fr) auto; column-gap:12px; }
  .mail summary::-webkit-details-marker { display:none; }
  .mail .avatar { display:grid; place-items:center; grid-row:span 2; width:48px; height:48px; object-fit:cover; border-radius:50%; background:linear-gradient(#9dade0,#546d9d); color:#fff; font-size:19px; font-weight:500; }
  .mail .person, .mail .to { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mail .person { font-weight:600; font-size:18px; }
  .mail time, .mail .to, .mail .address { color:var(--muted); font-size:15px; line-height:20px; }
  .mail time { grid-row:1; grid-column:3; }
  .mail .to { grid-column:2/-1; }
  .mail .to ds-icon { vertical-align:-2px; width:14px; height:14px; }
  .mail details[open] .to ds-icon { transform:rotate(90deg); }
  .mail .address { margin:12px 0 0 60px; overflow-wrap:anywhere; }
  .mail h2 { margin:18px 20px 20px; font:700 23px/28px "Inter Arrows", -apple-system, BlinkMacSystemFont, system-ui, sans-serif; letter-spacing:-.55px; overflow-wrap:anywhere; }
  .mail slot[name=attachments]::slotted(*) { display:block; margin:18px 20px 0; }
`;

export function mail(c: DsAppChrome, action: (name: string) => void) {
  const da = (c.lang || c.ownerDocument?.documentElement?.lang || '').startsWith('da');
  const control = (id: string, icon: string, en: string, dk: string) => html`
    <button type="button" aria-label=${da ? dk : en} ?disabled=${!c.interactive} @click=${() => action(id)}>
      <ds-icon type=${icon} aria-hidden="true"></ds-icon>
    </button>`;
  const initials = c.username.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase();
  return html`<div class="mail">
    <div part="navigation" role="group" aria-label=${da ? 'Beskeder' : 'Messages'}>
      <div class="glass">${control('back','chevron-left','Inbox','Indbakke')}</div>
      <div class="glass">${control('previous','chevron-up','Previous message','Forrige besked')}${control('next','chevron-down','Next message','Næste besked')}</div>
    </div>
    <article part="message">
      <header part="sender">
        <details>
          <summary>
            ${c.avatar ? html`<img alt="" class="avatar" src=${c.avatar}>` : html`<span class="avatar" aria-hidden="true">${initials}</span>`}
            <span class="person">${c.username}</span>
            <time>${c.posted}</time>
            <span class="to">${da ? 'Til' : 'To'}: ${c.recipient} <ds-icon type="chevron-right" aria-hidden="true"></ds-icon></span>
          </summary>
          <div class="address">${da ? 'Fra' : 'From'}: ${c.address || c.username}<br>${da ? 'Til' : 'To'}: ${c.recipient}</div>
        </details>
      </header>
      ${c.subject ? html`<h2 part="subject">${c.subject}</h2>` : nothing}
      <slot></slot><slot name="attachments"></slot>
    </article>
    <div part="toolbar">
      <div class="glass">${control('delete','delete','Delete','Slet')}${control('move','folder','Move','Flyt')}${control('reply','undo','Reply','Svar')}</div>
      <div class="glass">${control('compose','compose','New message','Ny besked')}</div>
    </div>
  </div>`;
}
