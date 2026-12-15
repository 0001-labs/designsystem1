import '../../../../ds1/2-core/ds-switch';
import '../../../../ds1/2-core/ds-stat';
import type { Stat } from '../../../../ds1/2-core/ds-stat';
import { measures } from '../../../../ds1/1-root/measures';

const root = document.documentElement;
const page = document.getElementById('page')!;
const stat = (id: string) => document.getElementById(id) as Stat;
const switchOf = (id: string) => document.getElementById(id) as HTMLButtonElement;
const px = (value: number) => `${Number(value.toFixed(2))}px`;
const count = (value: number) => String(Number(value.toFixed(2)));

function number(ruler: HTMLElement, squares: number, first: number) {
  const marks: HTMLElement[] = [];
  for (let square = 4; square <= squares; square += 4) {
    if (square < first) continue;
    const mark = document.createElement('span');
    mark.textContent = String(square);
    mark.style.setProperty('--at', String(square - first));
    marks.push(mark);
  }
  ruler.replaceChildren(...marks);
}

function read() {
  const style = getComputedStyle(root);
  const width = root.clientWidth;
  const height = root.clientHeight;
  const factor = Number(style.getPropertyValue('--ds-sf')) || 1;
  const unit = measures.square * factor;
  const phone = root.hasAttribute('data-mobile');
  const columns = Number(style.getPropertyValue('--ds-grid-columns'));
  const rows = Number(style.getPropertyValue('--ds-grid-rows'));
  const overY = parseFloat(style.getPropertyValue('--ds-grid-bottom')) || 0;
  page.style.setProperty('--columns', String(columns));
  page.style.setProperty('--rows', String(rows));
  page.style.setProperty('--over-y', `${overY}px`);
  number(document.getElementById('ruler-across')!, columns, 1);
  number(document.getElementById('ruler-down')!, rows - 1, 2);

  const change = (factor - 1) * 100;
  Object.assign(stat('window'), { figure: `${width} × ${height}`, caption: phone ? 'A phone or tablet' : 'Without a scroll bar' });
  Object.assign(stat('across'), { figure: phone ? count(width / unit) : String(columns), caption: 'Squares across the window' });
  Object.assign(stat('square'), { figure: px(unit), caption: 'Width over squares' });
  Object.assign(stat('scale'), {
    figure: `${change > 0 ? '+' : change < 0 ? '−' : ''}${Number(Math.abs(change).toFixed(2))}%`,
    caption: phone ? 'The width over 280' : change > 0 ? 'Scaled up' : change < 0 ? 'Scaled down' : 'Already whole',
  });
  Object.assign(stat('rows'), { figure: String(rows), caption: 'Whole rows from the top' });
  Object.assign(stat('bottom'), { figure: px(overY), caption: 'Below the last whole row' });
}
window.addEventListener('scaling-changed', read);

switchOf('grid').addEventListener('click', () => window.dispatchEvent(new CustomEvent('design-system-toggle-grid')));
window.addEventListener('design-system-grid-changed', event => {
  switchOf('grid').setAttribute('aria-checked', String((event as CustomEvent<{ visible: boolean }>).detail.visible));
});
if (root.hasAttribute('data-ds-grid-visible')) switchOf('grid').setAttribute('aria-checked', 'true');
else window.dispatchEvent(new CustomEvent('design-system-toggle-grid'));

read();
