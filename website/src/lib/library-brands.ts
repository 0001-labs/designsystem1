import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { choices, choose, copy, heading, lead, photo, status, templateStyle, text, title } from './template-parts';

const stay = (name: string, place: string, kind: string, beds: number, price: number) =>
  `<article class="stay" data-stay="${name}" data-place="${place}" data-kind="${kind}" data-beds="${beds}" data-price="${price}">${text(name, 'class="stay-name" strong wrap role="heading" aria-level="3"')}${text(`${place}, sleeps ${beds}`, 'class="stay-place" tone="muted" wrap')}${text(`€${price} a night`, 'class="stay-price" data-total')}<div class="stay-action"><ds-button secondary data-choose label="Choose ${name}">Choose</ds-button></div></article>`;
const landscape = (file: string, alt: string, name: string, words: string, kind: string, action: string, position: string) =>
  `<article class="t-stack">${photo(file, alt, '3 / 2', `position="${position}"`)}${heading(name)}${copy(words)}<div><ds-button secondary data-landscape="${kind}">${action}</ds-button></div></article>`;

const shape = (kind: string, colour: string, x: number, narrow: number, y: number, width: number, height: number) =>
  `<button type="button" class="board-shape" data-shape="${kind}" data-fill="${colour}" aria-label="${colour} ${kind}" style="--x:${x};--nx:${narrow};--y:${y};--w:${width};--h:${height}"></button>`;

