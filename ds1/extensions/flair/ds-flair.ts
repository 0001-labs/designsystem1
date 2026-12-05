// @idv1 owns DS cojCqV
import { LitElement, css, html } from 'lit';
import { define } from '../../1-root/define';
import { Ticker, still, watch } from './ticker';
import { seeded } from './seed';
import {
  PILE_CALM_STEPS, STEP, drivePart, flairRecipe, kick, lettersOf, pileBody, pileCalm, pileStep, poseOf, ranksOf, springsFor, toss, transformOf,
  type Body, type Part, type Pen, type Springs,
} from './motion';

type Point = { x: number; y: number };

export class Flair extends LitElement {
  static properties = { type: { reflect: true }, motion: {}, order: {}, seed: {}, colors: {}, words: { state: true } };
  declare type: string;
  declare motion: string;
  declare order: string;
  declare seed: string;
  declare colors: string;
  declare words: string[][];

  static styles = css`
    :host { display: inline-block; position: relative; }
    :host([type=pile]) {
      display: block;
      block-size: var(--ds-flair-height, calc(var(--ds-unit, calc(20px * var(--ds-sf, 1))) * 10));
      overflow: hidden;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
    }
    slot { display: block; position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .word { display: inline-block; white-space: nowrap; }
    .letter { display: inline-block; white-space: pre; transform-origin: 50% var(--flair-baseline, 80%); }
    .probe { display: inline-block; inline-size: 0; block-size: 0; }
    :host([data-waiting]) .letter { opacity: 0; }
    :host([data-loose]) .letter { position: absolute; inset-block-start: 0; left: 0; transform-origin: 50% 50%; }
    .letters[data-moving] .letter { will-change: transform; }
  `;

  private letters: HTMLElement[] = [];
  private parts: Part[] | 'pile' = [];
  private springs: Springs[] = [];
  private ranks: Float32Array = new Float32Array(0);
  private bias: Float32Array = new Float32Array(0);
  private away: Float32Array = new Float32Array(0);
  private reacts = false;
  private bodies: Body[] = [];
  private sizes: Point[] = [];
  private centres: Point[] | null = null;
  private pen: Pen = { width: 0, height: 0 };
  private pointer: Point | null = null;
  private pressed = false;
  private over = -1;
  private em = 16;
  private time = 0;
  private calm = 0;
  private visible = false;
  private started = false;
  private unwatch?: () => void;
  private text?: MutationObserver;
  private readonly ticker = new Ticker(STEP, () => this.advance(), () => this.paint(), () => this.renderRoot?.querySelector('.letters')?.removeAttribute('data-moving'));
  private box?: ResizeObserver;

  constructor() {
    super();
    this.type = this.motion = this.order = this.seed = this.colors = '';
    this.words = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this.read();
    this.text = new MutationObserver(this.read);
    this.text.observe(this, { childList: true, characterData: true, subtree: true });
    this.addEventListener('pointermove', this.onMove);
    this.addEventListener('pointerdown', this.onDown);
    this.addEventListener('pointerup', this.onUp);
    this.addEventListener('pointerleave', this.onLeave);
    this.addEventListener('pointercancel', this.onLeave);
    this.unwatch = watch(this, visible => this.seen(visible));
    if (typeof ResizeObserver === 'function') {
      this.box = new ResizeObserver(() => this.resized());
      this.box.observe(this);
    }
  }

  disconnectedCallback() {
    this.removeEventListener('pointermove', this.onMove);
    this.removeEventListener('pointerdown', this.onDown);
    this.removeEventListener('pointerup', this.onUp);
    this.removeEventListener('pointerleave', this.onLeave);
    this.removeEventListener('pointercancel', this.onLeave);
    this.text?.disconnect();
    this.unwatch?.();
    this.box?.disconnect();
    this.sleep();
    super.disconnectedCallback();
  }

  render() {
    return html`<slot></slot><span class="letters" aria-hidden="true">${this.words.map((word, index) => html`${index ? ' ' : ''}<span class="word">${word.map(letter => html`<span class="letter">${letter}</span>`)}${index ? '' : html`<span class="probe"></span>`}</span>`)}</span>`;
  }

  protected updated(changed: Map<string, unknown>) {
    const remade = ['words', 'type', 'motion', 'order', 'seed'].some(name => changed.has(name));
    if (!remade && !changed.has('colors')) return;
    this.letters = Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.letter'));
    const colours = this.colors.split(',').map(colour => colour.trim()).filter(Boolean);
    this.letters.forEach((letter, index) => {
      letter.style.color = colours.length ? colours[index % colours.length]! : '';
    });
    if (remade) this.reset();
  }

  private read = () => {
    const words = lettersOf(this.textContent ?? '');
    if (JSON.stringify(words) !== JSON.stringify(this.words)) this.words = words;
  };

  private reset() {
    this.sleep();
    this.started = false;
    this.centres = null;
    this.pointer = null;
    this.over = -1;
    this.time = 0;
    this.removeAttribute('data-loose');
    for (const letter of this.letters) letter.style.transform = letter.style.opacity = '';
    const count = this.letters.length;
    const random = seeded(this.seed);
    const recipe = flairRecipe(this, this.seed ? random : undefined);
    this.parts = recipe.parts;
    this.ranks = ranksOf(recipe.order, count, random);
    this.bias = Float32Array.from({ length: count }, () => random() * 2 - 1);
    this.away = new Float32Array(count);
    this.springs = recipe.parts === 'pile' ? [] : recipe.parts.map(part => springsFor(part, count));
    this.reacts = recipe.parts === 'pile' || recipe.parts.some(part => part.drive === 'point' || part.drive === 'touch');
    this.toggleAttribute('data-waiting', !still() && recipe.parts !== 'pile' && recipe.parts.some(part => part.drive === 'enter'));
    if (!still() && this.visible) this.start();
  }

