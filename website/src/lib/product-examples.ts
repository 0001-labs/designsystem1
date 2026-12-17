import type { LayoutExample } from './layout-examples';
import * as part from './template-parts';
import { templateStyle } from './template-parts';

export const PRODUCT_EXAMPLES: Record<string, LayoutExample> = {
  shop: {
    name: 'Shop', use: 'A furniture shop with one opening picture, a short collection and a bag that opens in place.', height: 820,
    html: `${templateStyle}<style>
.shop-title { --ds-typeface-regular:var(--ds-typeface-compressed); --ds-display-text-size:100px; line-height:calc(5 * var(--ds-unit)); }
.shop-price { display:flex; justify-content:space-between; gap:var(--ds-unit); }
@container (width < 40lh) { .shop-title { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); } }
</style><ds-page layout="column" measure="60" data-ds-surface>
      <div slot="header" class="t-between">${part.text('Room', 'strong')}<div class="t-row"><ds-button href="#collection">Collection</ds-button><ds-button href="#story">About</ds-button><ds-button id="bag" control="host" secondary aria-expanded="false" aria-controls="bag-summary">Bag · 0</ds-button></div></div>
      <div class="t">
        <section class="t-split">
          <div class="t-section">${part.text('Choose a chair. Keep it for years.', 'size="display" class="t-title shop-title" wrap role="heading" aria-level="1"')}${part.lead('Furniture and objects for the rooms you use every day.')}<div><ds-button href="#collection" primary>See the collection</ds-button></div></div>
          ${part.photo('room.jpg', 'A folding wooden chair with a cane seat in a white room, beside a sheer curtain', '1', 'loading="eager" position="50% 75%"')}
        </section>
        <section id="collection" class="t-section">
          <div class="t-between">${part.heading('Three pieces to start with')}${part.choices('Filter the collection', 'category', ['All', 'Furniture', 'Objects'])}</div>
          <div class="t-columns">${[['chair.jpg', 'A wooden chair with a slatted back', 'Everyday chair', 180, 'furniture'], ['cup.jpg', 'A beige enamel cup with white speckles', 'Morning cup', 28, 'objects'], ['forest.webp', 'A sunlit trail through a green forest', 'Forest print', 45, 'objects']].map(([file, alt, name, price, kind]) => `<article class="t-tight" data-product="${kind}">${part.photo(String(file), String(alt), '1')}<div class="shop-price">${part.text(String(name), 'wrap role="heading" aria-level="3"')}${part.text(`€${price}`)}</div><div><ds-button secondary data-add="${name}" data-price="${price}" label="Add ${name} to bag">Add to bag</ds-button></div></article>`).join('')}</div>
          ${part.status('shop-status')}
          <section id="bag-summary" class="t-stack" hidden aria-label="Your bag"><div class="t-between">${part.heading('Your bag')}<ds-button id="clear-bag">Empty bag</ds-button></div><ds-list id="bag-items"></ds-list><ds-text id="bag-content" literal wrap></ds-text></section>
        </section>
        <section id="story" class="t-split">${part.heading('Made to be used')}<div class="t-stack">${part.copy('Every piece has a useful shape and a reason to stay. Sit on the chair. Drink from the cup. Hang the print where you pass it.')}${part.copy('When something wears out, we repair it or find you a part.')}</div></section>
      </div></ds-page>`,
    script: `const items = new Map();
const bag = document.querySelector('#bag');
const summary = document.querySelector('#bag-summary');
function renderBag() {
 let count=0,total=0; const list=document.querySelector('#bag-items'); list.replaceChildren();
 for(const [name,item] of items){
  count+=item.quantity; total+=item.quantity*item.price;
  const place=list.children.length, row=document.createElement('ds-row'); row.setAttribute('fill','');
  const words=document.createElement('ds-text'); words.setAttribute('literal',''); words.setAttribute('wrap',''); words.textContent=item.quantity+' × '+name+', €'+item.quantity*item.price;
  const remove=document.createElement('ds-button'); remove.textContent='Remove'; remove.setAttribute('label','Remove '+name);
  remove.addEventListener('click',()=>{if(--item.quantity===0)items.delete(name);renderBag();document.querySelector('#shop-status').textContent=name+' removed.';const left=[...list.querySelectorAll('ds-button')];const next=left[Math.min(place,left.length-1)]||bag;requestAnimationFrame(()=>next.focus());});
  row.append(words,remove);list.append(row);
 }
 bag.textContent='Bag · '+count;
 document.querySelector('#bag-content').textContent=count?'Subtotal €'+total:'Your bag is empty.';
}
document.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>{const name=button.dataset.add;const item=items.get(name)||{quantity:0,price:Number(button.dataset.price)};item.quantity++;items.set(name,item);renderBag();document.querySelector('#shop-status').textContent=name+' added to your bag.';}));
bag.addEventListener('click',()=>{renderBag();summary.hidden=!summary.hidden;bag.setAttribute('aria-expanded',String(!summary.hidden));if(!summary.hidden)summary.scrollIntoView({block:'nearest'});});
document.querySelector('#clear-bag').addEventListener('click',()=>{items.clear();renderBag();document.querySelector('#shop-status').textContent='Bag emptied.';});
document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-category]').forEach(item=>{item.toggleAttribute('active',item===button);item.setAttribute('aria-pressed',String(item===button));});
 document.querySelectorAll('[data-product]').forEach(item=>{item.hidden=button.dataset.category!=='all'&&item.dataset.product!==button.dataset.category;});
}));`,
  },
  planner: {
    name: 'Planning app', use: 'A studio’s opening week, with every item under its day and a count of what is left.', height: 760,
    html: `${templateStyle}<style>
.planner { --ds-page-nav:calc(8 * var(--ds-unit)); }
.planner-add ds-input { flex:1 1 calc(10 * var(--ds-unit)); width:auto; max-width:calc(20 * var(--ds-unit)); }
.planner-week { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:var(--ds-unit); }
.planner-item { display:flex; align-items:flex-start; gap:calc(var(--ds-unit) / 2); min-width:0; cursor:pointer; }
.planner-item > div { flex:1; display:grid; grid-template-columns:minmax(0,1fr); min-width:0; }
.planner-item ds-text { overflow-wrap:anywhere; }
@container (width < 60lh) {
 .planner-week { grid-template-columns:minmax(0,1fr); gap:calc(2 * var(--ds-unit)); }
 .planner-day { grid-template-columns:calc(8 * var(--ds-unit)) minmax(0,1fr); }
}
@container (width < 40lh) { .planner-day { grid-template-columns:minmax(0,1fr); gap:calc(var(--ds-unit) / 2); } }
</style><ds-page layout="sidebar" drawer fill class="planner" data-ds-surface>
      <div slot="nav" class="t-stack">${part.text('Studio', 'strong')}<ds-sidebar label="Whose week" id="planner-nav"></ds-sidebar></div>
      <div slot="header" class="t-between">${part.text('Everyone’s week', 'strong id="planner-view"')}${part.text('19–23 October', 'tone="muted"')}</div>
      <div class="t">
        <div class="t-section">
          ${part.title('We open on Friday. 7 things left.', 'id="planner-title"')}
          <div class="t-tight"><div class="t-row planner-add"><ds-input id="planner-new" aria-label="New item" placeholder="What needs doing?"></ds-input><ds-select><select id="planner-day" aria-label="Day"><option value="0">Monday</option><option value="1">Tuesday</option><option value="2">Wednesday</option><option value="3">Thursday</option><option value="4">Friday</option></select></ds-select><ds-button id="planner-add" primary>Add item</ds-button></div>${part.status('planner-status')}</div>
          <div id="planner-week" class="planner-week"></div>
        </div>
        <section class="t-split">${part.heading('How we shoot it')}<div class="t-stack">${part.copy('Set the chair beside the window. Shoot the full room first, then the grain of the wood, the handle and the edge of the cup.')}${part.copy('Bring six wide pictures and three tall ones to Tuesday’s review.')}</div></section>
      </div></ds-page>`,
    script: `const navigation = document.querySelector('#planner-nav');
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const people = ['Alex','Mika','Ren'];
const items = [{name:'Shoot the collection',day:0,owner:'Mika',done:false},{name:'Order the print paper',day:0,owner:'Ren',done:true},{name:'Review the pictures',day:1,owner:'Alex',done:false},{name:'Choose the opening picture',day:1,owner:'Mika',done:false},{name:'Send the print files',day:2,owner:'Ren',done:false},{name:'Write the opening note',day:3,owner:'Alex',done:false},{name:'Check every price',day:3,owner:'Ren',done:false},{name:'Open the collection page',day:4,owner:'Alex',done:false}];
let person = '';
const say = words => { document.querySelector('#planner-status').textContent = words; };
const left = owner => items.filter(item => !item.done && (!owner || item.owner === owner)).length;
function words(text, attributes = []) {
 const element = document.createElement('ds-text');
 for (const [name, value] of [['literal',''],['wrap',''],...attributes]) element.setAttribute(name, value);
 element.textContent = text;
 return element;
}
function count() {
 const open = left(person), things = open + (open === 1 ? ' thing' : ' things') + ' left.';
 document.querySelector('#planner-title').textContent = 'We open on Friday. ' + (person ? (open ? person + ' has ' + things : person + ' is done.') : (open ? things : 'Everything is done.'));
 document.querySelector('#planner-view').textContent = (person || 'Everyone') + '’s week';
 navigation.items = [{id:'',label:'Everyone'},...people.map(name => ({id:name,label:name}))].map(item => ({...item,id:item.id || 'everyone',meta:String(left(item.id)),current:item.id === person}));
}
function row(item) {
 const label = document.createElement('label'); label.className = 'planner-item';
 const face = document.createElement('ds-checkbox'), check = document.createElement('input');
 check.type = 'checkbox'; check.checked = item.done; face.append(check);
 const copy = document.createElement('div'), name = words(item.name);
 const tone = () => { if (item.done) name.setAttribute('tone','muted'); else name.removeAttribute('tone'); };
 tone(); copy.append(name, words(item.owner || 'Nobody yet', [['size','small'],['tone','muted']])); label.append(face, copy);
 check.addEventListener('change', () => { item.done = check.checked; tone(); count(); say(item.name + (item.done ? ' is done.' : ' is open again.')); });
 return label;
}
function render() {
 document.querySelector('#planner-week').replaceChildren(...days.map((day, index) => {
  const section = document.createElement('section'); section.className = 't-stack planner-day';
  const title = words(day + ' ' + (19 + index) + (index ? '' : ', today'), [['role','heading'],['aria-level','2'],...(index ? [['tone','muted']] : [['strong','']])]);
  const list = document.createElement('div'); list.className = 't-stack';
  const shown = items.filter(item => item.day === index && (!person || item.owner === person));
  list.append(...(shown.length ? shown.map(row) : [words('Nothing planned', [['tone','muted']])]));
  section.append(title, list);
  return section;
 }));
 count();
}
function add() {
 const input = document.querySelector('#planner-new'), name = input.value.trim(), day = Number(document.querySelector('#planner-day').value);
 if (!name) { input.focus(); say('Write what needs doing first.'); return; }
 items.push({name,day,owner:person,done:false}); input.value = ''; render(); say(name + ' is on ' + days[day] + '.');
}
navigation.addEventListener('sidebar-activate', event => { person = event.detail.id === 'everyone' ? '' : event.detail.id; say(''); render(); document.querySelector('ds-page').closeDrawer(); });
document.querySelector('#planner-add').addEventListener('click', add);
document.querySelector('#planner-new').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) add(); });
render();`,
  },
  finance: {
    name: 'Finance app', use: 'A ledger that opens on the balance, with a month of payments that every figure adds up from.', height: 800,
    html: `${templateStyle}<style>
.finance-figures { display:flex; flex-wrap:wrap; gap:calc(2 * var(--ds-unit)); }
.finance-search { width:calc(12 * var(--ds-unit)); max-width:100%; }
</style><ds-page layout="sidebar" drawer fill data-ds-surface>
      <div slot="nav" class="t-stack">${part.text('Ledger', 'strong')}<ds-sidebar label="Accounts" id="finance-nav"></ds-sidebar></div>
      <div slot="header" class="t-between">${part.text('All accounts', 'strong id="finance-view"')}${part.choices('Month', 'month', ['October', 'September'])}</div>
      <div class="t">
        <section class="t-section">
          <div class="t-between"><div class="t-tight">${part.title('€18,420 in hand', 'id="finance-balance"')}${part.text('On 19 October, across two accounts', 'id="finance-date" tone="muted" wrap')}</div><div class="finance-figures"><ds-stat id="finance-in" label="Money in" value="6200" format="money" currency="EUR" literal></ds-stat><ds-stat id="finance-out" label="Money out" value="408.8" format="money" currency="EUR" literal></ds-stat></div></div>
          <ds-chart id="finance-chart" kind="area" rows="10" labels dates aria-label="Balance for each day of the month"></ds-chart>
        </section>
        <section class="t-section">${part.heading('Where the money went')}<div id="finance-spending" class="t-columns"></div></section>
        <section class="t-section">
          <div class="t-between">${part.heading('Payments')}<ds-input id="finance-search" class="finance-search" type="search" aria-label="Find a payment" placeholder="Find a payment"></ds-input></div>
          <div class="t-tight">${part.choices('Filter the payments', 'filter', ['All', 'Money in', 'Money out'])}${part.status('finance-status')}</div>
          <ds-table id="finance-payments" label="Payments"></ds-table>
        </section>
      </div></ds-page>`,
    script: `${part.choose}
const nav = document.querySelector('#finance-nav');
const names = {all:'All accounts',personal:'Personal',business:'Business'};
const months = {
 october:{name:'October',short:'Oct',days:19,opening:{personal:4428.8,business:8200},payments:[{day:19,name:'North studio',category:'Client payment',amount:3200,account:'business'},{day:18,name:'Corner market',category:'Groceries',amount:-42.8,account:'personal'},{day:17,name:'Rail ticket',category:'Travel',amount:-86,account:'personal'},{day:16,name:'Print workshop',category:'Production',amount:-280,account:'business'},{day:15,name:'Oak house',category:'Client payment',amount:3000,account:'business'}]},
 september:{name:'September',short:'Sep',days:30,opening:{personal:4517.2,business:5860},payments:[{day:28,name:'North studio',category:'Client payment',amount:2800,account:'business'},{day:26,name:'Corner market',category:'Groceries',amount:-56.4,account:'personal'},{day:21,name:'Print workshop',category:'Production',amount:-340,account:'business'},{day:14,name:'Rail ticket',category:'Travel',amount:-120,account:'business'},{day:12,name:'Corner bookshop',category:'Books',amount:-32,account:'personal'}]},
};
let account = 'all', month = months.october, filter = 'all';
const sum = rows => Math.round(rows.reduce((total, row) => total + row.amount, 0) * 100) / 100;
const money = value => new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(value) ? 0 : 2,maximumFractionDigits:2}).format(value);
const payments = id => month.payments.filter(row => id === 'all' || row.account === id);
const opening = id => id === 'all' ? month.opening.personal + month.opening.business : month.opening[id];
const balance = (id, day = month.days) => Math.round((opening(id) + sum(payments(id).filter(row => row.day <= day))) * 100) / 100;
const chart = document.querySelector('#finance-chart');
new ResizeObserver(() => { chart.unit = 20 * (parseFloat(getComputedStyle(chart).getPropertyValue('--ds-sf')) || 1); }).observe(chart);
chart.format = value => '€' + Math.round(value).toLocaleString('en-IE');
chart.dateFormat = time => Math.round(time / 86400) + 1 + ' ' + month.short;
const table = document.querySelector('#finance-payments');
table.columns = [{key:'name',label:'Name'},{key:'category',label:'Category'},{key:'date',label:'Date'},{key:'amount',label:'Amount',numeric:true}];
function list() {
 const query = document.querySelector('#finance-search').value.trim().toLowerCase();
 const shown = payments(account).filter(row => (filter === 'all' || (filter === 'money in' ? row.amount > 0 : row.amount < 0)) && (row.name + ' ' + row.category).toLowerCase().includes(query));
 table.data = shown.map(row => ({name:row.name,category:row.category,date:row.day + ' ' + month.short,amount:new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(row.amount)}));
 document.querySelector('#finance-status').textContent = shown.length ? shown.length + (shown.length === 1 ? ' payment' : ' payments') : 'No payment fits. Try another word or show all.';
}
function spending(rows, spent) {
 const totals = new Map();
 for (const row of rows) totals.set(row.category, (totals.get(row.category) || 0) - row.amount);
 document.querySelector('#finance-spending').replaceChildren(...[...totals].sort((a, b) => b[1] - a[1]).map(([category, amount]) => {
  const block = document.createElement('div'), line = document.createElement('div'), share = document.createElement('ds-progress');
  block.className = 't-tight'; line.className = 't-between';
  for (const words of [category, money(Math.round(amount * 100) / 100)]) { const text = document.createElement('ds-text'); text.setAttribute('literal',''); text.textContent = words; line.append(text); }
  share.setAttribute('value', String(amount / spent)); share.setAttribute('label', category + ', share of money out');
  block.append(line, share);
  return block;
 }));
}
function render() {
 const rows = payments(account), income = rows.filter(row => row.amount > 0), costs = rows.filter(row => row.amount < 0);
 nav.items = Object.entries(names).map(([id, label]) => ({id,label,meta:money(balance(id)),current:id === account}));
 document.querySelector('#finance-view').textContent = names[account];
 document.querySelector('#finance-balance').textContent = money(balance(account)) + ' in hand';
 document.querySelector('#finance-date').textContent = 'On ' + month.days + ' ' + month.name + ', ' + (account === 'all' ? 'across two accounts' : 'in the ' + account + ' account');
 document.querySelector('#finance-in').value = sum(income);
 document.querySelector('#finance-out').value = Math.abs(sum(costs));
 chart.timeRange = [0, (month.days - 1) * 86400];
 chart.data = Array.from({length:month.days}, (_, index) => ({time:index * 86400,value:balance(account, index + 1)}));
 spending(costs, Math.abs(sum(costs)));
 list();
}
nav.addEventListener('sidebar-activate', event => { account = event.detail.id; render(); document.querySelector('ds-page').closeDrawer(); });
document.querySelectorAll('[data-month]').forEach(button => button.addEventListener('click', () => { month = months[button.dataset.month]; choose('[data-month]', button); render(); }));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; choose('[data-filter]', button); list(); }));
document.querySelector('#finance-search').addEventListener('input', list);
render();`,
  },
  product: {
    name: 'Product showcase', use: 'A headphone page with the set, the price and the bag under the headline and one large picture.', height: 860,
    html: `${templateStyle}<style>
.product-title { --ds-typeface-regular:var(--ds-typeface-compressed); --ds-display-text-size:100px; line-height:calc(5 * var(--ds-unit)); }
.product-picture { overflow:hidden; border-radius:var(--ds-radius); }
@container (width < 40lh) {
 .product-title { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
 .product-picture ds-image { width:calc(100% * 16 / 9); max-width:none; margin-inline-start:calc(100% * -7 / 18); }
}
</style><ds-page layout="column" measure="52" data-ds-surface>
      <div slot="header" class="t-between">${part.text('Sound 01', 'strong')}${part.text('Bag · 0', 'id="product-bag"')}</div>
      <div class="t">
        <div class="t-section">
          ${part.text('Press play. Stay a while.', 'size="display" class="t-title product-title" wrap role="heading" aria-level="1"')}
          <div class="t-split">${part.lead('Wired headphones for a whole record, from the first track to the last.')}<div class="t-tight"><div class="t-between">${part.choices('Choose a set', 'set', ['Headphones', 'With travel case'])}${part.text('€249', 'strong id="product-price"')}</div><div><ds-button primary data-add-set>Add to bag</ds-button></div>${part.status('product-status')}</div></div>
          <div class="product-picture">${part.photo('headphones.jpg', 'Pale mint headphones with a mint cable, lying flat where pink paper meets mint paper', '16 / 9', 'loading="eager"')}</div>
        </div>
        <section class="t-section">${part.heading('Simple all the way round')}<div class="t-columns">
          <div class="t-tight">${part.text('A cable', 'strong wrap role="heading" aria-level="3"')}${part.copy('Plug in and listen. There is nothing to pair.')}</div>
          <div class="t-tight">${part.text('One colour', 'strong wrap role="heading" aria-level="3"')}${part.copy('The band, the cups and the cable are all pale mint.')}</div>
          <div class="t-tight">${part.text('Flat cups', 'strong wrap role="heading" aria-level="3"')}${part.copy('Both cups lie flat on the table between records.')}</div>
        </div></section>
        <section class="t-split">${part.heading('In the box')}<div class="t-stack"><ds-text literal id="product-box" class="t-copy" wrap>Headphones with their cable.</ds-text><div><ds-button primary data-add-set>Add to bag</ds-button></div>${part.status('product-box-status')}</div></section>
      </div></ds-page>`,
    script: `${part.choose}
const sets = {'headphones':{name:'Headphones',price:249,box:'Headphones with their cable.'},'with travel case':{name:'Headphones with travel case',price:279,box:'Headphones with their cable, and a travel case that holds both.'}};
const answers = ['#product-status','#product-box-status'].map(id => document.querySelector(id));
let set = sets.headphones, count = 0;
document.querySelectorAll('[data-set]').forEach(button => button.addEventListener('click', () => {
 set = sets[button.dataset.set]; choose('[data-set]', button);
 document.querySelector('#product-price').textContent = '€' + set.price;
 document.querySelector('#product-box').textContent = set.box;
 answers.forEach(answer => { answer.textContent = ''; });
}));
document.querySelectorAll('[data-add-set]').forEach((button, index) => button.addEventListener('click', () => {
 count++; document.querySelector('#product-bag').textContent = 'Bag · ' + count;
 answers.forEach((answer, place) => { answer.textContent = place === index ? set.name + ' added to your bag for €' + set.price + '.' : ''; });
}));`,
  },
};
