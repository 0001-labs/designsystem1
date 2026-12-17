import { LIBRARY_EXAMPLES } from './library-examples';
import { LIBRARY_SITES } from './library-sites';
import { LIBRARY_BRANDS } from './library-brands';
import { PRODUCT_EXAMPLES } from './product-examples';
import { FINANCIAL_EXAMPLE } from './financial-example';
import { ISSUE_TRACKER_EXAMPLE } from './issue-tracker-example';
import { SETTINGS_EXAMPLE } from './settings-example';
import { STUDIO_EXAMPLE } from './studio-example';
import { NOOK_EXAMPLE } from './nook-example';
import { BIRDIE_EXAMPLES } from './birdie-example';
import { PRICING_EXAMPLE, PRICING_JAPANESE_EXAMPLE } from './pricing-example';
import { WORKBENCH_EXAMPLES } from './workbench-examples';
import * as part from './template-parts';

export interface LayoutExample {
  name: string;
  use: string;
  html: string;
  script?: string;
  height: number;
  library?: { name: string; id: string; version: number; href: string };
  seo?: { lang: string; title: string; description: string; structuredData: unknown[] };
}

const compactTitle = `${part.templateStyle}<style>
.t-title { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
</style>`;

const RECIPES = [
  { name: 'Lentil soup', time: '35 min', yield: 'Serves four', ingredients: ['250 g red lentils', '1 onion', '2 carrots', '1 litre vegetable stock', '1 lemon', 'Oil and salt'], method: ['Chop the onion and carrots. Soften them in oil for eight minutes.', 'Add the lentils and stock. Simmer for 20 minutes, until the lentils fall apart.', 'Squeeze in the lemon and season with salt.'] },
  { name: 'Tomato pasta', time: '20 min', yield: 'Serves four', ingredients: ['400 g spaghetti', '2 tins chopped tomatoes', '3 cloves garlic', 'Olive oil', 'Fresh basil'], method: ['Slice the garlic and warm it gently in plenty of oil.', 'Add the tomatoes. Simmer for 15 minutes while the pasta boils.', 'Toss them together with a spoonful of pasta water. Tear the basil over the top.'] },
  { name: 'Flatbread', time: '30 min', yield: 'Makes six', ingredients: ['300 g plain flour', '200 g yoghurt', '2 tsp baking powder', '1 tsp salt'], method: ['Mix everything into a soft dough. Let it rest for ten minutes.', 'Divide the dough into six and roll each piece thin.', 'Cook in a hot, dry pan for a minute or two on each side.'] },
  { name: 'Rice pudding', time: '45 min', yield: 'Serves four', ingredients: ['150 g pudding rice', '1 litre whole milk', '50 g sugar', '1 vanilla pod'], method: ['Bring the milk, rice and vanilla slowly to a simmer.', 'Cook on a low heat for 40 minutes. Stir often so the milk does not catch.', 'Stir in the sugar and serve warm.'] },
];

