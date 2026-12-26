import { css, html, type TemplateResult } from 'lit';

export const WORKSPACE_KINDS = ['figma', 'codex', 'claude', 'claude-chat', 'chatgpt', 'chatgpt-web', 'codex-chat'] as const;
export const isPhoneChat = (kind: string) => kind === 'chatgpt' || kind === 'chatgpt-web' || kind === 'codex-chat';
const isChat = (kind: string) => isPhoneChat(kind) || kind === 'claude-chat';
export type WorkspaceKind = typeof WORKSPACE_KINDS[number];
export const isWorkspace = (kind: string): kind is WorkspaceKind => (WORKSPACE_KINDS as readonly string[]).includes(kind);

export const workspaceFrameStyles = css`
  :host([kind=figma]), :host([kind=codex]), :host([kind=claude]), :host([kind=claude-chat]), :host(:is([kind=chatgpt],[kind=chatgpt-web],[kind=codex-chat])) { container:viskit / inline-size; height:100%; min-height:0; background:transparent; }
  :host([kind=claude]) { --ws-side:#f8f8f6; --ws-main:#fff; --ws-ink:#1f1e1d; --ws-muted:#6e6e73; --ws-line:#e8e7e3; --ws-field:#f4f3f0; --ws-selected:#ebeae6; --ws-accent:#d97757; }
  :host([kind=claude][appearance=dark]) { --ws-side:#2a2a28; --ws-main:#1f1e1d; --ws-ink:#ebe9e4; --ws-muted:#9c9a93; --ws-line:#363532; --ws-field:#2a2a28; --ws-selected:#3a3936; }
  :host([kind=claude-chat]) { --ws-side:#f1efee; --ws-main:#fff; --ws-pop:#fff; --ws-ink:#000000e6; --ws-muted:#00000099; --ws-line:#00000014; --ws-edge:#0000001a; --ws-ring:#0000001f; --ws-field:#0b0b0b0d; --ws-selected:#0000001a; --ws-accent:#c6613f; }
  :host([kind=claude-chat][appearance=dark]) { --ws-side:#1f1f1f; --ws-main:#191919; --ws-pop:#303030; --ws-ink:#ffffffed; --ws-muted:#ffffff91; --ws-line:#ffffff0a; --ws-edge:#ffffff0a; --ws-ring:#ffffff0a; --ws-field:#ffffff0d; --ws-selected:#ffffff26; }
  :host(:is([kind=chatgpt],[kind=chatgpt-web],[kind=codex-chat])) { --ws-side:#fcfcfc; --ws-main:#fcfcfc; --ws-pop:#fff; --ws-ink:#0d0d0d; --ws-muted:#686868; --ws-line:#0000001a; --ws-edge:#0000001a; --ws-ring:#0000001a; --ws-field:#f2f2f2; --ws-selected:#0000000e; --ws-accent:#2768f5; }
  :host(:is([kind=chatgpt],[kind=chatgpt-web],[kind=codex-chat])[appearance=dark]) { --ws-side:#171717; --ws-main:#212121; --ws-pop:#303030; --ws-ink:#f5f5f5; --ws-muted:#aaa; --ws-line:#ffffff1a; --ws-edge:#ffffff14; --ws-ring:#ffffff1a; --ws-field:#303030; --ws-selected:#ffffff14; --ws-accent:#4486ff; }
  :host([kind=codex]) { --ws-side:#f7f7f8; --ws-main:#fff; --ws-ink:#0d0d0d; --ws-muted:#6e6e73; --ws-line:#ececec; --ws-field:#f4f4f4; --ws-selected:#ebebeb; --ws-accent:#0d0d0d; }
  :host([kind=codex][appearance=dark]) { --ws-side:#171717; --ws-main:#212121; --ws-ink:#ececec; --ws-muted:#9b9b9b; --ws-line:#303030; --ws-field:#2a2a2a; --ws-selected:#2f2f2f; --ws-accent:#ececec; }
  :host([kind=figma]) { --ws-top:#f5f5f5; --ws-side:#fff; --ws-main:#fff; --ws-canvas:#f5f5f5; --ws-ink:#000000e6; --ws-muted:#00000099; --ws-line:#e6e6e6; --ws-field:#f5f5f5; --ws-selected:#e5f4ff; --ws-accent:#006fc4; }
  :host([kind=figma][appearance=dark]) { --ws-top:#1e1e1e; --ws-side:#2c2c2c; --ws-main:#2c2c2c; --ws-canvas:#1e1e1e; --ws-ink:#ffffffe6; --ws-muted:#ffffff8c; --ws-line:#444; --ws-field:#383838; --ws-selected:#0d99ff33; }
  .ws { display:grid; height:100%; min-height:0; overflow:hidden; background:var(--ws-main); color:var(--ws-ink); font:13px/18px "Inter Arrows", -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
  .ws > * { min-width:0; min-height:0; overflow:hidden; }
  .ws-side, .ws-main, .ws-pane { display:flex; flex-direction:column; }
  .ws-side { background:var(--ws-side); }
  .ws-pane { border-left:1px solid var(--ws-line); }
  .ws-stage { position:relative; flex:1; min-height:0; overflow:hidden; background:var(--ws-paper,#fff); }
  .ws-stage ::slotted(*) { display:block; width:100%; height:100%; border:0; }

  .ws-claude { grid-template-columns:292px minmax(0,1.27fr) minmax(0,1fr); }
  .ws-codex { grid-template-columns:220px minmax(0,1fr) minmax(0,1.3fr); }
  .ws-claude-chat { grid-template-columns:252px minmax(0,1fr); }
  .ws-chatgpt, .ws-codex-chat { grid-template-columns:267px minmax(0,1fr); }
  .ws-chatgpt-web { grid-template-columns:260px minmax(0,1fr); }
  .ws-claude .ws-pane-head { flex:none; height:72px; }
  .ws-codex .ws-pane-head { flex:none; height:44px; }
  @container (max-width:900px) { .ws-claude, .ws-codex { grid-template-columns:minmax(0,1fr) minmax(0,1.3fr); } .ws-claude .ws-side, .ws-codex .ws-side { display:none; } }
  @container (max-width:520px) { .ws-claude, .ws-codex { grid-template-columns:minmax(0,1fr); } .ws-claude .ws-main, .ws-codex .ws-main { display:none; } }
  @container (max-width:900px) { .ws-chat { grid-template-columns:minmax(0,1fr); } .ws-chat .ws-side { display:none; } }

  :host([phone]) .ws-chat { box-sizing:border-box; padding-block:var(--ds-phone-top,0px) var(--ds-phone-bottom,0px); }
  :host([phone]) .ws-chat .lights { display:none; }

  .ws-figma { grid-template:40px minmax(0,1fr) / 240px minmax(0,1fr) 240px; font-size:11px; line-height:16px; }
  .ws-figma .ws-top { grid-column:1 / -1; display:flex; align-items:center; background:var(--ws-top); border-bottom:1px solid var(--ws-line); }
  .ws-figma .ws-side { border-right:1px solid var(--ws-line); }
  .ws-figma .ws-main { position:relative; padding:40px 40px 88px; background:var(--ws-canvas); }
  .ws-figma .ws-stage { outline:1px solid #0d99ff; }
  @container (max-width:1000px) { .ws-figma { grid-template-columns:240px minmax(0,1fr); } .ws-figma .ws-pane { display:none; } }
  @container (max-width:600px) { .ws-figma { grid-template-columns:minmax(0,1fr); } .ws-figma .ws-side { display:none; } }
`;

export function workspaceFrame(kind: WorkspaceKind, lights: TemplateResult) {
  const stage = html`<div class="ws-stage" part="stage"><slot></slot></div>`;
  if (isChat(kind)) return html`<div class=${`ws ws-chat ws-${kind}`}><div class="ws-side"></div><div class="ws-main"><div class="ws-stage" part="stage" hidden><slot></slot></div></div></div>`;
  if (kind === 'figma') return html`<div class="ws ws-figma"><div class="ws-top">${lights}</div><div class="ws-side"></div><div class="ws-main">${stage}</div><div class="ws-pane"></div></div>`;
  return html`<div class=${`ws ws-${kind}`}><div class="ws-side"></div><div class="ws-main"></div><section class="ws-pane"><div class="ws-pane-head"></div>${stage}</section></div>`;
}
