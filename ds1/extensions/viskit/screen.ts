import { LitElement, css, html, unsafeCSS } from 'lit';
import { define } from '../../1-root/define';
import { watch } from '../flair/ticker';

const grain = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3"/></filter><rect width="128" height="128" filter="url(#n)"/></svg>')}")`;

export class DsScreen extends LitElement {
  static properties = { away: { type: Boolean, reflect: true } };
  declare away: boolean;
  private unwatch?: () => void;

  constructor() {
    super();
    this.away = true;
  }

  static styles = css`
    :host { display: block; position: relative; --d: var(--ds-screen-pixel, 1px); }
    @media (resolution >= 2x) { :host { --d: var(--ds-screen-pixel, .5px); } }
    .glass { position: absolute; inset: 0; pointer-events: none; overflow: clip; border-radius: inherit; opacity: var(--ds-screen-opacity, .5); }
    .glass > span { position: absolute; inset: 0; image-rendering: pixelated; background-repeat: repeat; }
    .pixels {
      background-image: linear-gradient(90deg, #0000 66.6%, #0000001f 0), linear-gradient(#0000 50%, #00000014 0);
      background-size: calc(3 * var(--d)) var(--d), var(--d) calc(2 * var(--d));
    }
    .band {
      bottom: -100%;
      background-image: linear-gradient(#0000 10%, #00000003 25%, #00000008 38%, #0000000c 50%, #00000008 62%, #00000003 75%, #0000 90%);
      background-size: 100% 50%;
      will-change: transform;
    }
    .grain { mix-blend-mode: overlay; background-image: ${unsafeCSS(grain)}; background-size: calc(128 * var(--d)) calc(128 * var(--d)); }
    @media (prefers-reduced-motion: no-preference) {
      .band { animation: band 8s linear infinite; }
      :host([away]) .band { animation-play-state: paused; }
    }
    @keyframes band { from { transform: translateY(-50%); } to { transform: none; } }
  `;

  connectedCallback() {
    super.connectedCallback();
    this.unwatch = watch(this, visible => { this.away = !visible; });
  }

  disconnectedCallback() {
    this.unwatch?.();
    super.disconnectedCallback();
  }

  render() {
    return html`<slot></slot><div class="glass" part="glass" aria-hidden="true"><span class="pixels"></span><span class="band"></span><span class="grain"></span></div>`;
  }
}

define('ds-screen', DsScreen);
declare global { interface HTMLElementTagNameMap { 'ds-screen': DsScreen; } }
