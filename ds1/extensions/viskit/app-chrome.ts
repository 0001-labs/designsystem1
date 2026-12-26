import { LitElement, css, html, nothing, type CSSResult, type PropertyValues, type TemplateResult } from 'lit';
import { instagramFrame, instagramFrameStyles } from './instagram-frame';
import { isPhoneChat, isWorkspace, workspaceFrame, workspaceFrameStyles, type WorkspaceKind } from './workspace-frame';
import { define } from '../../1-root/define';
import { adoptSheet } from '../../1-root/adopt-sheet';
import '../../2-core/ds-icon';
import { browserStyles } from './browser-styles';
import { mobileChromeStyles, cellularSignal } from './mobile-chrome';
import { isSocial, type SocialKind } from './social-kinds';

export type AppChromeKind = 'macos' | 'macos-compact' | 'ios' | 'ipados' | 'safari' | 'chrome' | 'chrome-android' | 'edge' | 'safari-ios' | 'apple-mail' | 'instagram' | SocialKind | WorkspaceKind;

interface Overlay { styles: CSSResult; draw: (chrome: DsAppChrome) => TemplateResult }
const action = (chrome: DsAppChrome) => (name: string) => chrome.dispatchEvent(new CustomEvent('chrome-action', { detail: { action: name }, bubbles: true, composed: true }));
const workspace = () => import('./workspace').then((module): Overlay => ({ styles: module.workspaceStyles, draw: (c) => module.workspace({
  assetBase: c.assetBase, kind: c.kind as WorkspaceKind, label: c.label, address: c.address, username: c.username, prompt: c.prompt, reply: c.reply, model: c.model,
  items: c.items.split(',').map(item => item.trim()).filter(Boolean), project: c.project, pageTitle: c.pageTitle, stageSize: c.stageSize, lights: () => c.lights(),
}) }));
const chatOptions = (c: DsAppChrome) => ({
  assetBase: c.assetBase, kind: c.kind, label: c.label, username: c.username, greeting: c.greeting, prompt: c.prompt, draft: c.draft, tool: c.tool, reply: c.reply, model: c.model, project: c.project,
  items: c.items.split(',').map(item => item.trim()).filter(Boolean), busy: c.busy, app: c.app, lights: () => c.lights(),
});
const chat = () => import('./chat').then((module): Overlay => ({ styles: module.chatStyles, draw: (c) => module.chat(chatOptions(c)) }));
const phoneChat = () => import('./phone-chat').then((module): Overlay => ({ styles: module.phoneChatStyles, draw: (c) => module.phoneChat(chatOptions(c)) }));
const social = () => import('./social').then((module): Overlay => ({ styles: module.socialStyles, draw: (c) => module.social({
  kind: c.kind as SocialKind, interactive: c.interactive, username: c.username, handle: c.handle, recipient: c.recipient, byline: c.byline,
  avatar: c.avatar, recipientAvatar: c.recipientAvatar, caption: c.caption, posted: c.posted || c.time, verified: c.verified,
  likes: c.likes, comments: c.comments, reposts: c.reposts, views: c.views, action: action(c),
}) }));
const overlays: Partial<Record<AppChromeKind, () => Promise<Overlay>>> = {
  'apple-mail': () => import('./apple-mail').then((module): Overlay => ({ styles: module.mailStyles, draw: (c) => module.mail(c, action(c)) })),
  instagram: () => import('./instagram').then((module): Overlay => ({ styles: module.instagramStyles, draw: (c) => module.instagram({ interactive: c.interactive, username: c.username, caption: c.caption, avatar: c.avatar, verified: c.verified, likes: c.likes, comments: c.comments, reposts: c.reposts, shares: c.shares, progress: c.progress, action: action(c) }) })),
  figma: workspace, codex: workspace, claude: workspace, 'claude-chat': chat, chatgpt: chat, 'codex-chat': chat, 'chatgpt-web': chat,
  'linkedin-message': social, 'instagram-message': social, 'facebook-message': social, 'x-post': social,
};
function displayAddress(href: string) {
  if (!href) return '';
  try {
    const url = new URL(href);
    return /^https?:$/.test(url.protocol) ? url.host + (url.pathname === '/' ? '' : url.pathname) : '';
  } catch { return ''; }
}
export class DsAppChrome extends LitElement {
  static properties = {
    subject: {}, lang: { reflect: true }, username: {}, handle: {}, recipient: {}, byline: {}, posted: {}, views: {}, recipientAvatar: {attribute:'recipient-avatar'}, caption: {}, avatar: {}, verified: {type:Boolean}, likes: {}, comments: {}, reposts: {}, shares: {}, progress: {type:Number},
    kind: { reflect: true }, appearance: { reflect: true }, time: {}, address: {}, label: {}, href: {},
    network: {}, battery: {type:Number}, dualSim: {type:Boolean,attribute:'dual-sim'},
    favicon: {}, backAvailable: {type:Boolean, attribute:'back-available'}, forwardAvailable: {type:Boolean, attribute:'forward-available'},
    assetBase: { attribute: 'asset-base' }, interactive: { type: Boolean, reflect: true },
    prompt: {}, reply: {}, model: {}, items: {}, project: {}, pageTitle: {attribute:'page-title'}, stageSize: { state: true },
    greeting: {}, draft: {}, tool: {}, busy: {type:Boolean}, app: {type:Boolean}, phone: {type:Boolean, reflect:true},
  };
  declare subject: string;
  declare username:string; declare handle:string; declare recipient:string; declare byline:string; declare posted:string; declare views:string; declare recipientAvatar:string; declare caption:string; declare avatar:string; declare verified:boolean; declare likes:string; declare comments:string; declare reposts:string; declare shares:string; declare progress:number;
  declare kind: AppChromeKind;
  declare appearance: string;
  declare time: string;
  declare address: string;
  declare label: string;
  declare href: string;
  declare assetBase: string;
  declare interactive: boolean;
  declare favicon: string;
  declare network: string;
  declare battery: number;
  declare dualSim: boolean;
  declare backAvailable: boolean;
  declare forwardAvailable: boolean;
  declare prompt: string; declare reply: string; declare model: string; declare items: string; declare project: string; declare pageTitle: string;
  declare stageSize: { width: number; height: number } | null;
  declare greeting: string; declare draft: string; declare tool: string; declare busy: boolean; declare app: boolean; declare phone: boolean;
  constructor(){super();this.subject='';this.username='account';this.handle='account';this.recipient='';this.byline='';this.posted='';this.views='';this.recipientAvatar='';this.caption='';this.avatar='';this.verified=false;this.likes='';this.comments='';this.reposts='';this.shares='';this.progress=0;this.kind='macos';this.appearance='light';this.time='00:01';this.address='';this.label='Application';this.href='';this.assetBase='';this.interactive=false;this.favicon='';this.network='4G';this.battery=80;this.dualSim=false;this.backAvailable=true;this.forwardAvailable=false;this.prompt='';this.reply='';this.model='';this.items='';this.project='';this.pageTitle='';this.stageSize=null;this.greeting='';this.draft='';this.tool='';this.busy=false;this.app=false;this.phone=false;}
  static styles = [css`
    :host { display:block; color:#202124; background:#f4f4f4; font-family:"Inter Arrows", -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; font-size:13px; --chrome-line:#d6d6d6; --chrome-field:#fff; --chrome-selected:#fff; }
    :host([appearance=dark]) { color:#efefef; background:#292a2d; --chrome-line:#444; --chrome-field:#202124; --chrome-selected:#35363a; }
    :host([kind=apple-mail]) { height:100%; }
    :host([kind=linkedin-message]), :host([kind=instagram-message]), :host([kind=facebook-message]), :host([kind=x-post]) { height:100%; background:#fff; } :host([kind=linkedin-message][appearance=dark]) { background:#1b1f23; } :host([kind=instagram-message][appearance=dark]), :host([kind=facebook-message][appearance=dark]), :host([kind=x-post][appearance=dark]) { background:#000; }
    * { box-sizing:border-box; } button { font:inherit; color:inherit; border:0; background:none; padding:0; display:grid; place-items:center; width:28px; height:28px; border-radius:5px; }
    button:focus-visible { outline:2px solid #1677ff; outline-offset:1px; } button:enabled:hover { background:color-mix(in srgb,currentColor 10%,transparent); }
    button:disabled { opacity:1; } svg { width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round; }
    .lights { display:flex; align-items:center; gap:8px; width:72px; flex:none; padding-left:12px; }
    .lights button { width:12px; height:12px; border:1px solid #0002; border-radius:50%; background:#ff5f57; }
    .lights button:nth-child(2) { background:#febc2e; } .lights button:nth-child(3) { background:#28c840; }
    .lights svg { --chrome-icon-size:8px; opacity:0; width:8px; height:8px; stroke:#333; } :host([interactive]) .lights:hover svg { opacity:1; }
    .compact { --compact-scale:var(--ds-sf,1); height:calc(20px * var(--compact-scale)); position:relative; display:flex; justify-content:center; align-items:center; box-shadow:0 1px var(--chrome-line); background:var(--ds-window-chrome-background,#f4f4f4); color:var(--ds-window-chrome-color,#26251e); font:calc(14px * var(--compact-scale))/calc(20px * var(--compact-scale)) "Inter Arrows", var(--ds-typeface-regular,system-ui,sans-serif); }
    .compact .lights { position:absolute; left:calc(8px * var(--compact-scale)); top:0; width:auto; height:100%; padding:0; gap:calc(6px * var(--compact-scale)); }
    .compact .lights button { flex:none; width:calc(10px * var(--compact-scale)); height:calc(10px * var(--compact-scale)); border:0; background:color-mix(in srgb,currentColor 18%,transparent); }
    .compact .title { flex:initial; max-width:calc(100% - 120px * var(--compact-scale)); padding:0 calc(4px * var(--compact-scale)); font-weight:400; color:inherit; text-decoration:none; border-radius:calc(4px * var(--compact-scale)); }
    .compact a.title:hover { background:color-mix(in srgb,currentColor 8%,transparent); }
    .compact a.title:focus-visible { outline:none; text-decoration:underline solid currentColor 2px; text-underline-offset:2px; }
    :host([appearance=dark]) .compact { --ds-window-chrome-background:#292a2d; --ds-window-chrome-color:#efefef; }
    .native { height:38px; display:flex; align-items:center; border-bottom:1px solid var(--chrome-line); }
    .title { text-align:center; flex:1; padding-right:72px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font-weight:600; }
    .tabs { display:flex; align-items:center; height:38px; gap:8px; padding-right:8px; }
    .tab { align-self:end; height:30px; min-width:100px; width:220px; background:var(--chrome-selected); border-radius:10px 10px 0 0; display:flex; align-items:center; padding:0 12px; gap:8px; }
    .tab span { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .toolbar { min-height:42px; display:flex; align-items:center; gap:6px; padding:6px 10px; background:var(--chrome-selected); border-bottom:1px solid var(--chrome-line); }
    .address { min-width:0; flex:1; height:28px; padding:0 12px; display:flex; align-items:center; justify-content:center; gap:8px; background:var(--chrome-field); border:1px solid var(--chrome-line); border-radius:7px; }
    .address span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .status { height:62px; padding-top:3px; display:flex; align-items:center; justify-content:center; font-size:17.67px; font-weight:590; line-height:22px; background:var(--chrome-screen,#fff); color:var(--chrome-ink,#000); }
    :host([appearance=dark]) .status { background:var(--chrome-screen,#111); color:var(--chrome-ink,#fff); }
    .clock { flex:1; text-align:center; padding-left:10px; font-variant-numeric:tabular-nums; }
    .island-space { width:125px; flex:none; }
    .levels { flex:1; display:flex; justify-content:center; align-items:center; gap:8px; padding-right:10px; }
    .battery-art { position:relative; display:block; width:29.333px; height:13.667px; } .battery-art img { display:block; opacity:.3; } .battery-art .charge-art { position:absolute; inset:0; opacity:1; }
    .cellular { display:flex; align-items:end; gap:2.333px; height:15px; } .cellular i { display:block; width:3.333px; border-radius:4px; background:currentColor; }
    .cellular i:nth-child(1){height:6.333px}.cellular i:nth-child(2){height:8.67px}.cellular i:nth-child(3){height:11px}.cellular i:nth-child(4){height:13.667px}
    .battery-fallback { width:27px;height:13px;border:1px solid currentColor;border-radius:3px;padding:2px;position:relative; }.battery-fallback::before {content:"";display:block;height:100%;background:currentColor;border-radius:1px}.battery-fallback::after {content:"";position:absolute;right:-3px;top:3px;width:2px;height:5px;background:currentColor;border-radius:0 1px 1px 0}.wifi { width:19.333px; height:14.333px; }.battery { width:29.333px; height:13.667px; }
    :host([appearance=dark]) .levels img { filter:invert(1); }
    :host([kind=ipados]) .status { height:32px; font-size:13px; justify-content:space-between; padding:0 26px; }
    :host([kind=ipados]) .clock { flex:none; padding:0; } :host([kind=ipados]) .island-space { display:none; } :host([kind=ipados]) .levels { flex:none; padding:0; }
  `, browserStyles, mobileChromeStyles, instagramFrameStyles, workspaceFrameStyles];
  private drawIcon?: typeof import('./browser-icons').browserIcon;
  private overlay?: Overlay;
  private overlaySheet?: CSSStyleSheet;
  private overlayFor?: () => Promise<Overlay>;
  private overlayLoading?: Promise<void>;
  private stageObserver?: ResizeObserver;
  private observedStage?: Element | null;
  protected willUpdate(changed: PropertyValues<this>) {
    if (!changed.has('kind') && !changed.has('phone')) return;
    const load = this.phone && isPhoneChat(this.kind) ? phoneChat : overlays[this.kind];
    if (load === this.overlayFor) return;
    this.overlay = undefined; this.overlayFor = load; this.overlayLoading = undefined;
    if (!load) return;
    const loading: Promise<void> = this.overlayLoading = load().then((overlay) => {
      if (this.overlayFor !== load) return;
      this.overlaySheet = adoptSheet(this.renderRoot as ShadowRoot, overlay.styles.cssText, this.overlaySheet);
      this.overlay = overlay;
      this.requestUpdate();
    }).catch(() => {
      if (this.overlayLoading === loading) { this.overlayLoading = undefined; this.overlayFor = undefined; }
      this.dispatchEvent(new CustomEvent('chrome-error', { detail: { kind: this.kind }, bubbles: true, composed: true }));
    });
  }
  protected async getUpdateComplete(): Promise<boolean> {
    const settled = await super.getUpdateComplete();
    if (this.overlay || !this.overlayLoading) return settled;
    await this.overlayLoading;
    return super.getUpdateComplete();
  }
  disconnectedCallback() { super.disconnectedCallback(); this.stageObserver?.disconnect(); this.observedStage = undefined; }
  protected updated(changed: Map<string, unknown>) {
    this.observeStage();
    if (!changed.has('kind') && !changed.has('interactive')) return;
    if (this.kind === 'apple-mail' || this.kind === 'instagram' || isSocial(this.kind)) return;
    if (this.kind === 'ios' || this.kind === 'ipados') return;
    if ((this.kind === 'macos' || this.kind === 'macos-compact' || isWorkspace(this.kind)) && !this.interactive) return;
    void import('./browser-icons').then(async (icons) => {
      await icons.loadBrowserIcons(this.kind);
      this.drawIcon = icons.browserIcon;
      this.requestUpdate();
    }).catch(() => {
      this.dispatchEvent(new CustomEvent('chrome-error', { detail: { kind: this.kind }, bubbles: true, composed: true }));
    });
  }
  private observeStage() {
    const stage = this.kind === 'figma' ? this.renderRoot.querySelector('.ws-stage') : null;
    if (stage === this.observedStage) return;
    this.stageObserver?.disconnect(); this.observedStage = stage;
    if (!stage) { this.stageSize = null; return; }
    if (typeof ResizeObserver === 'undefined') return;
    this.stageObserver ??= new ResizeObserver(([entry]) => {
      const width = Math.round(entry!.contentRect.width), height = Math.round(entry!.contentRect.height);
      if (width !== this.stageSize?.width || height !== this.stageSize?.height) this.stageSize = width && height ? { width, height } : null;
    });
    this.stageObserver.observe(stage);
  }
  private icon(name: string) {
    return this.drawIcon?.(name, this.kind) ?? nothing;
  }
  private control(action: string, label: string, available = true) {
    return html`<button type="button" aria-label=${label} class=${available?'':'unavailable'} ?disabled=${!this.interactive || !available} tabindex=${this.interactive&&available?0:-1} @click=${()=>this.dispatchEvent(new CustomEvent('chrome-action',{detail:{action},bubbles:true,composed:true}))}>${this.icon(action)}</button>`;
  }
  lights() { return html`<div class="lights">${this.control('close','Close window')}${this.control('minimize','Minimize window')}${this.control('zoom','Zoom window')}</div>`; }
  render() {
    if(this.overlay) return this.overlay.draw(this);
    if(this.kind==='apple-mail') return html`<slot></slot>`;
    if(this.kind==='instagram') return instagramFrame();
    if(isWorkspace(this.kind)) return workspaceFrame(this.kind, this.lights());
    if(this.kind==='ios'||this.kind==='ipados') return html`<div class="status"><span class="clock">${this.time}</span><span class="island-space"></span><span class="levels">${this.dualSim ? cellularSignal(true) : html`<span class="cellular" role="img" aria-label="Full signal"><i></i><i></i><i></i><i></i></span>`}${this.network==='wifi' ? (this.assetBase ? html`<img class="wifi" alt="Wi-Fi" src=${this.assetBase+'status-wifi.svg'}>` : html`<ds-icon type="wifi" class="wifi" aria-label="Wi-Fi" style="--ds-icon-size:19px"></ds-icon>`) : html`<span class="network">${this.network}</span>`}${this.assetBase ? html`<span class="battery-art" role="img" aria-label=${`Battery ${Math.min(100,Math.max(0,this.battery))}%`}><img class="battery" alt="" src=${this.assetBase+'status-battery.svg'}><img class="battery charge-art" alt="" src=${this.assetBase+'status-battery.svg'} style=${`clip-path:inset(0 ${100-Math.min(100,Math.max(0,this.battery))}% 0 0)`}></span>` : html`<span class="battery-meter" role="img" aria-label=${`Battery ${Math.min(100,Math.max(0,this.battery))}%`} style=${`--battery-charge:${Math.min(100,Math.max(0,this.battery))}%`}><span class="charge"></span></span>`}</span></div>`;
    if(this.kind==='macos-compact') return html`<div class="compact">${this.lights()}${this.href?html`<a class="title" href=${this.href} target="_blank" rel="noopener noreferrer" title=${this.href}>${this.address || this.label}</a>`:html`<span class="title">${this.address || this.label}</span>`}</div>`;
    if(this.kind==='macos') return html`<div class="native">${this.lights()}<span class="title">${this.label}</span><slot name="controls"></slot></div>`;
    const address = this.address || displayAddress(this.href) || (this.label === 'Application' ? '' : this.label);
    if(this.kind==='chrome-android') return html`<div class="android">${this.control('home','Home')}<div class="address">${this.control('tune','Site information')}<span>${address}</span>${this.control('plus','New tab')}</div>${this.control('tabs','Tabs')}${this.control('more','Settings and more')}</div>`;
    if(this.kind==='safari-ios') return html`<div class="mobile">${this.control('back','Back',this.backAvailable)}<div class="address">${this.control('page-menu','Page menu')}<span>${address}</span>${this.control('reload','Reload')}</div>${this.control('tabs','Tabs')}</div>`;
    if(this.kind==='safari') return html`<div class="toolbar safari-toolbar">${this.lights()}<div class="safari-group sidebar-group">${this.control('sidebar','Sidebar')}${this.control('chevron-down','Tab groups')}</div><div class="safari-group history">${this.control('back','Back',this.backAvailable)}${this.control('forward','Forward',this.forwardAvailable)}</div><div class="address safari-address">${this.control('page-menu','Page menu')}<span>${this.favicon?html`<img class="favicon" src=${this.favicon} alt="">`:nothing}${address}</span>${this.control('reload','Reload')}</div><div class="safari-group safari-actions">${this.control('share','Share')}${this.control('plus','New tab')}${this.control('tabs','Tab overview')}</div></div>`;
    const edge=this.kind==='edge';
    return html`<div class="tabs">${this.lights()}${this.control('chevron-down','Search tabs')}<div class="tab">${this.favicon?html`<img class="favicon" src=${this.favicon} alt="">`:this.icon('globe')}<span>${this.label === 'Application' && address ? address : this.label}</span>${this.control('close-tab','Close tab')}</div>${this.control('plus','New tab')}</div><div class="toolbar browser-toolbar">${this.control('back','Back',this.backAvailable)}${!edge||this.forwardAvailable?this.control('forward','Forward',this.forwardAvailable):nothing}${this.control('reload','Reload')}<div class="address">${this.control(edge?'lock':'tune','Site information')}<span>${address}</span>${edge?this.control('reading','Reading mode'):nothing}${this.control('star',edge?'Add to favorites':'Bookmark this tab')}</div>${this.control(edge?'favorites':'extensions',edge?'Favorites':'Extensions')}${this.control('profile','Profile')}${this.control(edge?'more-horizontal':'more','Settings and more')}</div>`;
  }
}
define('ds-app-chrome', DsAppChrome);
declare global { interface HTMLElementTagNameMap { 'ds-app-chrome': DsAppChrome; } }
