import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import * as part from './template-parts';

const stays = [
  { name: 'Pine cabin', sleeps: 2, detail: 'A wood stove', price: 140 },
  { name: 'The boathouse', sleeps: 4, detail: 'A deck over the water', price: 190 },
  { name: 'Reading cabin', sleeps: 2, detail: 'A wall of books', price: 160 },
];

const menu = [
  { course: 'Coffee', dishes: [['Flat white', 'Double shot, whole milk', 3.6], ['Filter', 'Washed beans from Huila', 3.2], ['Cortado', 'Equal parts coffee and milk', 3.4]] },
  { course: 'Tea', dishes: [['Rose and hibiscus', 'No caffeine', 3.4], ['Morning black', 'With oat milk', 3], ['Mint', 'Fresh leaves', 2.8]] },
  { course: 'Baking', dishes: [['Cardamom bun', 'Plaited, with pearl sugar', 3.9], ['Lemon slice', 'On a shortbread base', 3.5], ['Rye cookie', 'Brown butter and sea salt', 2.6]] },
] as const;

export const LIBRARY_EXAMPLES: Record<string, LayoutExample> = {
  travel: {
    name: 'Travel stays', use: 'A small lakeside booking site in the Lagoon library: one tall picture of the lake beside dates, guests and three cabins.', height: 860,
    library: library('lagoon'),
    html: `${part.templateStyle}<style>
.stay-opening { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(2 * var(--ds-unit)); }
.stay-list { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(1.5 * var(--ds-unit)); align-content:start; }
.stay-row { display:grid; grid-template-columns:minmax(0,1fr) auto; column-gap:var(--ds-unit); align-items:end; }
.stay-row > :nth-child(even) { justify-self:end; }
@container (width >= 40lh) {
 .stay-opening { grid-template-columns:repeat(2,minmax(0,1fr)); grid-template-rows:auto 1fr; column-gap:calc(3 * var(--ds-unit)); row-gap:calc(3 * var(--ds-unit)); }
 .stay-lake { grid-column:2; grid-row:1 / 3; }
}
</style><ds-page layout="column" measure="60" data-ds-surface>
      <div slot="header" class="t-between">${part.text('Stillwater', 'strong')}<div class="t-row"><ds-button href="#cabins">Cabins</ds-button><ds-button href="#way">The way there</ds-button><ds-button id="saved" secondary>Saved · 0</ds-button></div></div>
      <div class="t">
        <section class="stay-opening">
          <div class="t-section">${part.title('Stay by the lake. Wake to the mountain.')}${part.lead('Three cabins share one quiet shore. Each has a jetty and a rowing boat.')}
            <div class="t-stack"><div class="t-row"><ds-calendar picker id="trip-dates" label="Dates" literal placeholder="Choose dates" value="2027-05-14/2027-05-17" min="2026-12-18"></ds-calendar><ds-select><select id="guests" aria-label="Guests"><option value="1">1 guest</option><option value="2" selected>2 guests</option><option value="3">3 guests</option><option value="4">4 guests</option></select></ds-select><ds-button id="search" primary>Check these dates</ds-button></div>${part.status('trip-status')}</div>
          </div>
          <div class="stay-lake">${part.photo('lake.jpg', 'A rocky mountain above a dark forest, mirrored in a still lake', '4 / 5', 'loading="eager" position="50% 100%"')}</div>
          <div id="cabins" class="stay-list">${stays.map(({ name, sleeps, detail, price }) => `<article class="stay-row" data-stay="${name}" data-sleeps="${sleeps}" data-price="${price}">${part.heading(name)}${part.text(`€${price} a night`, 'data-cost')}${part.text(`Sleeps ${sleeps}. ${detail}.`, 'tone="muted" wrap')}<ds-button secondary data-save="${name}" label="Save ${name}">Save</ds-button></article>`).join('')}</div>
        </section>
        <section id="way" class="t-split">
          ${part.photo('forest.webp', 'A gravel path curving between two rows of tall old trees', '4 / 3')}
          <div class="t-section">${part.heading('Leave the car. Walk to the water.')}${part.copy('The last stretch is a gravel path under old trees. A cart for your bags stands where it begins.')}<div><ds-accordion literal summary="How do I get the key?" open>The door opens with a code. You get it on the morning you travel.</ds-accordion><ds-accordion literal summary="Is there a boat?">Every cabin has a rowing boat, life jackets and a map of places to swim.</ds-accordion><ds-accordion literal summary="Can I bring a dog?">Yes, in the Pine cabin. Bring its bed. A bowl stands by the door.</ds-accordion></div></div>
        </section>
      </div></ds-page>`,
    script: `const saved = new Set();
const status = document.querySelector('#trip-status');
const savedButton = document.querySelector('#saved');
const stays = [...document.querySelectorAll('[data-stay]')];
let guests = 1, nights = 0, onlySaved = false;
const count = (number, word) => number + ' ' + word + (number === 1 ? '' : 's');
function render() {
 for (const stay of stays) {
  stay.hidden = Number(stay.dataset.sleeps) < guests || (onlySaved && !saved.has(stay.dataset.stay));
  stay.querySelector('[data-cost]').textContent = nights ? '€' + stay.dataset.price * nights + ' for ' + count(nights, 'night') : '€' + stay.dataset.price + ' a night';
 }
 savedButton.textContent = 'Saved · ' + saved.size;
 savedButton.toggleAttribute('active', onlySaved);
}
function reset() { guests = 1; nights = 0; status.textContent = ''; render(); }
document.querySelector('#trip-dates').addEventListener('change', reset);
document.querySelector('#guests').addEventListener('change', reset);
document.querySelector('#search').addEventListener('click', () => {
 const [start, end] = (document.querySelector('#trip-dates').value || '').split('/');
 if (!start || !end || start === end) { status.textContent = start ? 'Choose the day you leave.' : 'Choose your dates first.'; return; }
 nights = Math.round((Date.parse(end) - Date.parse(start)) / 86400000);
 guests = Number(document.querySelector('#guests').value);
 onlySaved = false;
 render();
 const open = stays.filter(stay => !stay.hidden).length;
 status.textContent = count(open, 'cabin') + (open === 1 ? ' has' : ' have') + ' room for ' + count(guests, 'guest') + '. Prices are for ' + count(nights, 'night') + '.';
});
document.querySelectorAll('[data-save]').forEach(button => button.addEventListener('click', () => {
 const name = button.dataset.save;
 if (!saved.delete(name)) saved.add(name);
 const kept = saved.has(name);
 button.textContent = kept ? 'Saved' : 'Save';
 button.setAttribute('label', (kept ? 'Remove ' : 'Save ') + name + (kept ? ' from saved' : ''));
 button.toggleAttribute('active', kept);
 if (!saved.size) onlySaved = false;
 render();
 if (button.closest('[data-stay]').hidden) savedButton.focus();
 status.textContent = name + (kept ? ' saved.' : ' removed from saved.');
}));
savedButton.addEventListener('click', () => {
 if (!saved.size) { status.textContent = 'No saved cabins yet.'; return; }
 onlySaved = !onlySaved;
 if (onlySaved) guests = 1;
 render();
 status.textContent = onlySaved ? 'Showing your saved cabins.' : 'Showing every cabin.';
 document.querySelector('#cabins').scrollIntoView({ block: 'nearest' });
});`,
  },
  cafe: {
    name: 'Café', use: 'A café\'s order page in the Bloom library: the whole menu open on pink paper, with the order beside it.', height: 820,
    library: library('bloom'),
    html: `${part.templateStyle}<style>
.cafe { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(4 * var(--ds-unit)); }
.cafe-menu { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(3 * var(--ds-unit)); align-content:start; }
.cafe-dish { display:grid; grid-template-columns:minmax(0,1fr) calc(3 * var(--ds-unit)) calc(4 * var(--ds-unit)); column-gap:calc(var(--ds-unit) / 2); align-items:start; }
.cafe-words { display:grid; grid-template-columns:minmax(0,1fr); }
@container (width < 30lh) { .cafe-dish { grid-template-columns:minmax(0,1fr) calc(2 * var(--ds-unit)) calc(3 * var(--ds-unit)); } }
.cafe-dish > ds-text, .cafe-dish > ds-button { justify-self:end; }
.cafe-price { font-variant-numeric:tabular-nums; }
@container (width >= 40lh) {
 .cafe { grid-template-columns:minmax(0,1fr) calc(16 * var(--ds-unit)); column-gap:calc(4 * var(--ds-unit)); row-gap:calc(6 * var(--ds-unit)); }
 .cafe-order { position:sticky; top:var(--ds-unit); align-self:start; }
}
@container (width >= 50lh) { .cafe-title { --ds-display-text-size:80px; line-height:calc(4 * var(--ds-unit)); } }
</style><ds-page layout="column" measure="52" data-ds-surface>
      <div slot="header" class="t-between">${part.text('Petal', 'strong')}<div class="t-row"><ds-button href="#menu">Menu</ds-button><ds-button id="order-count" href="#order" secondary>Order · 0</ds-button></div></div>
      <div class="t">
        <div class="cafe">
          <section class="t-section">${part.text('Order ahead. Drink it warm.', 'size="display" class="t-title cafe-title" wrap role="heading" aria-level="1"')}${part.lead('Choose here, then collect and pay at the counter.')}<div><ds-button href="#menu" secondary>See the menu</ds-button></div></section>
          ${part.photo('cup.jpg', 'A beige enamel mug with white speckles', '1', 'loading="eager" position="50% 54%"')}
          <section id="menu" class="cafe-menu" aria-label="Menu">${menu.map(({ course, dishes }) => `<div class="t-stack">${part.heading(course)}${dishes.map(([name, detail, price]) => `<div class="cafe-dish"><div class="cafe-words">${part.text(name, 'wrap')}${part.text(detail, 'tone="muted" wrap')}</div>${part.text(`€${price.toFixed(2)}`, 'class="cafe-price" wrap')}<ds-button secondary data-add="${name}" data-price="${price}" label="Add ${name}">Add</ds-button></div>`).join('')}</div>`).join('')}</section>
          <section id="order" class="cafe-order t-stack" aria-label="Your order">
            <div class="t-between">${part.heading('Your order')}<ds-button id="clear-order" disabled>Clear</ds-button></div>
            <ds-list id="order-lines"></ds-list>
            <ds-text id="order-empty" tabindex="-1" literal tone="muted" wrap>Nothing yet. Add something from the menu.</ds-text>
            <div class="t-between">${part.text('Total')}<ds-text id="order-total" class="cafe-price" literal strong>€0.00</ds-text></div>
            <div><ds-button id="place-order" primary disabled>Order for pickup</ds-button></div>
            ${part.status('cafe-status')}
          </section>
        </div>
      </div></ds-page>`,
    script: `const order = new Map();
const status = document.querySelector('#cafe-status');
const money = value => '€' + value.toFixed(2);
const sum = () => [...order.values()].reduce((total, line) => ({ count: total.count + line.quantity, price: total.price + line.quantity * line.price }), { count: 0, price: 0 });
function focusOrder(name) {
 const buttons = [...document.querySelectorAll('[data-remove]')];
 (buttons.find(button => button.dataset.remove === name) || buttons[0] || document.querySelector('#order-empty')).focus();
}
function render() {
 const list = document.querySelector('#order-lines'); list.replaceChildren();
 const { count, price } = sum();
 for (const [name, line] of order) {
  const row = document.createElement('ds-row'); row.setAttribute('fill', '');
  const words = document.createElement('ds-text'); words.setAttribute('literal', ''); words.textContent = line.quantity + ' × ' + name;
  const remove = document.createElement('ds-button'); remove.textContent = 'Remove'; remove.setAttribute('label', 'Remove one ' + name); remove.dataset.remove = name;
  remove.addEventListener('click', () => { if (--line.quantity === 0) order.delete(name); render(); focusOrder(name); status.textContent = name + ' removed.'; });
  row.append(words, remove); list.append(row);
 }
 document.querySelectorAll('[data-add]').forEach(button => { const line = order.get(button.dataset.add); button.textContent = line ? 'Add · ' + line.quantity : 'Add'; button.setAttribute('label', 'Add ' + button.dataset.add + (line ? ', ' + line.quantity + ' in your order' : '')); });
 document.querySelector('#order-total').textContent = money(price);
 document.querySelector('#order-count').textContent = 'Order · ' + count;
 document.querySelector('#order-empty').hidden = count > 0;
 document.querySelector('#place-order').toggleAttribute('disabled', count === 0);
 document.querySelector('#clear-order').toggleAttribute('disabled', count === 0);
}
document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => {
 const name = button.dataset.add, line = order.get(name) || { price: Number(button.dataset.price), quantity: 0 };
 line.quantity++; order.set(name, line); render(); status.textContent = name + ' added.';
}));
document.querySelector('#clear-order').addEventListener('click', () => { order.clear(); render(); focusOrder(); status.textContent = 'Order cleared.'; });
document.querySelector('#place-order').addEventListener('click', () => {
 const { count, price } = sum();
 if (count) status.textContent = 'Set for pickup: ' + count + (count === 1 ? ' thing' : ' things') + '. Pay ' + money(price) + ' at the counter.';
});
render();`,
  },
  trails: {
    name: 'Walking log', use: 'A walker\'s week in the Grove library: the distance as the headline, one line to log a walk and seven square bars.', height: 820,
    library: library('grove'),
    html: `${part.templateStyle}<style>
.trail-name { width:calc(12 * var(--ds-unit)); max-width:100%; }
.trail-answer { display:flex; align-items:flex-start; gap:calc(var(--ds-unit) / 2); min-width:0; }
.trail-answer > ds-text { min-width:0; overflow-wrap:anywhere; }
.trail-answer > ds-button { flex:none; }
@container (width < 17lh) { #heat { --ds-calendar-day:calc(1.5 * var(--ds-unit)); --ds-calendar-mark:calc(1.25 * var(--ds-unit)); } }
@container (width >= 40lh) { .trail-total { --ds-typeface-regular:var(--ds-typeface-compressed); --ds-display-text-size:100px; line-height:calc(5 * var(--ds-unit)); } }
</style><ds-page layout="column" measure="52" data-ds-surface>
      <div slot="header" class="t-between">${part.text('Walking log', 'strong')}${part.text('12–18 October', 'tone="muted"')}</div>
      <div class="t">
        <section class="t-section">
          ${part.text('42.6 km this week', 'id="trail-total" size="display" class="t-title trail-total" wrap role="heading" aria-level="1"')}
          <div class="t-stack">
            <div class="t-row"><ds-input id="walk-name" class="trail-name" aria-label="Name of the walk" placeholder="Name of the walk"></ds-input><ds-select><select id="walk-day" aria-label="Day"><option value="12">Monday</option><option value="13">Tuesday</option><option value="14">Wednesday</option><option value="15" selected>Thursday</option><option value="16">Friday</option><option value="17">Saturday</option><option value="18">Sunday</option></select></ds-select><ds-number id="walk-km" value="5" min="0.5" max="80" step="0.5" unit="km" width="4" aria-label="Kilometres"></ds-number><ds-button id="log-walk" primary>Log a walk</ds-button></div>
            <div class="trail-answer">${part.status('trail-status')}<ds-button id="undo-walk" hidden>Undo</ds-button></div>
          </div>
        </section>
        <section class="t-section">${part.heading('Kilometres a day')}<ds-bars id="days" rows="10" fill values aria-label="Kilometres walked on each day of the week"></ds-bars></section>
        <section class="t-split">
          <div class="t-section">${part.heading('October')}<ds-calendar id="heat" compact heat fixed no-header day-width="2" week-start="monday" month="2026-10" label="Walks in October" literal></ds-calendar></div>
          <div class="t-section">${part.heading('Walks this month')}<ds-table id="walk-table" label="Walks this month"></ds-table></div>
        </section>
      </div></ds-page>`,
    script: `const walks = [
 { day: 18, name: 'River path', km: 8.4 },
 { day: 17, name: 'Pine ridge', km: 16.2 },
 { day: 16, name: 'Birch hollow', km: 9.6 },
 { day: 14, name: 'Lakeshore', km: 8.4 },
 { day: 11, name: 'Mill stream', km: 7.2 },
 { day: 10, name: 'Long meadow', km: 14.8 },
 { day: 7, name: 'Lakeshore', km: 6.4 },
 { day: 4, name: 'Pine ridge', km: 12.1 },
];
const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const table = document.querySelector('#walk-table'), bars = document.querySelector('#days');
const name = document.querySelector('#walk-name'), status = document.querySelector('#trail-status'), undo = document.querySelector('#undo-walk');
const distance = list => list.reduce((sum, walk) => sum + walk.km, 0);
let latest;
table.columns = [{ key: 'date', label: 'Day' }, { key: 'name', label: 'Walk' }, { key: 'km', label: 'km', numeric: true }];
bars.format = value => value.toFixed(1);
function render() {
 walks.sort((a, b) => b.day - a.day);
 document.querySelector('#trail-total').textContent = distance(walks.filter(walk => walk.day >= 12)).toFixed(1) + ' km this week';
 bars.items = names.map((label, index) => ({ label: label.slice(0, 3), value: distance(walks.filter(walk => walk.day === 12 + index)), tone: 'up' }));
 table.data = walks.map(walk => ({ date: walk.day + ' Oct', name: walk.name, km: walk.km.toFixed(1) }));
 document.querySelector('#heat').events = walks.map(walk => ({ title: walk.name, start: '2026-10-' + String(walk.day).padStart(2, '0'), count: Math.ceil(walk.km / 4) }));
 undo.hidden = !latest;
}
function log() {
 const words = (name.value || '').trim(), km = Number(document.querySelector('#walk-km').value);
 if (!words) { status.textContent = 'Name the walk first.'; name.focus(); return; }
 latest = { day: Number(document.querySelector('#walk-day').value), name: words, km };
 walks.push(latest); name.value = ''; render();
 status.textContent = words + ', ' + km.toFixed(1) + ' km, logged for ' + names[latest.day - 12] + '.';
}
document.querySelector('#log-walk').addEventListener('click', log);
name.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) log(); });
undo.addEventListener('click', () => { walks.splice(walks.indexOf(latest), 1); status.textContent = latest.name + ' removed.'; latest = undefined; render(); name.focus(); });
render();`,
  },
  console: {
    name: 'Deploy console', use: 'A deploy console in the Signal library: the live commit as the headline, in code type on egg paper with one yellow action.', height: 820,
    library: library('signal'),
    html: `${part.templateStyle}<style>
.console-page { --ds-page-nav:calc(8 * var(--ds-unit)); --ds-page-gap:calc(3 * var(--ds-unit)); }
.console-commit { display:grid; grid-template-columns:minmax(0,1fr) auto; column-gap:var(--ds-unit); align-items:start; }
.console-commit > :nth-child(2) { order:1; grid-column:1 / -1; }
.console-commit > :nth-child(3) { order:2; grid-column:1 / -1; }
.console-service { display:grid; grid-template-columns:minmax(0,1fr) calc(5 * var(--ds-unit)) calc(4 * var(--ds-unit)); column-gap:var(--ds-unit); align-items:end; min-height:var(--ds-unit); }
.console-service > ds-text:nth-child(2) { justify-self:end; }
@container (width < 30lh) { .console-service { grid-template-columns:minmax(0,1fr) calc(3 * var(--ds-unit)) calc(3 * var(--ds-unit)); column-gap:calc(var(--ds-unit) / 2); } }
@container (width >= 50lh) {
 .console-commit { grid-template-columns:calc(5 * var(--ds-unit)) minmax(0,1fr) calc(8 * var(--ds-unit)) calc(4 * var(--ds-unit)); }
 .console-commit > :nth-child(n) { order:0; grid-column:auto; }
 .console-commit > :last-child { justify-self:end; }
}
</style><ds-page layout="sidebar" drawer fill class="console-page" data-ds-surface>
      <div slot="nav" class="t-section">${part.text('relay', 'strong')}<ds-sidebar label="Environments" id="console-nav"></ds-sidebar></div>
      <div slot="header">${part.text('Production', 'id="environment" strong')}</div>
      <div class="t">
        <section class="t-section">${part.title('7be03d1 is live', 'id="live-commit"')}${part.text('Deployed by ren 2 hours ago. One newer commit is waiting on main.', 'id="live-detail" class="t-lead" wrap')}<div class="t-stack"><div><ds-button id="deploy" primary>Deploy main</ds-button></div>${part.status('deploy-status')}</div></section>
        <section class="t-section">${part.heading('Commits on main')}<div class="t-stack" id="commits"></div></section>
        <section class="t-split">
          <div class="t-section">${part.heading('Services')}<div class="t-tight" id="services"></div></div>
          <div class="t-section">${part.heading('Requests a minute')}<div class="t-tight"><ds-chart id="requests" kind="area" color="--ds-chart-up" rows="8" labels aria-label="Requests a minute over the last 24 hours"></ds-chart><ds-text id="requests-note" literal tone="muted" wrap>The last 24 hours.</ds-text></div></div>
        </section>
      </div></ds-page>`,
    script: `const commits = [
 { id: 'e17a0b4', words: 'Retry a failed webhook three times', author: 'mika', when: '20 min' },
 { id: '7be03d1', words: 'Keep the queue open while workers restart', author: 'ren', when: '3 h' },
 { id: 'a41f9c2', words: 'Move search to its own service', author: 'alex', when: '1 d' },
 { id: 'c9d2e88', words: 'Shorten the cache to five minutes', author: 'mika', when: '2 d' },
];
const environments = {
 production: { name: 'Production', live: 1, by: 'ren', since: '2 hours ago', hours: 2, peak: 2300, services: [['worker', 910, [3, 5, 8, 6, 9, 11, 10, 12]], ['api', 42, [4, 5, 4, 6, 5, 7, 6, 8]], ['web', 88, [6, 6, 7, 6, 8, 7, 9, 8]], ['search', 120, [5, 4, 5, 5, 4, 5, 6, 5]]] },
 staging: { name: 'Staging', live: 0, by: 'mika', since: '15 minutes ago', hours: 0.25, peak: 60, services: [['api', 38, [1, 2, 1, 1, 3, 2, 1, 2]], ['web', 71, [2, 1, 2, 3, 2, 2, 1, 2]], ['worker', 64, [1, 1, 2, 1, 1, 2, 2, 1]], ['search', 97, [1, 2, 2, 1, 1, 1, 2, 1]]] },
};
let view = 'production';
const nav = document.querySelector('#console-nav'), chart = document.querySelector('#requests'), status = document.querySelector('#deploy-status'), deploy = document.querySelector('#deploy');
const counts = ['Nothing newer is', 'One newer commit is', 'Two newer commits are', 'Three newer commits are'];
function words(text, tone) {
 const node = document.createElement('ds-text'); node.setAttribute('literal', ''); node.setAttribute('wrap', '');
 if (tone) node.setAttribute('tone', tone);
 node.textContent = text; return node;
}
function release(index) {
 const environment = environments[view], place = view, commit = commits[index];
 if (environment.building || environment.live === index) return;
 environment.building = commit.id; render(); status.focus();
 setTimeout(() => {
  Object.assign(environment, { building: undefined, live: index, by: 'you', since: 'just now', hours: 0 });
  if (view === place) { render(); status.textContent = commit.id + ' is live on ' + environment.name + '.'; }
 }, 1200);
}
function render() {
 const environment = environments[view], live = commits[environment.live];
 nav.items = Object.entries(environments).map(([id, { name }]) => ({ id, label: name, current: id === view }));
 document.querySelector('#environment').textContent = environment.name;
 document.querySelector('#live-commit').textContent = live.id + ' is live';
 document.querySelector('#live-detail').textContent = 'Deployed by ' + environment.by + ' ' + environment.since + '. ' + counts[environment.live] + ' waiting on main.';
 status.textContent = environment.building ? 'Building ' + environment.building + '…' : '';
 deploy.toggleAttribute('disabled', Boolean(environment.building) || environment.live === 0);
 const list = document.querySelector('#commits'); list.replaceChildren();
 commits.forEach((commit, index) => {
  const row = document.createElement('div'); row.className = 'console-commit';
  let end = words(index === environment.live ? 'Live' : 'Next');
  if (index && index !== environment.live) {
   end = document.createElement('ds-button'); end.setAttribute('secondary', ''); end.setAttribute('label', 'Deploy ' + commit.id); end.textContent = 'Deploy';
   end.toggleAttribute('disabled', Boolean(environment.building));
   end.addEventListener('click', () => release(index));
  }
  row.append(words(commit.id), words(commit.words), words(commit.author + ', ' + commit.when + ' ago', 'muted'), end); list.append(row);
 });
 const services = document.querySelector('#services'); services.replaceChildren();
 for (const [name, delay, values] of environment.services) {
  const row = document.createElement('div'); row.className = 'console-service';
  const spark = document.createElement('ds-spark'); spark.values = values; spark.setAttribute('aria-label', name + ' load over the last hour');
  const slow = delay > 500;
  row.append(words(slow ? name + ' is slow' : name, slow ? 'warning' : ''), words(delay + ' ms', slow ? 'warning' : 'muted'), spark); services.append(row);
 }
 chart.data = Array.from({ length: 48 }, (_, index) => ({ time: index * 1800, value: environment.peak * (0.4 + 0.55 * Math.sin(Math.PI * index / 47) ** 2 + 0.05 * Math.sin(index * 1.7)) }));
 chart.markers = [{ time: 84600 - environment.hours * 3600, text: 'D' }];
 document.querySelector('#requests-note').textContent = 'The last 24 hours. D marks the deploy of ' + live.id + '.';
}
status.tabIndex = -1;
chart.format = value => Math.round(value).toLocaleString('en-GB');
nav.addEventListener('sidebar-activate', event => { view = event.detail.id; render(); document.querySelector('ds-page').closeDrawer(); });
deploy.addEventListener('click', () => release(0));
render();`,
  },
};
