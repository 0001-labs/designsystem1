import { css, html, svg, nothing, type TemplateResult } from 'lit';

import type { SocialKind } from './social-kinds';
export type { SocialKind } from './social-kinds';

export interface SocialOptions {
  kind: SocialKind;
  interactive: boolean;
  username: string;
  handle: string;
  recipient: string;
  byline: string;
  avatar: string;
  recipientAvatar: string;
  caption: string;
  posted: string;
  verified: boolean;
  likes: string;
  comments: string;
  reposts: string;
  views: string;
  action: (action: string) => void;
}

export const socialStyles = css`
  .social { position:relative; height:100%; display:flex; flex-direction:column; padding:var(--ds-app-chrome-inset-top,62px) 0 34px; overflow:hidden; font-family:"Inter Arrows", -apple-system,BlinkMacSystemFont,'Helvetica Neue',sans-serif; -webkit-font-smoothing:antialiased; }
  .social::after { content:''; position:absolute; bottom:8px; left:50%; width:134px; height:5px; margin-left:-67px; border-radius:3px; background:currentColor; }
  .social button { width:40px; height:40px; border-radius:20px; color:inherit; }
  .social svg { width:24px; height:24px; stroke-width:1.75; }
  .social-bar { flex:none; display:flex; align-items:center; gap:4px; padding:0 8px; height:56px; border-bottom:1px solid var(--social-line); }
  .social-scroll { flex:1; min-height:0; overflow:hidden; }
  .social-avatar { flex:none; display:grid; place-items:center; overflow:hidden; border-radius:50%; background:var(--social-avatar); color:var(--social-quiet); font-weight:600; }
  .social-avatar img { width:100%; height:100%; object-fit:cover; }
  .social-text { margin:0; white-space:pre-wrap; overflow-wrap:anywhere; }
  .social-text a { color:var(--social-link); text-decoration:none; }
  .social-quiet { color:var(--social-quiet); }
  .linkedin { --social-line:#e8e8e8; --social-quiet:#666; --social-link:#0a66c2; --social-avatar:#e9e5df; --social-field:#f4f2ee; background:#fff; color:#191919; }
  :host([appearance=dark]) .linkedin { --social-line:#38434f; --social-quiet:#ffffff99; --social-link:#71b7fb; --social-avatar:#38434f; --social-field:#38434f; background:#1b1f23; color:#ffffffe6; }
  .li-title { flex:1; min-width:0; display:grid; line-height:20px; }
  .li-title b { font-size:16px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .li-title span { font-size:13px; line-height:16px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .li-thread { padding:12px 16px; }
  .li-day { margin:4px 0 16px; text-align:center; font-size:12px; font-weight:600; letter-spacing:.04em; text-transform:uppercase; }
  .li-message { display:grid; grid-template-columns:40px 1fr; gap:8px; }
  .li-message .social-avatar { width:40px; height:40px; font-size:16px; }
  .li-head { font-size:14px; line-height:20px; } .li-head b { font-weight:600; }
  .li-message .social-text { font-size:14px; line-height:20px; }
  .li-message .social-text a { text-decoration:underline; }
  .li-compose { flex:none; border-top:1px solid var(--social-line); padding:8px 12px 0; }
  .li-field { border-radius:8px; background:var(--social-field); padding:10px 12px; font-size:14px; line-height:20px; }
  .li-tools { display:flex; align-items:center; gap:4px; height:44px; }
  .li-tools .li-send { margin-left:auto; width:auto; padding:0 16px; height:28px; border-radius:14px; background:var(--social-field); color:var(--social-quiet); font-size:14px; font-weight:600; }
  .x { --social-ink:#0f1419; --social-line:#eff3f4; --social-quiet:#536471; --social-link:#1d9bf0; --social-avatar:#cfd9de; background:#fff; color:#0f1419; }
  :host([appearance=dark]) .x { --social-ink:#e7e9ea; --social-line:#2f3336; --social-quiet:#71767b; --social-link:#1d9bf0; --social-avatar:#333639; background:#000; color:#e7e9ea; }
  .x .social-bar { height:53px; }
  .x-title { flex:1; text-align:center; font-size:17px; font-weight:700; padding-right:44px; }
  .x-post { padding:12px 16px 0; }
  .x-author { display:flex; align-items:center; gap:8px; }
  .x-author .social-avatar { width:40px; height:40px; font-size:17px; }
  .x-names { flex:1; min-width:0; display:grid; font-size:15px; line-height:20px; }
  .x-names b { display:flex; align-items:center; gap:2px; font-weight:700; overflow:hidden; white-space:nowrap; }
  .x-names b span { overflow:hidden; text-overflow:ellipsis; }
  .x-badge { flex:none; width:18px !important; height:18px !important; fill:var(--social-link); stroke:none !important; }
  .x-badge path:last-child { fill:none; stroke:#fff; stroke-width:2; }
  .x .social-text { margin-top:12px; font-size:17px; line-height:24px; }
  .x-media { margin-top:12px; border-radius:16px; overflow:hidden; }
  .x-media ::slotted(*) { display:block; width:100%; max-height:300px; object-fit:cover; border:1px solid var(--social-line); border-radius:16px; }
  .x-meta { margin:16px 0 0; padding-bottom:16px; font-size:15px; line-height:20px; border-bottom:1px solid var(--social-line); }
  .x-meta b { color:var(--social-ink); font-weight:700; }
  .x-actions { display:flex; justify-content:space-between; height:48px; align-items:center; border-bottom:1px solid var(--social-line); }
  .x-action { display:flex; align-items:center; font-size:13px; color:var(--social-quiet); }
  .x-action button { width:34px; height:34px; color:var(--social-quiet); }
  .x-action svg { width:20px; height:20px; }
  .x-reply { flex:none; display:flex; align-items:center; gap:12px; padding:8px 16px; border-top:1px solid var(--social-line); font-size:15px; }
  .x-reply .social-avatar { width:32px; height:32px; font-size:14px; }
  .chat .social-bar { gap:8px; border-bottom-color:transparent; }
  .chat-title { flex:1; min-width:0; display:flex; align-items:center; gap:10px; }
  .chat-title .social-avatar { width:32px; height:32px; font-size:14px; }
  .chat-title > span:last-child { min-width:0; display:grid; line-height:18px; }
  .chat-title b { font-size:16px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .chat-title small { font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .chat .social-bar button { color:var(--social-accent); }
  .chat .social-bar button:first-child { color:inherit; }
  .chat-scroll { flex:1; min-height:0; overflow:hidden; display:flex; flex-direction:column; padding:8px 12px; }
  .chat-intro { display:grid; justify-items:center; gap:2px; padding:20px 0 24px; text-align:center; }
  .chat-intro .social-avatar { width:88px; height:88px; margin-bottom:8px; font-size:34px; }
  .chat-intro b { font-size:20px; line-height:26px; font-weight:600; }
  .chat-intro small { font-size:14px; line-height:20px; }
  .social .chat-profile { width:auto; height:32px; margin-top:12px; padding:0 14px; border-radius:8px; background:var(--social-field); font-size:14px; font-weight:600; }
  .chat-time { margin:4px 0 8px; text-align:center; font-size:12px; line-height:16px; }
  .chat-out { align-self:flex-end; max-width:78%; margin:0; padding:8px 14px; color:#fff; font-size:16px; line-height:21px; }
  .chat-out a { color:inherit; text-decoration:underline; }
  .chat-sent { align-self:flex-end; margin:4px 4px 0; font-size:12px; line-height:16px; }
  .chat-compose { flex:none; display:flex; align-items:center; gap:4px; margin:8px 12px 4px; }
  .chat-compose .chat-field { flex:1; min-width:0; display:flex; align-items:center; gap:4px; height:40px; padding:0 4px 0 14px; border-radius:20px; background:var(--social-field); font-size:16px; }
  .chat-compose .chat-field > span { flex:1; }
  .chat-compose button { width:34px; height:34px; }
  .ig { --social-line:transparent; --social-quiet:#737373; --social-link:#00376b; --social-avatar:#dbdbdb; --social-field:#efefef; --social-accent:#000; background:#fff; color:#000; }
  :host([appearance=dark]) .ig { --social-quiet:#a8a8a8; --social-link:#e0f1ff; --social-avatar:#363636; --social-field:#262626; --social-accent:#f5f5f5; background:#000; color:#f5f5f5; }
  .ig .chat-out { border-radius:22px; background:linear-gradient(160deg,#a033ff,#5d5bff 55%,#3797f0); }
  .ig .chat-camera { width:32px; height:32px; margin-left:-10px; border-radius:16px; background:#3797f0; color:#fff; }
  .ig .chat-camera svg { width:18px; height:18px; }
  .fb { --social-line:#e4e6eb; --social-quiet:#65676b; --social-link:#0866ff; --social-avatar:#e4e6eb; --social-field:#f0f2f5; --social-accent:#0866ff; background:#fff; color:#050505; }
  :host([appearance=dark]) .fb { --social-line:#3e4042; --social-quiet:#b0b3b8; --social-link:#4599ff; --social-avatar:#3a3b3c; --social-field:#303030; background:#000; color:#e4e6eb; }
  .fb .chat-out { border-radius:18px; background:#0866ff; }
  .fb .chat-compose > button, .fb .chat-field button { color:var(--social-accent); }
`;

