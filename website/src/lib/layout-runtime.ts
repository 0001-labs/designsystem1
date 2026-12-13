import './example-preferences';
import { loadComponents } from './doc-elements';
import type { GridLineChart } from '../../../ds1/2-core/ds-chart';

const { startScaling } = await import('../../../ds1/1-root/scaling');
const { setScalingConfig } = await import('../../../ds1/1-root/device');
setScalingConfig({ desktop: 'aligned' });
const { configureI18n, setLanguage } = await import('../../../ds1/1-root/i18n');
configureI18n({ languages: ['en', 'da', 'ja'], sharedWords: true, ...(document.documentElement.lang === 'en' ? {} : { langTarget: false as const }) });
setLanguage('en');

type Layer = 2 | 3 | 4;
const NAMES: Record<Layer, string> = { 2: 'Core', 3: 'Unit', 4: 'View' };
const layers: Record<string, Layer> = JSON.parse(document.body.dataset.layers!);
const sample = document.querySelector<HTMLElement>('#sample')!;
const overlay = document.querySelector<HTMLElement>('#layers')!;
await loadComponents(Object.keys(layers));
document.dispatchEvent(new Event('layout-ready'));

const page = sample.querySelector('ds-view');
let showing = false;
let stopScaling: (() => void) | undefined;

const selector = Object.keys(layers).join(',');

function draw() {
  overlay.replaceChildren();
  if (!showing || !selector) return;
  const scrollX = window.scrollX, scrollY = window.scrollY;
  const marks = document.createDocumentFragment();
  for (const element of sample.querySelectorAll<HTMLElement>(selector)) {
    const layer = layers[element.localName];
    if (layer === 4) continue;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const mark = document.createElement('div');
    mark.className = 'mark';
    mark.dataset.layer = String(layer);
    Object.assign(mark.style, { left: `${box.left + scrollX}px`, top: `${box.top + scrollY}px`, width: `${box.width}px`, height: `${box.height}px` });
    if (layer === 3 && element.previousElementSibling?.localName !== element.localName) {
      const label = document.createElement('span');
      label.textContent = element.localName;
      mark.append(label);
    }
    marks.append(mark);
  }
  overlay.append(marks);
}

let frame = 0;
const redraw = () => {
  if (!showing || frame) return;
  frame = requestAnimationFrame(() => { frame = 0; draw(); });
};
new ResizeObserver(redraw).observe(document.documentElement);
new MutationObserver(redraw).observe(sample, { subtree: true, childList: true, attributes: true });
sample.addEventListener('scroll', redraw, { capture: true, passive: true });
addEventListener('scroll', redraw, { passive: true });

function describe(target: EventTarget[]): string {
  const chain = target.filter((node): node is HTMLElement => node instanceof HTMLElement && node.getRootNode() === document && Boolean(layers[node.localName]));
  if (!chain.length) return '';
  const [first, ...rest] = chain;
  const parts = [`${first.localName} is ${layers[first.localName] === 3 ? 'a Unit' : layers[first.localName] === 2 ? 'a Core piece' : 'the View'}`];
  for (const element of rest) {
    if (layers[element.localName] === 4) continue;
    parts.push(`in ${element.localName} (${NAMES[layers[element.localName]]})`);
  }
  if (page && first !== page) {
    const top = chain.findLast(element => element.parentElement === page) ?? first.closest('ds-view > *');
    const area = top?.getAttribute('slot') || 'main';
    parts.push(`in the ${area} area of ds-view`);
  }
  return `${parts.join(', ')}.`;
}

let last = '';
sample.addEventListener('pointermove', event => {
  const text = describe(event.composedPath());
  if (text === last) return;
  last = text;
  parent.postMessage({ type: 'ds1-layout-inspect', text }, location.origin);
});
sample.addEventListener('pointerleave', () => { last = ''; parent.postMessage({ type: 'ds1-layout-inspect', text: '' }, location.origin); });
sample.addEventListener('focusin', event => parent.postMessage({ type: 'ds1-layout-inspect', text: describe(event.composedPath()) }, location.origin));

window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== parent) return;
  if (event.data?.type === 'ds1-example-theme') {
    const dark = event.data.theme === 'dark';
    document.documentElement.classList.toggle('dark-theme', dark);
    document.documentElement.classList.toggle('light-theme', !dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelectorAll<GridLineChart>('ds-chart').forEach(chart => chart.refreshTheme());
  }
  if (event.data?.type === 'ds1-layout-layers') {
    stopScaling?.();
    stopScaling = undefined;
    setScalingConfig({ desktop: event.data.phone ? undefined : 'aligned' });
    if (event.data.phone) stopScaling = startScaling({ surface: sample, mode: 'fluid' });
    else sample.style.removeProperty('--ds-sf');
    showing = Boolean(event.data.on);
    if (!showing) overlay.replaceChildren();
    page?.toggleAttribute('view', showing);
    redraw();
  }
});
parent.postMessage({ type: 'ds1-example-ready' }, location.origin);
