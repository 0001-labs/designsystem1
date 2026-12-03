// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import type { Flair } from './ds-flair';

let frames: FrameRequestCallback[] = [];
let clock = 0;
let reduced = false;

const run = (count: number) => {
  for (let index = 0; index < count && frames.length; index++) {
    clock += 1000 / 60;
    const due = frames;
    frames = [];
    for (const frame of due) frame(clock);
  }
};

async function mount(markup: string): Promise<Flair> {
  await import('./ds-flair');
  document.body.innerHTML = markup;
  const flair = document.querySelector('ds-flair') as Flair;
  await new Promise(resolve => setTimeout(resolve));
  await flair.updateComplete;
  return flair;
}

const letters = (flair: Flair) => Array.from(flair.shadowRoot!.querySelectorAll<HTMLElement>('.letter'));

beforeEach(() => {
  frames = [];
  clock = 0;
  reduced = false;
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal('cancelAnimationFrame', () => { frames = []; });
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private readonly seen: (entries: { isIntersecting: boolean }[]) => void) {}
    observe() { queueMicrotask(() => this.seen([{ isIntersecting: true }])); }
    disconnect() {}
  });
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ds-flair', () => {
  it('keeps the words as text and draws each letter apart from them', async () => {
    const flair = await mount('<ds-flair type="squash">Good day</ds-flair>');
    expect(flair.textContent).toBe('Good day');
    expect(letters(flair).map(letter => letter.textContent)).toEqual(['G', 'o', 'o', 'd', 'd', 'a', 'y']);
    expect(flair.shadowRoot!.querySelector('.letters')!.getAttribute('aria-hidden')).toBe('true');
    expect(flair.shadowRoot!.querySelector('slot')).not.toBeNull();
  });

  it('drops the letters and leaves them as plain text once they rest', async () => {
    const flair = await mount('<ds-flair>Hi</ds-flair>');
    await Promise.resolve();
    expect(flair.hasAttribute('data-waiting')).toBe(false);
    expect(letters(flair)[0]!.style.transform).toContain('translate3d');
    expect(letters(flair)[0]!.style.opacity).toBe('0.000');
    run(600);
    expect(frames).toEqual([]);
    for (const letter of letters(flair)) expect([letter.style.transform, letter.style.opacity]).toEqual(['', '']);
  });

  it('moves by the parts it is given and keeps a wave going', async () => {
    const flair = await mount('<ds-flair motion="wave sway, point lift">Hey</ds-flair>');
    await Promise.resolve();
    run(90);
    expect(frames.length).toBe(1);
    expect(letters(flair).every(letter => /rotate\(-?0\.\d*[1-9]/.test(letter.style.transform))).toBe(true);
  });

  it('makes the same piece from the same seed', async () => {
    const shown = async () => {
      const flair = await mount('<ds-flair seed="7">Hello</ds-flair>');
      await Promise.resolve();
      run(20);
      return letters(flair).map(letter => letter.style.transform);
    };
    const first = await shown();
    frames = [];
    clock = 0;
    expect(await shown()).toEqual(first);
    expect(first.some(Boolean)).toBe(true);
  });

  it('piles the letters loose in the box and stops once they rest', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.localName === 'ds-flair') return { left: 0, top: 0, width: 300, height: 200 } as DOMRect;
      return { left: 20 + Array.from(this.parentElement!.children).indexOf(this) * 40, top: 0, width: 30, height: 60 } as DOMRect;
    });
    const flair = await mount('<ds-flair type="pile">Hi</ds-flair>');
    expect(flair.hasAttribute('data-loose')).toBe(true);
    run(1200);
    expect(frames).toEqual([]);
    for (const letter of letters(flair)) expect(Number(/translate3d\([^,]+, ([\d.-]+)px/.exec(letter.style.transform)![1])).toBeGreaterThan(100);
  });

  it('gives the letters their colours in turn', async () => {
    const flair = await mount('<ds-flair type="wave" colors="red, blue">Hey</ds-flair>');
    expect(letters(flair).map(letter => letter.style.color)).toEqual(['red', 'blue', 'red']);
  });

  it('stays still with reduced motion', async () => {
    reduced = true;
    const flair = await mount('<ds-flair>Hi</ds-flair>');
    await Promise.resolve();
    expect(flair.hasAttribute('data-waiting')).toBe(false);
    expect(frames).toEqual([]);
    for (const letter of letters(flair)) expect(letter.style.transform).toBe('');
  });
});

describe('ds-flair-grid', () => {
  const pens = () => ({ setTransform: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn(), rotate: vi.fn(), beginPath: vi.fn(), arc: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), fill: vi.fn() });
  let draw = pens();
  const grid = async (markup: string) => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return (this.localName === 'ds-flair-grid' ? { left: 0, top: 0, width: 300, height: 100 } : { left: 0, top: 0, width: 20, height: 0 }) as DOMRect;
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => draw as unknown as CanvasRenderingContext2D);
    await import('./ds-flair-grid');
    document.body.innerHTML = markup;
    const element = document.querySelector('ds-flair-grid')!;
    await new Promise(resolve => setTimeout(resolve));
    await element.updateComplete;
    return element;
  };

  beforeEach(() => {
    draw = pens();
  });

  it('draws whole squares across its box and stays out of what is read aloud', async () => {
    const element = await grid('<ds-flair-grid type="grow" colors="red, blue"></ds-flair-grid>');
    expect(element.getAttribute('aria-hidden')).toBe('true');
    expect(element.shadowRoot!.querySelector('canvas')!.width).toBe(300);
    run(120);
    expect(frames.length).toBe(1);
    expect(draw.fillRect.mock.calls.length).toBeGreaterThan(0);
    for (const [left, top, width, height] of draw.fillRect.mock.calls) {
      expect(left % 20).toBe(0);
      expect(top % 20).toBe(0);
      expect([width, height]).toEqual([19, 19]);
      expect(left).toBeLessThan(300);
      expect(top).toBeLessThan(100);
    }
  });

  it('draws tiles as two arcs a square', async () => {
    await grid('<ds-flair-grid type="tiles"></ds-flair-grid>');
    run(2);
    expect(draw.arc.mock.calls.length % (15 * 5 * 2)).toBe(0);
    expect(draw.arc.mock.calls.length).toBeGreaterThan(0);
    expect(draw.fillRect.mock.calls.length).toBe(0);
  });

  it('draws the mark it is given in place of the square', async () => {
    await grid('<ds-flair-grid type="life" mark="dot"></ds-flair-grid>');
    run(30);
    expect(draw.fill.mock.calls.length).toBeGreaterThan(0);
    expect(draw.arc.mock.calls.length).toBe(draw.fill.mock.calls.length);
    expect(draw.fillRect.mock.calls.length).toBe(0);
  });

  it('draws one still picture with reduced motion', async () => {
    reduced = true;
    await grid('<ds-flair-grid type="life"></ds-flair-grid>');
    expect(frames).toEqual([]);
    expect(draw.fillRect.mock.calls.length).toBeGreaterThan(0);
  });
});