const paths: Record<string, string> = {
  back: 'M15 5 8 12l7 7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  video: 'M3 7h12v10H3Z M15 10l6-3v10l-6-3',
  image: 'M4 5h16v14H4Z M4 16l5-5 4 4 2-2 5 5 M15 9h.01',
  attach: 'm20 11-8 8a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7',
  gif: 'M3 6h18v12H3Z M9 10H7v4h2v-2 M12 10v4 M15 14v-4h2.5 M15 12h2',
  emoji: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M8.5 14.5a4.5 4.5 0 0 0 7 0 M9 9.5h.01 M15 9.5h.01',
  reply: 'M4 11a7 7 0 0 1 7-7h2a7 7 0 0 1 0 14h-1l-5 3v-3.5A7 7 0 0 1 4 11Z',
  repost: 'm4 8 3-3 3 3 M7 5v9a3 3 0 0 0 3 3h4 m6-1-3 3-3-3 M17 19v-9a3 3 0 0 0-3-3h-4',
  like: 'M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 6.6 4.5 4.5 0 0 1 20 9.5C20 15.4 12 20 12 20Z',
  views: 'M5 20V12 M10 20V4 M15 20v-10 M20 20v-6',
  share: 'M12 15V3 M7 8l5-5 5 5 M5 13v7h14v-7',
  bookmark: 'M6 3h12v18l-6-4-6 4Z',
  phone: 'M6 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L15 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 4 5a2 2 0 0 1 2-2Z',
  camera: 'M3 8h3.5l2-3h7l2 3H21v11H3Z M15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0Z M5 11a7 7 0 0 0 14 0 M12 18v3',
  sticker: 'M4 4h10l6 6v10H4Z M14 4v6h6',
  add: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 8v8 M8 12h8',
  thumb: 'M7 10v10H4V10Z M7 10l4-7a2 2 0 0 1 3 2.3L13 9h6a2 2 0 0 1 2 2.3l-1.4 6.9A2 2 0 0 1 17.6 20H7',
};
const glyph = (name: string) => svg`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${paths[name]}></path></svg>`;
const badge = svg`<svg class="x-badge" viewBox="0 0 24 24" role="img" aria-label="Verified account"><path d="M12 1.6 14.8 3.4l3.3-.2.9 3.2 2.7 1.9-1 3.2 1 3.2-2.7 1.9-.9 3.2-3.3-.2L12 21.4l-2.8-1.8-3.3.2-.9-3.2-2.7-1.9 1-3.2-1-3.2L5 6.4l.9-3.2 3.3.2Z"></path><path d="m8 12 3 3 5-6"></path></svg>`;

