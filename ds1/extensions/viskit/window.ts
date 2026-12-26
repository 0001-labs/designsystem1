import { LitElement, css, html, unsafeCSS } from 'lit';
import { define } from '../../1-root/define';
import { PHONE_WIDTH, PHONE_WINDOW_RATIO, unreadable, WINDOW_RATIO } from '../../1-root/constraints/window-shape';
import './app-chrome';
import { isWorkspace } from './workspace-frame';
export function frameScale(available: {width: number; height: number}, content: {width: number; height: number}) {
  return content.width > 0 && content.height > 0 ? Math.max(0, Math.min(1, available.width / content.width, available.height / content.height)) : 1;
}

export class DsWindow extends LitElement {
  static properties = { viewportWidth:{type:Number,attribute:'viewport-width'}, viewportHeight:{type:Number,attribute:'viewport-height'}, assetBase:{attribute:'asset-base'}, frameless:{type:Boolean,reflect:true}, kind:{reflect:true}, appearance:{reflect:true}, label:{}, address:{}, href:{}, interactive:{type:Boolean}, favicon:{}, backAvailable:{type:Boolean,attribute:'back-available'}, forwardAvailable:{type:Boolean,attribute:'forward-available'}, username:{}, prompt:{}, reply:{}, model:{}, items:{}, project:{}, pageTitle:{attribute:'page-title'}, greeting:{}, draft:{}, tool:{}, busy:{type:Boolean}, app:{type:Boolean}, phone:{type:Boolean,reflect:true}, reflowed:{state:true} };
  declare private reflowed: boolean;
  declare viewportWidth?: number;
  declare viewportHeight?: number;
  declare assetBase?: string;
  private sizing?: ResizeObserver;
  private get sized() { return !this.frameless && !this.phone && (this.viewportWidth ?? 0) > 0 && (this.viewportHeight ?? 0) > 0; }
  private get fitted() { return this.sized && !this.reflowed; }
  private fit = () => {
    this.reflowed = this.sized && unreadable(this.ownerDocument.documentElement.clientWidth, this.clientWidth, this.viewportWidth!);
    const frame = this.renderRoot.querySelector<HTMLElement>('.frame');
    if (!frame || !this.fitted) return;
    const scale = frameScale({width:this.clientWidth, height:this.clientHeight}, {width:frame.offsetWidth, height:frame.offsetHeight});
    frame.style.setProperty('--ds-window-scale', String(scale));
  };
  protected updated() {
    this.toggleAttribute('data-fitted', this.fitted);
    if (!this.sized) { this.sizing?.disconnect(); this.sizing = undefined; return; }
    if (typeof ResizeObserver === 'undefined') { this.fit(); return; }
    if (!this.sizing && this.isConnected) {
      this.sizing = new ResizeObserver(this.fit);
      this.sizing.observe(this);
      this.sizing.observe(this.renderRoot.querySelector('.frame')!);
    }
  }
  connectedCallback() { super.connectedCallback(); if (this.sized) this.requestUpdate(); }
  disconnectedCallback() { this.sizing?.disconnect(); this.sizing = undefined; super.disconnectedCallback(); }
  declare frameless: boolean; declare kind: string; declare appearance: string; declare label: string; declare address: string; declare href: string; declare interactive: boolean; declare favicon: string; declare backAvailable: boolean; declare forwardAvailable: boolean; declare username: string; declare prompt: string; declare reply: string; declare model: string; declare items: string; declare project: string; declare pageTitle: string; declare greeting: string; declare draft: string; declare tool: string; declare busy: boolean; declare app: boolean; declare phone: boolean;
  constructor(){super();this.reflowed=false;this.frameless=false;this.kind='macos';this.appearance='light';this.label='Application';this.address='';this.href='';this.interactive=false;this.favicon='';this.backAvailable=true;this.forwardAvailable=false;this.username='account';this.prompt='';this.reply='';this.model='';this.items='';this.project='';this.pageTitle='';this.greeting='';this.draft='';this.tool='';this.busy=false;this.app=false;this.phone=false;}
  static styles=css`
    :host { display:flex; flex-direction:column; width:100%; min-width:0; height:var(--ds-window-height,auto); aspect-ratio:${unsafeCSS(WINDOW_RATIO)}; overflow:hidden; --frame-shadow:0 0 0 1px #0002,0 3px 9px #0001,0 16px 38px -8px #0003; border-radius:16px; background:var(--ds-window-paper,#fff); box-shadow:var(--frame-shadow); }
    :host([kind=chatgpt]), :host([kind=codex-chat]) { border-radius:18px; }
    :host([kind=chatgpt-web]) { border-radius:0; }
    .frame { display:contents; }
    :host([data-fitted]) { box-sizing:border-box; width:100%; height:100%; min-height:0; aspect-ratio:auto; justify-content:center; align-items:center; background:transparent; border:0; overflow:visible; box-shadow:none; }
    :host([data-fitted]) .frame { display:flex; flex:none; flex-direction:column; position:relative; overflow:clip; transform:scale(var(--ds-window-scale,0)); border-radius:inherit; box-shadow:var(--frame-shadow); background:var(--ds-window-paper,#fff); }
    :host([data-fitted]) .frame::after { content:''; position:absolute; inset:0; pointer-events:none; border-radius:inherit; box-shadow:inset 0 0 0 1px #ffffff24; }
    :host([data-fitted]) .viewport { flex:none; height:var(--content-height); }
    :host([data-fitted]) ds-app-chrome.workspace { flex:none; height:var(--content-height); }
    :host([kind=safari-ios]), :host([kind=safari-ios]) .frame { flex-direction:column-reverse; }
    :host([kind=safari-ios]) ds-app-chrome { padding-block:8px; }
    @media (max-width:${unsafeCSS(PHONE_WIDTH)}px) { :host { aspect-ratio:${unsafeCSS(PHONE_WINDOW_RATIO)}; } }
    :host([phone]) { aspect-ratio:auto; height:100%; border-radius:0; box-shadow:none; }
    :host([frameless]) { display:contents; }
    :host([frameless]) ds-app-chrome { display:none; }
    :host([frameless]) .viewport { display:contents; }
    :host([appearance=dark]) { --frame-shadow:0 0 0 1px #ffffff36,0 3px 9px #0002,0 16px 38px -8px #0005; --ds-window-paper:#1c1c1e; }
    :host([kind=macos-compact]) { border-radius:calc(10px * var(--ds-sf,1)); box-shadow:none; border:1px solid; border-color:color-mix(in srgb,var(--ds-text-color,#26251e) 10%,transparent); }
    ds-app-chrome { flex:none; } .viewport { position:relative; flex:1; min-height:0; overflow:hidden; }
    :host(:not([data-fitted]):not([frameless])) .viewport { overflow-y:auto; }
    ds-app-chrome.workspace { flex:1; min-height:0; } ds-app-chrome.workspace > .viewport { height:100%; }
    ::slotted(iframe) { display:block; width:100%; height:100%; border:0; }
  `;
  render(){
    const viewport=html`<div class="viewport" part="viewport"><slot></slot></div>`;
    const workspace=isWorkspace(this.kind);
    const chrome=html`<ds-app-chrome class=${workspace?'workspace':''} .kind=${this.kind} .assetBase=${this.assetBase ?? ''} .appearance=${this.appearance} .label=${this.label} .address=${this.address} .href=${this.href} .interactive=${this.interactive} .favicon=${this.favicon} .backAvailable=${this.backAvailable} .forwardAvailable=${this.forwardAvailable} .username=${this.username} .prompt=${this.prompt} .reply=${this.reply} .project=${this.project} .pageTitle=${this.pageTitle} .model=${this.model} .items=${this.items} .greeting=${this.greeting} .draft=${this.draft} .tool=${this.tool} .busy=${this.busy} .app=${this.app} .phone=${this.phone}>${workspace?html`${viewport}<slot name="tool-icon" slot="tool-icon"></slot>`:''}</ds-app-chrome>`;
    const size = this.fitted ? `width:${this.viewportWidth}px;--content-height:${this.viewportHeight}px` : '';
    return html`<div class="frame" style=${size} part="frame">${chrome}${workspace ? '' : viewport}</div>`;
  }
}
define('ds-window',DsWindow);
declare global { interface HTMLElementTagNameMap { 'ds-window': DsWindow; } }