export const LIBRARY_BRANDS: Record<string, LayoutExample> = {
  booking: {
    name: 'Booking site', use: 'A booking page in the Voyage library: a search directly under the promise, and stays with the whole price for the chosen nights.', height: 900,
    library: library('voyage'),
    html: `${templateStyle}<style>
.stay-search { display:grid; grid-template-columns:minmax(0,1fr) calc(10 * var(--ds-unit)) calc(6 * var(--ds-unit)) auto; gap:var(--ds-unit); align-items:end; min-width:0; }
.stay-field { display:grid; justify-items:start; min-width:0; }
.stay-list { display:grid; gap:var(--ds-unit); min-width:0; }
.stay { display:grid; grid-template-columns:minmax(0,3fr) minmax(0,4fr) minmax(0,3fr) auto; gap:0 var(--ds-unit); align-items:end; min-width:0; }
@container (width < 36lh) { .stay-search { grid-template-columns:minmax(0,1fr); } }
@container (width < 40lh) {
 .stay { grid-template-columns:minmax(0,1fr) auto; }
 .stay-price, .stay-action { grid-column:2; justify-self:end; }
 .stay-name, .stay-price { grid-row:1; }
 .stay-place, .stay-action { grid-row:2; }
}

</style><ds-page layout="column" measure="56" data-ds-surface>
<div slot="header" class="t-between">${text('Staywise', 'strong')}<div class="t-row"><ds-button href="#stays">Stays</ds-button><ds-button href="#landscapes">Landscapes</ds-button><ds-button href="#price">Prices</ds-button></div></div>
<div class="t">
  <section class="t-section">
    <div class="t-stack">${title('Pick a place. Stay a few nights.')}${lead('Cabins by the water, lodges in the woods and rooms in town.')}</div>
    <form class="stay-search" id="stay-search" role="search" aria-label="Find a stay">
      <div class="stay-field">${text('Where', 'id="stay-where-label"')}<ds-input id="stay-where" variant="field" aria-labelledby="stay-where-label" placeholder="Town or name"></ds-input></div>
      <div class="stay-field">${text('When')}<ds-calendar picker id="stay-when" label="When" literal placeholder="Arrive and leave"></ds-calendar></div>
      <div class="stay-field">${text('Guests')}<ds-select><select id="stay-guests" aria-label="Guests"><option value="1">1 guest</option><option value="2" selected>2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option><option value="5">5 guests</option></select></ds-select></div>
      <ds-button primary data-size="medium" type="submit">Search stays</ds-button>
    </form>
  </section>
  <section id="stays" class="t-section">
    <div class="t-between">${heading('Six places to sleep')}${choices('Filter the stays', 'kind', ['All', 'Water', 'Woods', 'Town'])}</div>
    ${status('stay-status')}
    <div class="stay-list">
      ${stay('Boathouse', 'Bled', 'water', 2, 118)}
      ${stay('Shore Cabin', 'Rättvik', 'water', 5, 134)}
      ${stay('Timber Hut', 'Lillehammer', 'woods', 2, 76)}
      ${stay('Forest Lodge', 'Triberg', 'woods', 4, 88)}
      ${stay('Courtyard Flat', 'Lisbon', 'town', 4, 96)}
      ${stay('Pier Rooms', 'Copenhagen', 'town', 2, 142)}
    </div>
  </section>
  <section id="landscapes" class="t-split">
    ${landscape('lake.jpg', 'A rocky mountain above a dark lake', 'Wake up by the water', 'Swim before breakfast. Both places stand on the shore.', 'water', 'See stays by the water', '50% 35%')}
    ${landscape('forest.webp', 'A gravel path between two rows of tall trees', 'Walk out into the woods', 'Leave the car. The path starts at the door.', 'woods', 'See stays in the woods', '50% 50%')}
  </section>
  <section id="price" class="t-split">${heading('One price for the whole place')}<div class="t-stack">${copy('You pay for the place, however many of you sleep there.')}${copy('Choose your dates and search. Every row then shows the total for all your nights.')}</div></section>
</div>
<ds-footer slot="footer" class="t-edge t-foot" brand="Staywise" href="#stay-search" tagline="Places to stay a few nights" literal year="2026" preferences="theme" columns='[{"heading":"Find a stay","links":[{"label":"Stays","href":"#stays"},{"label":"Landscapes","href":"#landscapes"},{"label":"Prices","href":"#price"}]}]'></ds-footer>
</ds-page>`,
    script: `${choose}
const where = document.querySelector('#stay-where');
const when = document.querySelector('#stay-when');
const guests = document.querySelector('#stay-guests');
const answer = document.querySelector('#stay-status');
const stays = [...document.querySelectorAll('[data-stay]')];
let kind = 'all';
let nights = 0;
const plain = words => words.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase();
const lasting = () => nights + (nights === 1 ? ' night' : ' nights');
function show() {
 const [start, end] = (when.value || '').split('/');
 nights = start && end ? Math.max(0, Math.round((Date.parse(end) - Date.parse(start)) / 86400000)) : 0;
 const words = plain((where.value || '').trim());
 let found = 0;
 for (const stay of stays) {
  const { stay: name, place, beds, price, kind: landscape } = stay.dataset;
  const fits = plain(name + ' ' + place).includes(words) && Number(beds) >= Number(guests.value) && (kind === 'all' || kind === landscape);
  stay.hidden = !fits;
  if (fits) found++;
  stay.querySelector('[data-total]').textContent = nights ? '€' + price * nights + ' for ' + lasting() : '€' + price + ' a night';
 }
 answer.textContent = found ? found + (found === 1 ? ' stay' : ' stays') + (nights ? ' for ' + lasting() : '') + '.' : 'No stays fit. Try another place, fewer guests or All.';
}
document.querySelector('#stay-search').addEventListener('submit', event => {
 event.preventDefault(); show(); document.querySelector('#stays').scrollIntoView({ block: 'nearest' });
});
when.addEventListener('ds-calendar-toggle', () => {
 const now = new Date();
 when.setAttribute('min', [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'));
});
document.querySelectorAll('[data-kind][aria-pressed]').forEach(button => button.addEventListener('click', () => { kind = button.dataset.kind; choose('[data-kind][aria-pressed]', button); show(); }));
document.querySelectorAll('[data-landscape]').forEach(button => button.addEventListener('click', () => {
 kind = button.dataset.landscape; where.value = '';
 const filter = document.querySelector('[data-kind="' + kind + '"][aria-pressed]');
 choose('[data-kind][aria-pressed]', filter);
 show(); filter.focus({ preventScroll: true }); document.querySelector('#stays').scrollIntoView({ block: 'start' });
}));
document.querySelectorAll('[data-choose]').forEach(button => button.addEventListener('click', () => {
 const stay = button.closest('[data-stay]');
 answer.textContent = stay.dataset.stay + ' chosen. ' + (nights ? 'The total is €' + stay.dataset.price * nights + ' for ' + lasting() + '. Nothing is booked yet.' : 'Choose dates and search to see the total.');
 answer.scrollIntoView({ block: 'nearest' });
}));`,
  },
  canvas: {
    name: 'Design tool', use: 'A design tool’s home page in the Studio library that opens on a working board: add shapes, colour them and move them by square.', height: 900,
    library: library('studio'),
    html: `${templateStyle}<style>
.board { position:relative; height:calc(20 * var(--ds-unit)); overflow:hidden; border-radius:var(--ds-radius-card); background:var(--ds-fill); }
.board-shape { position:absolute; left:min(calc(var(--x) * var(--ds-unit)), calc(100% - var(--w) * var(--ds-unit))); top:calc(var(--y) * var(--ds-unit)); width:calc(var(--w) * var(--ds-unit)); height:calc(var(--h) * var(--ds-unit)); margin:0; padding:0; border:0; border-radius:0; cursor:grab; touch-action:none; }
.board-shape[data-shape="circle"] { border-radius:50%; }
.board-shape[data-fill="Blue"] { background:var(--ds-sharp-blue); }
.board-shape[data-fill="Yellow"] { background:var(--ds-orange); }
.board-shape[data-fill="Green"] { background:var(--ds-switch-track-on); }
.board-shape[data-fill="Red"] { background:var(--ds-tuned-red); }
.board-shape:is(:focus-visible, [data-selected]) { outline:2px solid var(--ds-text-color); outline-offset:2px; }
@container (width < 40lh) { .board-shape { left:min(calc(var(--nx) * var(--ds-unit)), calc(100% - var(--w) * var(--ds-unit))); } }

</style><ds-page layout="column" measure="56" data-ds-surface>
<div slot="header" class="t-between">${text('Easel', 'strong')}<div class="t-row"><ds-button href="#board">Board</ds-button><ds-button href="#rules">How it works</ds-button><ds-button href="#pricing">Pricing</ds-button></div></div>
<div class="t">
  <section class="t-section">
    <div class="t-stack">${title('Open a board. Move things around.')}${lead('Easel is for arranging shapes until an idea is clear. This board works, so try it.')}<div><ds-button primary data-start>Start drawing</ds-button></div></div>
    <div class="t-tight">
      <div class="t-between"><div class="t-row"><ds-button secondary data-add="square">Add square</ds-button><ds-button secondary data-add="circle">Add circle</ds-button><ds-button secondary data-add="bar">Add bar</ds-button></div>${choices('Colour', 'colour', ['Blue', 'Yellow', 'Green', 'Red'])}<div class="t-row"><ds-button secondary id="board-undo" disabled>Undo</ds-button><ds-button secondary id="board-delete" disabled>Delete</ds-button></div></div>
      <div class="board" id="board" role="group" aria-label="Board" tabindex="-1">${shape('square', 'Blue', 14, 1, 4, 8, 8)}${shape('circle', 'Yellow', 20, 7, 8, 8, 8)}${shape('bar', 'Green', 26, 3, 16, 12, 2)}${shape('circle', 'Red', 32, 11, 2, 4, 4)}</div>
      ${status('board-status')}
    </div>
  </section>
  <section id="rules" class="t-section">
    ${heading('Three rules keep it tidy')}
    <div class="t-columns">
      <div class="t-tight">${text('Shapes land on squares', 'strong role="heading" aria-level="3"')}${copy('Drag a shape anywhere. Let go and it lines up with the rest.')}</div>
      <div class="t-tight">${text('Keys do the same work', 'strong role="heading" aria-level="3"')}${copy('Select a shape. Arrow keys move it one square and Delete removes it.')}</div>
      <div class="t-tight">${text('Every change can be undone', 'strong role="heading" aria-level="3"')}${copy('Press Undo until the board looks the way it did when you came.')}</div>
    </div>
  </section>
  <section id="pricing" class="t-section">
    ${heading('Draw alone for free')}
    <div class="t-split">
      <div class="t-stack">${text('€0', 'size="display"')}${copy('One person and as many boards as you like.')}<div><ds-button secondary data-start>Start drawing</ds-button></div></div>
      <div class="t-stack">${text('€12 a month each', 'size="display"')}${copy('A team that draws on the same boards.')}<div><ds-button secondary href="mailto:hello@easel.example">Email us about teams</ds-button></div></div>
    </div>
  </section>
</div>
<ds-footer slot="footer" class="t-edge t-foot" brand="Easel" href="#board" tagline="Arrange shapes until the idea is clear" literal year="2026" preferences="theme" columns='[{"heading":"Easel","links":[{"label":"Board","href":"#board"},{"label":"How it works","href":"#rules"},{"label":"Pricing","href":"#pricing"}]}]'></ds-footer>
</ds-page>`,
    script: `${choose}
const board = document.querySelector('#board');
const answer = document.querySelector('#board-status');
const undo = document.querySelector('#board-undo');
const remove = document.querySelector('#board-delete');
const sizes = { square: [4, 4], circle: [4, 4], bar: [8, 2] };
const steps = [];
let colour = 'Blue';
let selected = null;
let drag = null;
let added = 0;
const measure = (shape, name) => Number(shape.style.getPropertyValue(name));
const square = shape => shape.offsetWidth / measure(shape, '--w') || 20;
const named = shape => shape.dataset.fill + ' ' + shape.dataset.shape;
const limit = (value, most) => Math.max(0, Math.min(Math.max(0, most), Math.round(value)));
function select(shape) {
 selected?.removeAttribute('data-selected');
 selected = shape;
 remove.disabled = !shape;
 if (!shape) return;
 shape.setAttribute('data-selected', '');
 colour = shape.dataset.fill;
 choose('[data-colour]', document.querySelector('[data-colour="' + colour.toLowerCase() + '"]'));
}
function remember() {
 selected?.removeAttribute('data-selected');
 steps.push(board.innerHTML);
 selected?.setAttribute('data-selected', '');
 undo.disabled = false;
}
function place(shape, x, y) {
 const unit = square(shape);
 const column = limit(x, Math.floor(board.clientWidth / unit + 0.01) - measure(shape, '--w'));
 shape.style.setProperty('--x', column);
 shape.style.setProperty('--nx', column);
 shape.style.setProperty('--y', limit(y, Math.floor(board.clientHeight / unit + 0.01) - measure(shape, '--h')));
}
function add(kind) {
 remember();
 const shape = document.createElement('button');
 const [width, height] = sizes[kind];
 shape.type = 'button';
 shape.className = 'board-shape';
 shape.dataset.shape = kind;
 shape.dataset.fill = colour;
 shape.setAttribute('aria-label', named(shape));
 shape.style.setProperty('--w', width);
 shape.style.setProperty('--h', height);
 board.append(shape);
 place(shape, 1 + added % 6, 1 + added % 6);
 added++;
 shape.focus({ preventScroll: true });
 select(shape);
 answer.textContent = named(shape) + ' added. Drag it or press an arrow key.';
}
function drop() {
 if (!selected) return;
 remember();
 const words = named(selected) + ' deleted.';
 selected.remove();
 select(null);
 board.focus({ preventScroll: true });
 answer.textContent = words;
}
document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => add(button.dataset.add)));
document.querySelectorAll('[data-start]').forEach(button => button.addEventListener('click', () => { add('square'); board.scrollIntoView({ block: 'center' }); }));
document.querySelectorAll('[data-colour]').forEach(button => button.addEventListener('click', () => {
 const next = button.textContent.trim();
 if (selected && selected.dataset.fill !== next) {
  remember();
  selected.dataset.fill = next;
  selected.setAttribute('aria-label', named(selected));
 }
 colour = next;
 choose('[data-colour]', button);
 answer.textContent = selected ? 'The ' + selected.dataset.shape + ' is ' + next.toLowerCase() + '.' : 'The next shape will be ' + next.toLowerCase() + '.';
}));
undo.addEventListener('click', () => {
 if (!steps.length) return;
 select(null);
 board.innerHTML = steps.pop();
 undo.disabled = !steps.length;
 if (undo.disabled) board.focus({ preventScroll: true });
 answer.textContent = 'Last change undone.';
});
remove.addEventListener('click', drop);
board.addEventListener('focusin', event => { const shape = event.target.closest('.board-shape'); if (shape) select(shape); });
board.addEventListener('pointerdown', event => {
 const shape = event.target.closest('.board-shape');
 if (!shape) { select(null); return; }
 if (event.button) return;
 shape.focus({ preventScroll: true });
 select(shape);
 shape.setPointerCapture(event.pointerId);
 drag = { shape, x: event.clientX, y: event.clientY, left: shape.offsetLeft, top: shape.offsetTop };
});
board.addEventListener('pointermove', event => {
 if (drag) drag.shape.style.transform = 'translate(' + (event.clientX - drag.x) + 'px,' + (event.clientY - drag.y) + 'px)';
});
board.addEventListener('pointerup', event => {
 if (!drag) return;
 const { shape, x, y, left, top } = drag, unit = square(shape);
 const column = (left + event.clientX - x) / unit, row = (top + event.clientY - y) / unit;
 drag = null;
 shape.style.removeProperty('transform');
 if (Math.round(column) === Math.round(left / unit) && Math.round(row) === Math.round(top / unit)) return;
 remember();
 place(shape, column, row);
 answer.textContent = named(shape) + ' moved.';
});
board.addEventListener('pointercancel', () => { drag?.shape.style.removeProperty('transform'); drag = null; });
board.addEventListener('keydown', event => {
 const shape = event.target.closest('.board-shape');
 if (!shape) return;
 if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); drop(); return; }
 const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
 if (!move) return;
 event.preventDefault();
 const unit = square(shape), column = shape.offsetLeft / unit + move[0], row = shape.offsetTop / unit + move[1];
 const next = Math.round(move[0] ? column : row), room = move[0] ? board.clientWidth : board.clientHeight;
 if (next < 0 || next > Math.floor(room / unit + 0.01) - measure(shape, move[0] ? '--w' : '--h')) { answer.textContent = named(shape) + ' is at the edge.'; return; }
 remember();
 place(shape, column, row);
 answer.textContent = named(shape) + ' moved.';
});`,
  },
};