const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '';
const avatar = (src: string, name: string) => html`<span class="social-avatar" aria-hidden="true">${src ? html`<img src=${src} alt="">` : initial(name)}</span>`;

export function displayUrl(url: string) {
  const bare = url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  return bare.length > 26 ? bare.slice(0, 25) + '…' : bare;
}

export function richText(text: string, kind: SocialKind): Array<string | TemplateResult> {
  const pattern = kind === 'x-post' ? /(https?:\/\/[^\s]+|[@#][\p{L}\p{N}_]+)/gu : /(https?:\/\/[^\s]+)/gu;
  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return part;
    if (!part.startsWith('http')) return html`<a>${part}</a>`;
    return html`<a href=${part} target="_blank" rel="noopener noreferrer">${kind === 'x-post' ? displayUrl(part) : part}</a>`;
  });
}

function chat(o: SocialOptions, button: (name: string, label: string) => TemplateResult) {
  const instagram = o.kind === 'instagram-message';
  const compose = instagram
    ? html`<div class="chat-compose"><div class="chat-field"><button type="button" class="chat-camera" aria-label="Camera" ?disabled=${!o.interactive} tabindex=${o.interactive ? 0 : -1} @click=${() => o.action('camera')}>${glyph('camera')}</button><span class="social-quiet">Message…</span>${button('mic', 'Voice message')}${button('image', 'Photo')}${button('sticker', 'Sticker')}</div></div>`
    : html`<div class="chat-compose">${button('add', 'More')}${button('camera', 'Camera')}${button('image', 'Photo')}${button('mic', 'Voice message')}<div class="chat-field"><span class="social-quiet">Aa</span>${button('emoji', 'Emoji')}</div>${button('thumb', 'Like')}</div>`;
  return html`<div class=${instagram ? 'social chat ig' : 'social chat fb'}>
    <div class="social-bar">${button('back', 'Back')}<span class="chat-title">${avatar(o.recipientAvatar, o.recipient)}<span><b>${o.recipient}</b>${o.byline ? html`<small class="social-quiet">${o.byline}</small>` : nothing}</span></span>${button('phone', 'Audio call')}${button('video', 'Video call')}</div>
    <div class="chat-scroll">
      <div class="chat-intro">${avatar(o.recipientAvatar, o.recipient)}<b>${o.recipient}</b>${o.byline ? html`<small class="social-quiet">${o.byline}</small>` : nothing}<button type="button" class="chat-profile" ?disabled=${!o.interactive} tabindex=${o.interactive ? 0 : -1} @click=${() => o.action('profile')}>View profile</button></div>
      <p class="chat-time social-quiet">${o.posted}</p>
      <p class="chat-out social-text">${richText(o.caption, o.kind)}</p>
      <span class="chat-sent social-quiet">Sent</span>
    </div>
    ${compose}
  </div>`;
}

