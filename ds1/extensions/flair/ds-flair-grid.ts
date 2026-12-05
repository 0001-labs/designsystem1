// @idv1 owns DS cofpCq
import { LitElement, css, html } from 'lit';
import { define } from '../../1-root/define';
import { FIELD_STEP, createField, fieldRecipe, type Field, type Recipe } from './field';
import { MARK } from './marks';
import { seeded } from './seed';
import { Ticker, still, watch } from './ticker';

type Ink = { colour: string; strength: number };

const SHADES = [1, 0.55, 0.3, 0.75];
const INK_LIFE = 60;

export class FlairGrid extends LitElement {
  static properties = { type: { reflect: true }, rule: {}, mark: {}, shape: {}, law: {}, seed: {}, colors: {} };
  declare type: string;
  declare rule: string;
  declare mark: string;
  declare shape: string;
  declare law: string;
  declare seed: string;
  declare colors: string;

  static styles = css`
    :host {
      display: block;
      position: relative;
      block-size: var(--ds-flair-height, calc(var(--ds-unit, calc(20px * var(--ds-sf, 1))) * 10));
      overflow: hidden;
      touch-action: pan-y;
    }
    canvas { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
    .square, .ink { position: absolute; visibility: hidden; block-size: 0; }
    .square { inline-size: var(--ds-flair-square, var(--ds-unit, calc(20px * var(--ds-sf, 1)))); }
  `;

  private field?: Field;
  private recipe?: Recipe;
  private made = '';
  private square = 20;
  private inks: Ink[] = [];
  private inked = 0;
  private at = -1;
  private visible = false;
  private unwatch?: () => void;
  private box?: ResizeObserver;
  private readonly ticker = new Ticker(FIELD_STEP, () => {
    this.field?.step();
    return true;
  }, () => this.paint());

  constructor() {
    super();
    this.type = this.rule = this.mark = this.shape = this.law = this.seed = this.colors = '';
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('aria-hidden')) this.setAttribute('aria-hidden', 'true');
    this.addEventListener('pointermove', this.onMove);
    this.addEventListener('pointerdown', this.onDown);
    this.addEventListener('pointerleave', this.onLeave);
    this.unwatch = watch(this, visible => this.seen(visible));
    if (typeof ResizeObserver === 'function') {
      this.box = new ResizeObserver(() => this.layout());
      this.box.observe(this);
    }
  }

  disconnectedCallback() {
    this.removeEventListener('pointermove', this.onMove);
    this.removeEventListener('pointerdown', this.onDown);
    this.removeEventListener('pointerleave', this.onLeave);
    this.unwatch?.();
    this.box?.disconnect();
    this.ticker.sleep();
    super.disconnectedCallback();
  }

  render() {
    return html`<canvas></canvas><span class="square"></span><span class="ink"></span>`;
  }

  protected updated() {
    this.inked = 0;
    this.layout();
  }

  private seen(visible: boolean) {
    this.visible = visible;
    if (!visible) this.ticker.sleep();
    else if (this.field && !still()) this.ticker.wake();
  }

  private layout() {
    const canvas = this.renderRoot?.querySelector('canvas');
    if (!canvas) return;
    const host = this.getBoundingClientRect();
    if (!host.width || !host.height) return;
    const square = this.renderRoot.querySelector('.square')!.getBoundingClientRect().width || 20;
    const columns = Math.max(1, Math.floor(host.width / square + 0.01));
    const rows = Math.max(1, Math.floor(host.height / square + 0.01));
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(host.width * scale);
    canvas.height = Math.round(host.height * scale);
    this.square = square;
    const random = seeded(this.seed);
    const recipe = fieldRecipe(this, this.seed ? random : undefined);
    const made = `${JSON.stringify(recipe)} ${this.seed}`;
    if (!this.field || this.made !== made || this.field.columns !== columns || this.field.rows !== rows) {
      this.field = createField(recipe, columns, rows, random);
      this.recipe = recipe;
      this.made = made;
      this.at = -1;
      if (still()) for (let step = 0; step < 120; step++) this.field.step();
    }
    this.paint();
    if (this.visible && !still()) this.ticker.wake();
  }

  private where(event: PointerEvent): [number, number] {
    const host = this.getBoundingClientRect();
    return [Math.floor((event.clientX - host.left) / this.square), Math.floor((event.clientY - host.top) / this.square)];
  }

  private onMove = (event: PointerEvent) => {
    if (!this.field || still()) return;
    const [column, row] = this.where(event);
    const at = row * this.field.columns + column;
    if (at === this.at) return;
    this.at = at;
    this.field.touch(column, row);
  };

  private onDown = (event: PointerEvent) => {
    this.at = -1;
    this.onMove(event);
  };

  private onLeave = () => {
    this.at = -1;
  };

  private ink(): Ink[] {
    if (this.inked-- > 0) return this.inks;
    this.inked = INK_LIFE;
    const probe = this.renderRoot.querySelector<HTMLElement>('.ink')!;
    const named = this.colors.split(',').map(colour => colour.trim()).filter(Boolean);
    const read = (colour: string) => {
      probe.style.color = colour;
      return getComputedStyle(probe).color || colour;
    };
    this.inks = named.length
      ? named.map(colour => ({ colour: read(colour), strength: 1 }))
      : SHADES.map(strength => ({ colour: getComputedStyle(this).color || '#000', strength }));
    return this.inks;
  }

  private paint() {
    const field = this.field;
    const canvas = this.renderRoot?.querySelector('canvas');
    const pen = canvas?.getContext('2d');
    if (!field || !this.recipe || !canvas || !pen) return;
    const inks = this.ink();
    const scale = window.devicePixelRatio || 1;
    const side = this.square * scale;
    const line = Math.max(1, Math.round(scale));
    const mark = MARK[this.recipe.mark];
    const snapped = this.recipe.mark === 'square';
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.lineWidth = Math.max(line, side / 10);
    pen.lineCap = 'round';
    for (let index = 0; index < field.levels.length; index++) {
      const level = field.levels[index]!;
      if (level < 0.02) continue;
      const column = index % field.columns;
      const row = (index - column) / field.columns;
      const ink = inks[field.tones[index]! % inks.length]!;
      const turn = field.turns[index]!;
      pen.globalAlpha = (mark.fades ? Math.min(1, level) : 1) * ink.strength;
      pen.fillStyle = pen.strokeStyle = ink.colour;
      if (snapped && turn % 1 === 0) {
        const left = Math.round(column * side);
        const top = Math.round(row * side);
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.fillRect(left, top, Math.round((column + 1) * side) - left - line, Math.round((row + 1) * side) - top - line);
        continue;
      }
      pen.setTransform(1, 0, 0, 1, (column + 0.5) * side, (row + 0.5) * side);
      mark.draw(pen, side, level, turn);
    }
  }
}

define('ds-flair-grid', FlairGrid);
declare global { interface HTMLElementTagNameMap { 'ds-flair-grid': FlairGrid; } }
