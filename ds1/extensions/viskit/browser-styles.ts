import { css } from 'lit';

export const browserStyles = css`
  :host { --browser-strip:#dee1e6; --browser-toolbar:#fff; --browser-address:#f1f3f4; --browser-ink:#3c4043; }
  :host([appearance=dark]) { --browser-strip:#202124; --browser-toolbar:#35363a; --browser-address:#202124; --browser-ink:#e8eaed; }
  :host([kind=edge]) { --browser-strip:#f3f3f3; --browser-toolbar:#fff; --browser-address:#fff; --browser-ink:#242424; }
  :host([kind=edge][appearance=dark]) { --browser-strip:#202020; --browser-toolbar:#2b2b2b; --browser-address:#2b2b2b; --browser-ink:#f5f5f5; }
  :host(:is([kind=safari],[kind=chrome],[kind=edge],[kind=chrome-android],[kind=safari-ios],[kind=macos])) { container:toolbar / inline-size; min-width:0; }
  :host([appearance=dark]) .browser-toolbar { border-bottom-color:#ffffff1a; }
  :host([kind=chrome]) .browser-toolbar .address button:first-child { background:var(--browser-toolbar); width:24px; height:24px; box-shadow:0 1px 2px #00000012; }
  .native { background:linear-gradient(#ffffff0a,#00000005); }
  .native .title { font-size:13px; letter-spacing:-.15px; }
  .unavailable { opacity:.35 !important; }
  .favicon { width:16px; height:16px; object-fit:contain; flex:none; }
  .lights { width:80px; padding-left:14px; gap:8px; height:100%; }
  .lights button { box-shadow:inset 0 1px .5px #ffffff30,0 .5px .5px #0001; }
  .lights svg { width:8px; height:8px; }
  .tabs { height:40px; gap:8px; padding:0 8px 0 0; background:var(--browser-strip); color:var(--browser-ink); }
  .tabs > button { width:28px; height:28px; flex:none; border-radius:8px; }
  .tab { position:relative; isolation:isolate; height:34px; width:232px; min-width:80px; border-radius:12px 12px 0 0; padding:0 10px; gap:8px; background:var(--browser-toolbar); font-size:13px; font-weight:400; }
  .tab::before,.tab::after { content:''; position:absolute; bottom:0; width:12px; height:12px; background:transparent; z-index:-1; }
  .tab::before { left:-12px; border-radius:0 0 12px 0; box-shadow:4px 4px 0 4px var(--browser-toolbar); }
  .tab::after { right:-12px; border-radius:0 0 0 12px; box-shadow:-4px 4px 0 4px var(--browser-toolbar); }
  .tab > svg { flex:none; width:16px; height:16px; color:#5f6368; }
  :host([appearance=dark]) .tab > svg { color:#bdc1c6; }
  .tab button { flex:none; width:20px; height:20px; border-radius:50%; }
  .tab button svg { width:16px; height:16px; }
  .browser-toolbar { height:46px; min-height:46px; padding:6px; gap:2px; background:var(--browser-toolbar); color:var(--browser-ink); border-bottom:1px solid #00000015; }
  .browser-toolbar > button { width:34px; height:34px; flex:none; border-radius:50%; }
  .browser-toolbar svg { width:20px; height:20px; stroke-width:1.65; }
  .browser-toolbar .address { height:34px; padding:0 6px; gap:4px; margin:0 4px; border:0; border-radius:17px; background:var(--browser-address); justify-content:start; }
  .address > span { flex:1; min-width:0; font-size:14px; }
  .browser-toolbar .address button { flex:none; width:28px; height:28px; border-radius:50%; }
  .browser-toolbar .address button svg { width:18px; height:18px; }
  :host([kind=edge]) .tabs { background:var(--browser-strip); gap:6px; }
  :host([kind=edge]) .tab { height:36px; width:240px; border-radius:10px 10px 0 0; }
  :host([kind=edge]) .browser-toolbar { height:40px; min-height:40px; padding:4px; gap:0; }
  :host([kind=edge]) .browser-toolbar > button { width:36px; height:32px; border-radius:6px; }
  :host([kind=edge]) .browser-toolbar svg { stroke-width:1.3; }
  :host([kind=edge]) .address { height:32px; border:1px solid #c7c7c7; margin:0 4px 0 0; padding:0 5px; }
  :host([kind=edge][appearance=dark]) .address { border-color:#555; }
  :host([kind=safari]) { --chrome-selected:#fafafa; color:#363636; }
  :host([kind=safari][appearance=dark]) { --chrome-selected:#353537; color:#f4f4f4; }
  :host([kind=safari]) .toolbar { height:52px; min-height:52px; padding:8px 12px 8px 0; gap:8px; border-bottom:1px solid #00000018; }
  :host([kind=safari][appearance=dark]) .toolbar { border-bottom-color:#ffffff1a; }
  .safari-toolbar .lights { width:76px; }
  .safari-group { display:flex; align-items:center; height:36px; border-radius:18px; background:linear-gradient(#efefef,#e9e9e9); box-shadow:inset 0 1px #ffffff24,0 1px 2px #00000008; flex:none; padding:0 4px; }
  .safari-group button { width:32px; height:32px; border-radius:50%; }
  .safari-group svg { width:18px; height:18px; stroke-width:1.5; }
  .sidebar-group { gap:0; padding:0 8px; }
  .sidebar-group button:last-child { width:16px; }
  .sidebar-group button:last-child svg { width:12px; }
  :host([kind=safari]) .safari-address { height:36px; max-width:none; margin:0; padding:0 8px; border-radius:18px; background:#ececec; border:1px solid #00000008; box-shadow:inset 0 1px 2px #00000005,0 1px #ffffff1a; gap:8px; }
  .safari-address span { text-align:center; font-size:13px; }
  .safari-address .favicon { vertical-align:middle; margin-inline-end:6px; }
  .safari-address button { width:26px; height:26px; flex:none; border-radius:50%; }
  .safari-address svg { width:17px; height:17px; }
  .safari-actions { padding:0 8px; }
  :host([kind=safari][appearance=dark]) .safari-group { background:#5b5b5f; }
  :host([kind=safari][appearance=dark]) .safari-address { background:#505054; border-color:#ffffff10; }
  @container toolbar (max-width:620px) {
    .safari-toolbar .sidebar-group, .safari-actions button:first-child { display:none; }
    .safari-toolbar .lights { width:68px; padding-left:10px; }
    :host([kind=safari]) .toolbar { gap:6px; padding-inline-end:8px; }
    .tab { width:180px; }
  }
  @container toolbar (max-width:470px) {
    .safari-actions button:nth-child(2), .history button.unavailable, .browser-toolbar > button:is([aria-label=Extensions],[aria-label=Favorites],[aria-label=Profile]) { display:none; }
    .safari-actions, .history { padding:0 2px; }
    .safari-address .favicon, .safari-address button:first-child { display:none; }
    .browser-toolbar .address button:not(:first-child) { display:none; }
    .safari-address span { text-align:start; }
  }
  @container toolbar (max-width:340px) {
    .safari-toolbar .safari-actions, .history button:last-child, .browser-toolbar > button[aria-label=Forward], .tabs > button:first-of-type { display:none; }
    .tabs .lights, .safari-toolbar .lights { width:58px; gap:5px; padding-left:7px; }
    .tab { min-width:0; }
  }
  @container toolbar (max-width:230px) {
    .safari-toolbar .history, .browser-toolbar > button[aria-label=Reload], .tab > :first-child, .safari-address button { display:none; }
  }
`;