export const LAYOUT_EXAMPLES: Record<string, LayoutExample> = {
  settings: SETTINGS_EXAMPLE,
  issues: ISSUE_TRACKER_EXAMPLE,
  financial: FINANCIAL_EXAMPLE,
  agency: STUDIO_EXAMPLE,
  pricing: PRICING_EXAMPLE,
  'pricing-ja': PRICING_JAPANESE_EXAMPLE,
  nook: NOOK_EXAMPLE,
  ...BIRDIE_EXAMPLES,
  ...WORKBENCH_EXAMPLES,
  ...PRODUCT_EXAMPLES,
  ...LIBRARY_EXAMPLES,
  ...LIBRARY_SITES,
  ...LIBRARY_BRANDS,
  sidebar: {
    name: 'Sidebar',
    use: 'An app with places to go: the sidebar stays put while the work beside it changes.',
    height: 460,
    html: `${compactTitle}<style>
.item-new { flex:1; max-width:calc(20 * var(--ds-unit)); }
</style><ds-view layout="sidebar" fill drawer drawer-label="Places">
  <ds-sidebar slot="nav" label="Places"></ds-sidebar>
  <div slot="header">${part.title('Kitchen', 'id="place"')}</div>
  <div class="t-stack">
    <div class="t-row"><ds-input id="item-new" class="item-new" aria-label="New item" placeholder="New item"></ds-input><ds-button id="item-add" primary>Add item</ds-button></div>
    ${part.status('item-status')}
    <ds-list id="items" aria-label="Items"></ds-list>
  </div>
</ds-view>`,
    script: `const view = document.querySelector('ds-view');
const sidebar = document.querySelector('ds-sidebar');
const field = document.querySelector('#item-new');
const status = document.querySelector('#item-status');
const item = words => ({ words, done: false });
const places = {
  today: { label: 'Today', items: ['Call the plumber', 'Water the tomatoes'].map(item) },
  kitchen: { label: 'Kitchen', depth: 1, items: ['Measure the worktop', 'Choose the tiles', 'Book the electrician'].map(item) },
  garden: { label: 'Garden', depth: 1, items: ['Order the seeds', 'Repair the gate'].map(item) },
  someday: { label: 'Someday', items: ['Learn to bind a book'].map(item) },
};
let selected = 'kitchen';
let expanded = true;
function renderPlaces() {
  const row = id => ({ id, label: places[id].label, depth: places[id].depth, meta: String(places[id].items.filter(entry => !entry.done).length), current: id === selected });
  sidebar.items = [row('today'), { id: 'projects', label: 'Projects', expanded }, ...(expanded ? [row('kitchen'), row('garden')] : []), row('someday')];
}
function renderItems() {
  document.querySelector('#place').textContent = places[selected].label;
  document.querySelector('#items').replaceChildren(...places[selected].items.map((entry, index) => {
    const row = document.createElement('ds-row');
    row.setAttribute('auto', '');
    const box = document.createElement('ds-checkbox');
    const input = document.createElement('input');
    Object.assign(input, { type: 'checkbox', id: 'item-' + index, checked: entry.done });
    input.addEventListener('change', () => { entry.done = input.checked; renderPlaces(); });
    const label = document.createElement('label');
    label.setAttribute('for', input.id);
    label.textContent = entry.words;
    box.append(input);
    row.append(box, label);
    return row;
  }));
}
function add() {
  const words = (field.value || '').trim();
  status.textContent = words ? '' : 'Write the item first.';
  if (words) { places[selected].items.unshift(item(words)); field.value = ''; renderPlaces(); renderItems(); }
  field.focus();
}
document.querySelector('#item-add').addEventListener('click', add);
field.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) add(); });
sidebar.addEventListener('sidebar-toggle', event => { expanded = event.detail.expanded; renderPlaces(); });
sidebar.addEventListener('sidebar-activate', event => { selected = event.detail.id; status.textContent = ''; renderPlaces(); renderItems(); view.closeDrawer(); });
renderPlaces();
renderItems();`,
  },
  split: {
    name: 'List and detail',
    use: 'Many things of one kind: pick one from the list and read it in full beside it.',
    height: 520,
    html: `${compactTitle}<ds-view layout="split" fill>
  <div slot="nav" class="t-tight">
    <ds-input id="recipe-search" type="search" aria-label="Search recipes" placeholder="Search recipes"></ds-input>
    ${part.status('recipe-status')}
    <ds-list aria-label="Recipes">${RECIPES.map((recipe, index) => `<ds-row interactive fill data-recipe="${index}"${index ? '' : ' current="true"'}>${part.text(recipe.name, 'class="ds-row__name"')}${part.text(recipe.time, 'class="ds-row__value" tone="muted"')}</ds-row>`).join('')}</ds-list>
  </div>
  <div slot="header" id="recipe" class="t-tight">${part.title(RECIPES[0]!.name, 'id="recipe-name"')}<ds-text id="recipe-yield" literal wrap>${RECIPES[0]!.yield}, ${RECIPES[0]!.time}</ds-text></div>
  <div class="t-split">
    <section class="t-tight">${part.heading('Ingredients')}<div id="recipe-ingredients" class="t-tight">${RECIPES[0]!.ingredients.map(part.copy).join('')}</div></section>
    <section class="t-tight">${part.heading('Method')}<div id="recipe-method" class="t-tight">${RECIPES[0]!.method.map(part.copy).join('')}</div></section>
  </div>
</ds-view>`,
    script: `const recipes = ${JSON.stringify(RECIPES)};
const rows = [...document.querySelectorAll('[data-recipe]')];
function fill(selector, lines) {
  document.querySelector(selector).replaceChildren(...lines.map(words => {
    const line = document.createElement('ds-text');
    line.setAttribute('literal', '');
    line.setAttribute('wrap', '');
    line.className = 't-copy';
    line.textContent = words;
    return line;
  }));
}
rows.forEach(row => row.addEventListener('ds-row-press', () => {
  const recipe = recipes[Number(row.dataset.recipe)];
  rows.forEach(other => { if (other === row) other.setAttribute('current', 'true'); else other.removeAttribute('current'); });
  document.querySelector('#recipe-name').textContent = recipe.name;
  document.querySelector('#recipe-yield').textContent = recipe.yield + ', ' + recipe.time;
  fill('#recipe-ingredients', recipe.ingredients);
  fill('#recipe-method', recipe.method);
  if (document.querySelector('ds-view').stacked) document.querySelector('#recipe').scrollIntoView({ block: 'start' });
}));
document.querySelector('#recipe-search').addEventListener('input-change', event => {
  const words = event.detail.value.trim().toLowerCase();
  rows.forEach(row => { row.hidden = !recipes[Number(row.dataset.recipe)].name.toLowerCase().includes(words); });
  document.querySelector('#recipe-status').textContent = rows.every(row => row.hidden) ? 'No recipe has that name.' : '';
});`,
  },
  inspector: {
    name: 'Inspector',
    use: 'Making something: its pages on the left, the work in the middle and its settings on the right.',
    height: 520,
    html: `${compactTitle}<ds-view layout="inspector" fill drawer drawer-label="Pages">
  <ds-sidebar slot="nav" label="Pages"></ds-sidebar>
  <div slot="header" class="t-between">${part.text('Reading room', 'strong')}<ds-button id="preview" primary>Preview page</ds-button></div>
  <div class="t">
    <div class="t-stack">${part.title('A quiet place to read', 'id="work-title"')}<ds-text id="work-intro" class="t-lead" literal wrap>Take a book from the shelf and a chair by the window.</ds-text></div>
    <section id="work-hours" class="t-tight">${part.heading('Opening hours')}<ds-list><ds-row fill>${part.text('Monday to Friday')}${part.text('10:00 to 18:00')}</ds-row><ds-row fill>${part.text('Saturday')}${part.text('10:00 to 14:00')}</ds-row></ds-list></section>
  </div>
  <div slot="aside" class="t-stack">
    ${part.heading('Settings')}
    <ds-input id="set-title" label="Title"></ds-input>
    <ds-input id="set-intro" label="Introduction" multiline rows="4"></ds-input>
    <ds-row fill>${part.text('Opening hours')}<ds-switch><button id="set-hours" type="button" role="switch" aria-label="Opening hours" aria-checked="true"></button></ds-switch></ds-row>
  </div>
</ds-view>`,
    script: `const view = document.querySelector('ds-view');
const sidebar = document.querySelector('ds-sidebar');
const aside = document.querySelector('[slot="aside"]');
const preview = document.querySelector('#preview');
const hours = document.querySelector('#set-hours');
const pages = {
  home: { label: 'Home', title: 'A quiet place to read', intro: 'Take a book from the shelf and a chair by the window.', hours: true },
  visit: { label: 'Visit', title: 'Come in and sit down', intro: 'The door is open and there is no need to book.', hours: true },
  events: { label: 'Events', title: 'Read together on Thursdays', intro: 'We read one short story aloud and talk about it.', hours: false },
};
let selected = 'home';
function renderWork() {
  const page = pages[selected];
  document.querySelector('#work-title').textContent = page.title;
  document.querySelector('#work-intro').textContent = page.intro;
  document.querySelector('#work-hours').hidden = !page.hours;
  hours.setAttribute('aria-checked', String(page.hours));
}
function open(id) {
  selected = id;
  sidebar.items = Object.entries(pages).map(([id, page]) => ({ id, label: page.label, current: id === selected }));
  document.querySelector('#set-title').value = pages[id].title;
  document.querySelector('#set-intro').value = pages[id].intro;
  renderWork();
}
sidebar.addEventListener('sidebar-activate', event => { open(event.detail.id); view.closeDrawer(); });
document.querySelector('#set-title').addEventListener('input-change', event => { pages[selected].title = event.detail.value; renderWork(); });
document.querySelector('#set-intro').addEventListener('input-change', event => { pages[selected].intro = event.detail.value; renderWork(); });
hours.addEventListener('click', () => { pages[selected].hours = !pages[selected].hours; renderWork(); });
preview.addEventListener('click', () => {
  sidebar.hidden = aside.hidden = !aside.hidden;
  preview.textContent = aside.hidden ? 'Edit page' : 'Preview page';
});
open('home');`,
  },
  column: {
    name: 'Column',
    use: 'Something read from top to bottom: an article, a guide or a long form.',
    height: 720,
    html: `${part.templateStyle}<ds-view layout="column" measure="29">
  <article class="t">
    <div class="t-section">${part.title('Brew coffee with only a cup')}${part.lead('You need coffee, hot water and a spoon. The grounds sink by themselves.')}${part.photo('cup.jpg', 'A beige enamel cup with white speckles', '4 / 3', 'loading="eager"')}</div>
    <section class="t-stack">${part.heading('What you need')}<ds-list><ds-row fill>${part.text('Coarsely ground coffee')}${part.text('12 g')}</ds-row><ds-row fill>${part.text('Water, just off the boil')}${part.text('200 ml')}</ds-row><ds-row fill>${part.text('Time')}${part.text('10 min')}</ds-row></ds-list></section>
    <section class="t-stack">${part.heading('Pour, wait and skim')}${part.copy('Put the coffee in the cup and pour the water over it. Make sure all the grounds get wet.')}${part.copy('Leave it alone for four minutes. A crust forms on top and keeps the heat in.')}${part.copy('Push the crust down with the back of the spoon. Skim off the foam and anything that still floats.')}</section>
    <section class="t-stack">${part.heading('Drink it slowly')}${part.copy('Wait another five minutes. The coffee cools enough to taste and the last grounds settle.')}${part.copy('Stop before the final mouthful. That one belongs to the grounds.')}</section>
  </article>
</ds-view>`,
  },
  centered: {
    name: 'Centred',
    use: 'One task and nothing else on the screen: signing in, confirming or answering one question.',
    height: 400,
    html: `${compactTitle}<ds-view layout="centered" fill>
  <div slot="header">${part.title('What should we call you?')}</div>
  <ds-form>
    <ds-input label="Name" name="name" autocomplete="given-name" required></ds-input>
    <ds-button primary>Use this name</ds-button>
  </ds-form>
  <div slot="footer">${part.status('answer')}</div>
</ds-view>`,
    script: `const form = document.querySelector('ds-form');
const answer = document.querySelector('#answer');
form.querySelector('ds-button').addEventListener('click', () => form.submit());
form.addEventListener('form-submit', event => {
  const name = event.detail.data.name.trim();
  answer.textContent = name ? 'Hello, ' + name + '.' : 'Write a name first.';
});
form.addEventListener('form-invalid', () => { answer.textContent = 'Write a name first.'; });`,
  },
  tiles: {
    name: 'Tiles',
    use: 'An overview of several numbers at once: tiles twelve squares wide fill each row and wrap.',
    height: 480,
    html: `${compactTitle}<style>
ds-view::part(main) { gap:calc(3 * var(--ds-unit)) calc(2 * var(--ds-unit)); }
ds-view::part(page) { max-width:calc(56 * var(--ds-unit)); }
.tile-chart { grid-row:span 2; }
ds-stat { --ds-display-text-size:30px; }
</style><ds-view layout="tiles" fill>
  <div slot="header" class="t-between">${part.title('Electricity at home')}${part.choices('Week', 'week', ['Last week', 'Week before'])}</div>
  <section class="tile-chart t-stack" data-tile="wide">${part.text('Used each day, in kWh', 'wrap role="heading" aria-level="2"')}<ds-bars rows="9" fill values></ds-bars></section>
  <ds-stat id="total" literal label="Whole week"></ds-stat>
  <ds-stat id="average" literal label="Average day"></ds-stat>
  <ds-stat id="highest" literal label="Highest day"></ds-stat>
  <ds-stat id="lowest" literal label="Lowest day"></ds-stat>
</ds-view>`,
    script: `${part.choose}
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const weeks = {
  'last week': [8.2, 7.6, 9.1, 7.9, 8.8, 11.4, 10.6],
  'week before': [9, 8.4, 8.7, 9.3, 8.1, 12.2, 11.5],
};
function show(id, value, caption) {
  Object.assign(document.querySelector(id), { figure: value.toFixed(1) + ' kWh', caption });
}
function render(week) {
  const values = weeks[week];
  const total = values.reduce((sum, value) => sum + value, 0);
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  const bars = document.querySelector('ds-bars');
  bars.items = values.map((value, index) => ({ label: days[index].slice(0, 3), value }));
  bars.setAttribute('aria-label', values.map((value, index) => days[index] + ' ' + value).join(', '));
  show('#total', total, 'Seven days');
  show('#average', total / 7, 'Per day');
  show('#highest', highest, days[values.indexOf(highest)]);
  show('#lowest', lowest, days[values.indexOf(lowest)]);
}
document.querySelectorAll('[data-week]').forEach(button => button.addEventListener('click', () => { choose('[data-week]', button); render(button.dataset.week); }));
render('last week');`,
  },
};