export function social(o: SocialOptions) {
  const button = (name: string, label: string) => html`<button type="button" aria-label=${label} ?disabled=${!o.interactive} tabindex=${o.interactive ? 0 : -1} @click=${() => o.action(name)}>${glyph(name)}</button>`;
  if (o.kind === 'instagram-message' || o.kind === 'facebook-message') return chat(o, button);
  if (o.kind === 'linkedin-message') {
    return html`<div class="social linkedin">
      <div class="social-bar">${button('back', 'Back')}<div class="li-title"><b>${o.recipient}</b>${o.byline ? html`<span class="social-quiet">${o.byline}</span>` : nothing}</div>${button('more', 'More')}${button('video', 'Video call')}</div>
      <div class="social-scroll"><div class="li-thread"><p class="li-day social-quiet">Today</p>
        <div class="li-message">${avatar(o.avatar, o.username)}<div><div class="li-head"><b>${o.username}</b> <span class="social-quiet">· ${o.posted}</span></div><p class="social-text">${richText(o.caption, o.kind)}</p></div></div>
      </div></div>
      <div class="li-compose"><div class="li-field social-quiet">Write a message…</div><div class="li-tools">${button('image', 'Photo')}${button('attach', 'Attach a file')}${button('gif', 'GIF')}${button('emoji', 'Emoji')}<button type="button" class="li-send" ?disabled=${!o.interactive} tabindex=${o.interactive ? 0 : -1} @click=${() => o.action('send')}>Send</button></div></div>
    </div>`;
  }
  const count = (name: string, label: string, value: string) => html`<span class="x-action">${button(name, label)}${value}</span>`;
  return html`<div class="social x">
    <div class="social-bar">${button('back', 'Back')}<span class="x-title">Post</span></div>
    <div class="social-scroll"><article class="x-post">
      <div class="x-author">${avatar(o.avatar, o.username)}<div class="x-names"><b><span>${o.username}</span>${o.verified ? badge : nothing}</b><span class="social-quiet">@${o.handle}</span></div>${button('more', 'More')}</div>
      <p class="social-text">${richText(o.caption, o.kind)}</p>
      <div class="x-media"><slot></slot></div>
      <p class="x-meta social-quiet">${o.posted}${o.views ? html` · <b>${o.views}</b> Views` : nothing}</p>
      <div class="x-actions">${count('reply', 'Reply', o.comments)}${count('repost', 'Repost', o.reposts)}${count('like', 'Like', o.likes)}${count('bookmark', 'Bookmark', '')}${count('share', 'Share', '')}</div>
    </article></div>
    <div class="x-reply">${avatar(o.recipientAvatar, o.recipient)}<span class="social-quiet">Post your reply</span></div>
  </div>`;
}