  private seen(visible: boolean) {
    this.visible = visible;
    if (!visible) return this.sleep();
    if (still()) return;
    if (this.started) this.wake();
    else this.start();
  }

  private start() {
    if (this.started || !this.letters.length) return;
    if (document.fonts?.status === 'loading') {
      void document.fonts.ready.then(() => { if (this.visible && this.isConnected) this.start(); });
      return;
    }
    this.started = true;
    this.em = parseFloat(getComputedStyle(this).fontSize) || 16;
    const first = this.letters[0]!.getBoundingClientRect();
    const probe = this.renderRoot.querySelector('.probe')?.getBoundingClientRect();
    if (probe && first.height) this.style.setProperty('--flair-baseline', `${probe.top - first.top}px`);
    if (this.parts === 'pile') {
      const host = this.getBoundingClientRect();
      const rects = this.letters.map(letter => letter.getBoundingClientRect());
      this.pen = { width: host.width, height: host.height };
      this.sizes = rects.map(rect => ({ x: rect.width, y: rect.height }));
      this.bodies = rects.map(rect => pileBody(rect.left - host.left + rect.width / 2, rect.top - host.top + rect.height / 2, rect.width, this.em));
      this.calm = 0;
      this.setAttribute('data-loose', '');
    }
    this.paint();
    this.removeAttribute('data-waiting');
    this.wake();
  }

  private resized() {
    this.centres = null;
    if (this.parts !== 'pile' || !this.started) return;
    const host = this.getBoundingClientRect();
    this.pen = { ...this.pen, width: host.width, height: host.height };
    this.calm = 0;
    this.wake();
  }

  private place(event: PointerEvent): Point {
    const host = this.getBoundingClientRect();
    return { x: event.clientX - host.left, y: event.clientY - host.top };
  }

  private onMove = (event: PointerEvent) => {
    if (!this.started || !this.reacts) return;
    this.pointer = this.place(event);
    if (this.parts === 'pile') this.calm = 0;
    else {
      const index = this.letters.indexOf(event.composedPath().find(node => node instanceof HTMLElement && node.classList.contains('letter')) as HTMLElement);
      if (index !== this.over) {
        this.over = index;
        this.parts.forEach((part, at) => {
          if (part.drive === 'touch') kick(part, this.springs[at]!, index, this.pressed);
        });
      }
    }
    this.wake();
  };

  private onDown = (event: PointerEvent) => {
    if (!this.started) return;
    this.pressed = true;
    this.over = -1;
    if (this.parts === 'pile') {
      toss(this.bodies, this.em);
      this.calm = 0;
      this.wake();
    } else this.onMove(event);
  };

  private onUp = () => {
    this.pressed = false;
    if (this.started && this.reacts) this.wake();
  };

  private onLeave = () => {
    this.pressed = false;
    this.pointer = null;
    this.over = -1;
    if (this.started && this.reacts) this.wake();
  };

  private wake() {
    if (!this.visible || !this.started) return;
    this.renderRoot.querySelector('.letters')?.setAttribute('data-moving', '');
    this.ticker.wake();
  }

  private sleep() {
    this.ticker.sleep();
  }

  private advance(): boolean {
    if (this.parts === 'pile') {
      this.pen.pointer = this.pointer ? { ...this.pointer, r: this.em * 0.6 } : undefined;
      this.calm = pileCalm(pileStep(this.bodies, this.pen, this.em), this.em) ? this.calm + 1 : 0;
      return this.calm < PILE_CALM_STEPS;
    }
    this.time += STEP;
    const pointer = this.pointer;
    if (pointer) {
      this.centres ??= this.measure();
      this.centres.forEach((centre, index) => {
        this.away[index] = Math.hypot(centre.x - pointer.x, (centre.y - pointer.y) * 0.6);
      });
    }
    const moment = { time: this.time, em: this.em, ranks: this.ranks, away: pointer ? this.away : null, pressed: this.pressed };
    let moving = false;
    this.parts.forEach((part, at) => {
      if (drivePart(part, this.springs[at]!, moment)) moving = true;
    });
    return moving;
  }

  private measure(): Point[] {
    return this.letters.map(letter => ({ x: letter.offsetLeft + letter.offsetWidth / 2, y: letter.offsetTop + letter.offsetHeight / 2 }));
  }

  private paint() {
    const parts = this.parts;
    this.letters.forEach((letter, index) => {
      if (parts === 'pile') {
        const body = this.bodies[index];
        const size = this.sizes[index];
        if (body && size) letter.style.transform = `translate3d(${(body.x - size.x / 2).toFixed(2)}px, ${(body.y - size.y / 2).toFixed(2)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
        return;
      }
      const pose = poseOf(parts, this.springs, index, this.em, this.bias[index]!);
      letter.style.transform = transformOf(pose);
      letter.style.opacity = pose.fade < 0.999 ? pose.fade.toFixed(3) : '';
    });
  }
}

define('ds-flair', Flair);
declare global { interface HTMLElementTagNameMap { 'ds-flair': Flair; } }
