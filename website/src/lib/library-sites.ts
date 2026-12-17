import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { choices, choose, copy, heading, lead, photo, status, templateStyle, text, title } from './template-parts';

const siteStyle = `${templateStyle}<style>
@container (width < 40lh) { .site-answer { min-height:calc(2 * var(--ds-unit)); } }
</style>`;
type Link = [label: string, href: string];
const header = (brand: string, links: Link[], action = '') =>
  `<ds-header slot="header" class="t-edge" brand="${brand}" href="#top" literal>${links.map(([label, href]) => `<a href="${href}">${label}</a>`).join('')}${action}</ds-header>`;
const footer = (brand: string, tagline: string, links: Link[]) =>
  `<ds-footer slot="footer" class="t-edge t-foot" brand="${brand}" href="#top" tagline="${tagline}" literal year="2026" preferences="theme" columns='${JSON.stringify([{ heading: 'On this page', links: links.map(([label, href]) => ({ label, href })) }])}'></ds-footer>`;

const haloLinks: Link[] = [['One day', '#day'], ['Details', '#details'], ['Colours', '#choose']];
const bikeLinks: Link[] = [['Bikes', '#bikes'], ['Compare', '#compare'], ['Test ride', '#ride']];
const tideLinks: Link[] = [['Line-up', '#line-up'], ['Tickets', '#tickets'], ['Getting there', '#travel']];
const relayLinks: Link[] = [['How it works', '#steps'], ['Plans', '#plans'], ['Changes', '#changes']];
const atlasLinks: Link[] = [['The lake', '#lake'], ['The path', '#path'], ['The bag', '#packing'], ['Letter', '#letter']];

const hours: Array<[time: string, name: string, words: string, left: number]> = [
  ['08:00', 'Breakfast', 'Stand it by the kettle. It plays the same in every direction, so it has no front to point at you.', 12],
  ['12:00', 'The park', 'Carry it by the strap. Rain is fine.', 8],
  ['16:00', 'The desk', 'Turn the ring on top to bring it down to a murmur.', 4],
  ['20:00', 'Dinner', 'Put it on the cable while you eat. It is full again two hours later.', 0],
];
const lineUp: Array<[day: string, acts: Array<[name: string, time: string, stage: string]>]> = [
  ['Friday', [['Sea Glass', '17:00', 'Dune'], ['Mira Sol', '19:30', 'Beach'], ['Night Ferry', '22:00', 'Beach']]],
  ['Saturday', [['The Harbour Choir', '14:00', 'Tent'], ['Low Sun', '18:00', 'Dune'], ['Big Wave Club', '21:30', 'Beach']]],
  ['Sunday', [['Morning Swim', '12:00', 'Dune'], ['Salt Strings', '16:00', 'Tent'], ['Last Light', '20:00', 'Beach']]],
];
const steps: Array<[benefit: string, words: string, session: string]> = [
  ['See a branch before you merge it', 'Every branch gets its own address. Send the link to the people who need to look. It goes away with the branch.', '$ git push origin new-header\nPreview  new-header.relay.example'],
  ['Merge, and it is live', 'A push to main builds the project and puts it online. If the build fails, the version before it stays up.', '$ git push origin main\nBuilt    main\nLive     shop.relay.example'],
  ['Read what happened', 'Follow requests from the terminal you are already in. Narrow them by time, path or status.', '$ relay logs --since 10m\n12:04    GET  /cart      200\n12:05    GET  /checkout  500'],
  ['Go back with one command', 'Earlier versions are kept. Return to the last one first and find the fault afterwards.', '$ relay rollback\nLive     the version from 11:58'],
];
const changes: Array<[date: string, name: string, words: string]> = [
  ['20 Oct', 'Deploy from a pull request', 'Comment /deploy and the branch goes live.'],
  ['13 Oct', 'Share a log', 'Copy a link to the exact lines.'],
  ['6 Oct', 'Filter by status', 'Show only the requests that failed.'],
];
const stories: Array<[id: string, name: string, words: string]> = [
  ['lake', 'Wait by the lake', 'What the mountain does when the sun is low'],
  ['path', 'Follow the old trees', 'A path that bends so you cannot see the end'],
  ['packing', 'Carry less', 'Five things, and a reason for each'],
];
const story = ([id, name]: (typeof stories)[number], paragraphs: string[], picture = '') =>
  `<article id="${id}" class="t-section">${picture}<div class="atlas-story">${heading(name)}<div class="t-stack">${paragraphs.map(copy).join('')}</div></div></article>`;

export const LIBRARY_SITES: Record<string, LayoutExample> = {
  speaker: {
    name: 'Speaker launch', use: 'A speaker launch told in words in the Graphite library: white paper, one day on one charge and four colours to choose from.', height: 900,
    library: library('graphite'),
    html: `${siteStyle}<style>
.halo-title { --ds-display-text-size:100px; line-height:calc(5 * var(--ds-unit)); }
.halo-hour { display:grid; grid-template-columns:calc(10 * var(--ds-unit)) minmax(0,1fr) calc(10 * var(--ds-unit)); gap:calc(2 * var(--ds-unit)); align-items:start; }
.halo-time { --ds-display-text-size:60px; line-height:calc(3 * var(--ds-unit)); }
.halo-swatch { display:inline-flex; align-items:flex-end; gap:calc(var(--ds-unit) / 4); }
.halo-colours { display:flex; flex-wrap:wrap; gap:calc(var(--ds-unit) / 2); }
.halo-details { display:grid; grid-template-columns:calc(8 * var(--ds-unit)) minmax(0,1fr); gap:0 var(--ds-unit); margin:0; }
.halo-details dd { margin:0; }
@container (width < 40lh) {
 .halo-title { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
 .halo-hour { grid-template-columns:calc(5 * var(--ds-unit)) minmax(0,1fr) calc(8 * var(--ds-unit)); gap:var(--ds-unit); }
 .halo-time { --ds-display-text-size:30px; line-height:calc(2 * var(--ds-unit)); }
}
@container (width < 30lh) { .halo-hour { grid-template-columns:minmax(0,1fr); gap:calc(var(--ds-unit) / 2); } }
</style><ds-page id="top" layout="column" measure="60" data-ds-surface>
${header('Halo', haloLinks, '<ds-button slot="actions" href="#choose" data-bag-count>Bag · 0</ds-button>')}
<div class="t">
  <section class="t-section">
    ${text('Play it all day. Charge it at dinner.', 'size="display" class="t-title halo-title" wrap role="heading" aria-level="1"')}
    ${lead('Halo is a small round speaker that plays for twelve hours on one charge.')}
    <div class="t-tight"><div><ds-button primary data-add>Add to bag</ds-button></div>${status('halo-status')}</div>
  </section>
  <section id="day" class="t-section" aria-label="One day on one charge">
    ${hours.map(([time, name, words, left]) => `<div class="halo-hour">${text(time, 'size="display" class="halo-time"')}<div class="t-tight">${heading(name)}${copy(words)}</div><div class="t-tight">${text(left ? `${left} hours left` : 'Time to charge', 'tone="muted"')}<ds-progress value="${left}" max="12" label="Battery at ${time}" literal></ds-progress></div></div>`).join('')}
  </section>
  <section id="details" class="t-split">
    ${heading('Small enough to carry')}
    <dl class="halo-details">${[['Size', '11 cm across'], ['Weight', '540 g'], ['Battery', '12 hours, replaceable'], ['Charging', 'USB-C, 2 hours'], ['Water', 'Safe in rain']].map(([term, value]) => `<dt>${text(term!, 'tone="muted"')}</dt><dd>${text(value!, 'wrap')}</dd>`).join('')}</dl>
  </section>
  <section id="choose" class="t-split">
    <div class="t-tight">${heading('Pick the one you want to see')}<ds-text id="colour-words" class="t-copy site-answer" literal wrap role="status">Snow is a soft white with a grey base.</ds-text></div>
    <div class="t-stack">
      <div class="halo-colours" role="group" aria-label="Colour">${[['Snow', '#f4f4f4'], ['Midnight', '#1e1e1e'], ['Sky', '#69d8fb'], ['Coral', '#ff5f5f']].map(([name, value], index) => `<ds-button control="host" data-colour="${name}" aria-pressed="${index === 0}"${index === 0 ? ' active' : ''}><span class="halo-swatch"><ds-swatch value="${value}"></ds-swatch>${name}</span></ds-button>`).join('')}</div>
      ${text('€199', 'size="display" class="t-heading"')}
      <div class="t-row"><ds-button primary data-add>Add to bag</ds-button><ds-button id="bag-empty" disabled>Empty bag</ds-button></div>
      <ds-text id="bag-content" class="site-answer" literal wrap>Your bag is empty.</ds-text>
    </div>
  </section>
</div>
${footer('Halo', 'A small round speaker', haloLinks)}
</ds-page>`,
    script: `${choose}
const words = { Snow: 'Snow is a soft white with a grey base.', Midnight: 'Midnight is nearly black and has a black base.', Sky: 'Sky is a clear light blue with a white base.', Coral: 'Coral is a warm red with a white base.' };
const bag = new Map();
let colour = 'Snow';
function renderBag() {
 const count = [...bag.values()].reduce((sum, number) => sum + number, 0);
 document.querySelectorAll('[data-bag-count]').forEach(button => { button.textContent = 'Bag · ' + count; });
 document.querySelector('#bag-content').textContent = count ? [...bag].map(([name, number]) => number + ' × ' + name).join(', ') + ', €' + count * 199 + '. Nothing is charged here.' : 'Your bag is empty.';
 document.querySelector('#bag-empty').toggleAttribute('disabled', count === 0);
}
document.querySelectorAll('[data-colour]').forEach(button => button.addEventListener('click', () => { choose('[data-colour]', button); colour = button.dataset.colour; document.querySelector('#colour-words').textContent = words[colour]; }));
document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => { bag.set(colour, (bag.get(colour) || 0) + 1); renderBag(); document.querySelector('#halo-status').textContent = colour + ' is in your bag. The other colours are below.'; }));
document.querySelector('#bag-empty').addEventListener('click', () => { bag.clear(); renderBag(); document.querySelector('#halo-status').textContent = ''; document.querySelector('#choose [data-add]').focus(); });`,
  },
  bike: {
    name: 'Bike maker', use: 'An electric bike maker in the Grove library: green paper, square corners and three bikes compared by their figures.', height: 900,
    library: library('grove'),
    html: `${siteStyle}<style>
.alder-figures { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:calc(2 * var(--ds-unit)); --ds-display-text-size:60px; --ds-stat-lines:3.5; }
@container (width < 40lh) { .alder-figures { gap:var(--ds-unit); --ds-display-text-size:40px; --ds-stat-lines:2.5; } }
@container (width < 30lh) { .alder-figures { grid-template-columns:minmax(0,1fr); } }
</style><ds-page id="top" layout="column" measure="56" data-ds-surface>
${header('Alder', bikeLinks)}
<div class="t">
  <section class="t-section">
    ${title('Choose a bike. Ride it first.')}
    ${lead('Three electric bikes: one for town, one for gravel and one that carries the shopping.')}
    <div><ds-button primary href="#ride">Book a test ride</ds-button></div>
  </section>
  <section id="bikes" class="t-section" aria-label="Bikes">
    <div class="t-stack">${choices('Bike', 'bike', ['City', 'Gravel', 'Cargo'])}<ds-text id="bike-words" class="t-copy site-answer" literal wrap role="status">City has its gears inside the hub, away from rain and trouser legs.</ds-text></div>
    <div class="alder-figures"><ds-stat id="range" figure="120 km" label="Range" caption="On one charge" literal></ds-stat><ds-stat id="weight" figure="19 kg" label="Weight" caption="With the battery" literal></ds-stat><ds-stat id="price" value="2490" format="money" currency="EUR" whole label="Price" caption="With lights and lock" literal></ds-stat></div>
  </section>
  <section id="compare" class="t-section">
    ${heading('The three side by side')}
    <ds-table id="bike-table" label="City, Gravel and Cargo compared"></ds-table>
  </section>
  <section id="ride" class="t-split">
    <div class="t-tight">${heading('Half an hour on your own')}${copy('We fit the saddle, lend you a helmet and suggest a route with a hill in it. Then you ride.')}</div>
    <div class="t-stack">
      <div class="t-between"><ds-text id="ride-bike" literal wrap>You are riding City.</ds-text><ds-button href="#bikes">Change bike</ds-button></div>
      <div class="t-row"><ds-calendar picker id="ride-day" label="Day" literal placeholder="Choose a day"></ds-calendar><ds-select><select id="ride-shop" aria-label="Shop"><option>Copenhagen</option><option>Aarhus</option><option>Odense</option></select></ds-select></div>
      <div><ds-button primary id="ride-book">Book a test ride</ds-button></div>
      ${status('ride-status')}
    </div>
  </section>
</div>
${footer('Alder', 'Electric bikes', bikeLinks)}
</ds-page>`,
    script: `${choose}
const bikes = {
 city: { name: 'City', range: 120, weight: 19, price: 2490, gears: '5, in the hub', tyres: '42 mm', words: 'City has its gears inside the hub, away from rain and trouser legs.' },
 gravel: { name: 'Gravel', range: 140, weight: 17, price: 2990, gears: '11', tyres: '45 mm', words: 'Gravel is the lightest of the three and goes furthest on a charge.' },
 cargo: { name: 'Cargo', range: 90, weight: 34, price: 3990, gears: 'Stepless', tyres: '55 mm', words: 'Cargo has a low box in front, so the weight sits near the road.' },
};
let chosen = bikes.city;
const euros = price => '€' + String(price).replace(/(\\d)(\\d{3})$/, '$1,$2');
const compare = (feature, read) => ({ feature, city: read(bikes.city), gravel: read(bikes.gravel), cargo: read(bikes.cargo) });
const table = document.querySelector('#bike-table');
table.columns = [{ key: 'feature', label: '' }, { key: 'city', label: 'City' }, { key: 'gravel', label: 'Gravel' }, { key: 'cargo', label: 'Cargo' }];
table.data = [compare('Range', bike => bike.range + ' km'), compare('Weight', bike => bike.weight + ' kg'), compare('Gears', bike => bike.gears), compare('Tyres', bike => bike.tyres), compare('Price', bike => euros(bike.price))];
document.querySelectorAll('[data-bike]').forEach(button => button.addEventListener('click', () => {
 choose('[data-bike]', button);
 chosen = bikes[button.dataset.bike];
 document.querySelector('#range').figure = chosen.range + ' km';
 document.querySelector('#weight').figure = chosen.weight + ' kg';
 document.querySelector('#price').value = chosen.price;
 document.querySelector('#bike-words').textContent = chosen.words;
 document.querySelector('#ride-bike').textContent = 'You are riding ' + chosen.name + '.';
 document.querySelector('#ride-status').textContent = '';
}));
const rideDay = document.querySelector('#ride-day');
rideDay.addEventListener('ds-calendar-toggle', () => {
 const now = new Date();
 rideDay.setAttribute('min', [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'));
});
document.querySelector('#ride-book').addEventListener('click', () => {
 const day = (rideDay.value || '').split('/')[0];
 const date = day && new Date(day.slice(0, 10) + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
 document.querySelector('#ride-status').textContent = date ? chosen.name + ' on ' + date + ' in ' + document.querySelector('#ride-shop').value + '. No booking is sent from this page.' : 'Choose a day first.';
});`,
  },
  festival: {
    name: 'Festival', use: 'A music festival in the Bloom library: pink paper, a line-up set like a poster and tickets that add up as you choose.', height: 900,
    library: library('bloom'),
    html: `${siteStyle}<style>
.tide-days { gap:calc(4 * var(--ds-unit)); }
.tide-day { display:grid; grid-template-columns:calc(10 * var(--ds-unit)) minmax(0,1fr); gap:calc(2 * var(--ds-unit)); align-items:start; }
.tide-acts { display:grid; gap:var(--ds-unit); margin:0; padding:0; list-style:none; }
.tide-act { display:flex; flex-wrap:wrap; align-items:flex-end; gap:0 var(--ds-unit); }
.tide-name { --ds-typeface-regular:var(--ds-typeface-compressed); --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
.tide-act:nth-child(2) .tide-name { --ds-display-text-size:60px; line-height:calc(3 * var(--ds-unit)); }
.tide-act:nth-child(3) .tide-name { --ds-display-text-size:100px; line-height:calc(5 * var(--ds-unit)); }
@container (width < 40lh) {
 .tide-day { grid-template-columns:minmax(0,1fr); gap:var(--ds-unit); }
 .tide-name { --ds-display-text-size:30px; }
 .tide-act:nth-child(2) .tide-name { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
 .tide-act:nth-child(3) .tide-name { --ds-display-text-size:60px; line-height:calc(3 * var(--ds-unit)); }
}
</style><ds-page id="top" layout="column" measure="56" data-ds-surface>
${header('Low Tide', tideLinks)}
<div class="t">
  <section class="t-section">
    ${title('Come for the music. Stay for the sea.')}
    ${lead('Nine acts on the beach at Marram Bay, from 13 to 15 August 2027.')}
    <div><ds-button primary href="#tickets">Get tickets</ds-button></div>
  </section>
  <section id="line-up" class="t-section tide-days" aria-label="Line-up">
    ${lineUp.map(([day, acts]) => `<div class="tide-day">${heading(day)}<ul class="tide-acts">${acts.map(([name, time, stage]) => `<li class="tide-act">${text(name, 'size="display" class="tide-name" wrap role="heading" aria-level="3"')}${text(`${time}, ${stage}`, 'tone="muted"')}</li>`).join('')}</ul></div>`).join('')}
  </section>
  <section id="tickets" class="t-split">
    <div class="t-tight">${heading('Tickets')}${copy('Every ticket opens all three stages: Beach, Dune and Tent.')}</div>
    <div class="t-stack">
      ${choices('Kind of ticket', 'ticket', ['One day', 'Weekend', 'Weekend and tent'])}
      <ds-text id="ticket-words" class="t-copy site-answer" literal wrap role="status">Friday, Saturday or Sunday. Choose the day at the gate.</ds-text>
      <div class="t-between"><ds-select><select id="ticket-count" aria-label="Number of tickets"><option value="1">1 ticket</option><option value="2" selected>2 tickets</option><option value="3">3 tickets</option><option value="4">4 tickets</option></select></ds-select><ds-stat id="ticket-total" value="138" format="money" currency="EUR" whole label="2 × One day" literal></ds-stat></div>
      <div><ds-button primary id="ticket-get">Get tickets</ds-button></div>
      ${status('ticket-status')}
    </div>
  </section>
  <section id="travel" class="t-section">
    ${heading('Getting there')}
    <div class="t-columns">
      <div class="t-tight">${text('By train', 'strong role="heading" aria-level="3"')}${copy('Walk from the station to the sea. It takes twenty minutes, and the path is signed.')}</div>
      <div class="t-tight">${text('By bike', 'strong role="heading" aria-level="3"')}${copy('Leave it in the racks by the north gate. Bring your own lock.')}</div>
      <div class="t-tight">${text('By car', 'strong role="heading" aria-level="3"')}${copy('Park in town and walk the last part. There is no parking at the beach.')}</div>
    </div>
  </section>
</div>
${footer('Low Tide', 'Music on the beach', tideLinks)}
</ds-page>`,
    script: `${choose}
const tickets = {
 'one day': { name: 'One day', price: 69, words: 'Friday, Saturday or Sunday. Choose the day at the gate.' },
 'weekend': { name: 'Weekend', price: 149, words: 'All three days. Come and go as you like.' },
 'weekend and tent': { name: 'Weekend and tent', price: 219, words: 'All three days and a pitch in the dunes. Bring your own tent.' },
};
let ticket = tickets['one day'];
const count = () => Number(document.querySelector('#ticket-count').value);
function total() {
 const stat = document.querySelector('#ticket-total');
 stat.value = ticket.price * count(); stat.label = count() + ' × ' + ticket.name;
 document.querySelector('#ticket-words').textContent = ticket.words;
 document.querySelector('#ticket-status').textContent = '';
}
document.querySelectorAll('[data-ticket]').forEach(button => button.addEventListener('click', () => { choose('[data-ticket]', button); ticket = tickets[button.dataset.ticket]; total(); }));
document.querySelector('#ticket-count').addEventListener('change', total);
document.querySelector('#ticket-get').addEventListener('click', () => { document.querySelector('#ticket-status').textContent = count() + ' × ' + ticket.name + ', €' + ticket.price * count() + '. Nothing is charged here.'; });`,
  },
  platform: {
    name: 'Developer platform', use: 'A developer platform in the Signal library: code type throughout, each step shown as a command and its output.', height: 900,
    library: library('signal'),
    html: `${siteStyle}<style>
.relay-command { --ds-display-text-size:30px; }
.relay-steps { gap:calc(4 * var(--ds-unit)); }
.relay-session { margin:0; font:inherit; line-height:var(--ds-unit); white-space:pre-wrap; overflow-wrap:anywhere; }
.relay-change { display:grid; grid-template-columns:calc(4 * var(--ds-unit)) minmax(0,1fr); gap:var(--ds-unit); }
</style><ds-page id="top" layout="column" measure="56" data-ds-surface>
${header('Relay', relayLinks)}
<div class="t">
  <section class="t-section">
    ${title('Push to main. It goes live.')}
    ${lead('Relay builds your project and puts it online each time you merge.')}
    <div class="t-tight"><ds-text id="relay-command" size="display" class="relay-command" literal wrap>relay deploy</ds-text><div><ds-button primary id="relay-copy">Copy command</ds-button></div>${status('relay-status')}</div>
  </section>
  <section id="steps" class="t-section relay-steps" aria-label="How it works">
    ${steps.map(([benefit, words, session]) => `<div class="t-split"><pre class="relay-session">${session}</pre><div class="t-tight">${heading(benefit)}${copy(words)}</div></div>`).join('')}
  </section>
  <section id="plans" class="t-section">
    <div class="t-between">${heading('Plans')}${choices('Billing', 'billing', ['Monthly', 'Yearly'])}</div>
    <ds-table id="plan-table" label="Plans compared"></ds-table>
    <ds-text id="billing-note" class="t-copy site-answer" literal wrap tone="muted" role="status">For each person, every month.</ds-text>
  </section>
  <section id="changes" class="t-split">
    ${heading('What changed lately')}
    <div class="t-stack">${changes.map(([date, name, words]) => `<div class="relay-change">${text(date, 'tone="muted"')}<div>${text(name, 'strong wrap role="heading" aria-level="3"')}<div>${copy(words)}</div></div></div>`).join('')}</div>
  </section>
</div>
${footer('Relay', 'From merge to live', relayLinks)}
</ds-page>`,
    script: `${choose}
const table = document.querySelector('#plan-table');
table.columns = [{ key: 'feature', label: '' }, { key: 'hobby', label: 'Hobby' }, { key: 'team', label: 'Team' }, { key: 'company', label: 'Company' }];
function showPlans(yearly) {
 table.data = [
  yearly ? { feature: 'Price', hobby: '€0', team: '€16', company: '€72' } : { feature: 'Price', hobby: '€0', team: '€20', company: '€90' },
  { feature: 'Projects', hobby: '1', team: 'Unlimited', company: 'Unlimited' },
  { feature: 'Previews', hobby: 'Yes', team: 'Yes', company: 'Yes' },
  { feature: 'Logs', hobby: '1 day', team: '7 days', company: '30 days' },
  { feature: 'Single sign-on', hobby: 'No', team: 'No', company: 'Yes' },
 ];
 document.querySelector('#billing-note').textContent = yearly ? 'For each person, every month. Paid once a year: €192 for Team, €864 for Company.' : 'For each person, every month.';
}
document.querySelectorAll('[data-billing]').forEach(button => button.addEventListener('click', () => { choose('[data-billing]', button); showPlans(button.dataset.billing === 'yearly'); }));
document.querySelector('#relay-copy').addEventListener('click', async () => {
 const status = document.querySelector('#relay-status');
 try { await navigator.clipboard.writeText('relay deploy'); status.textContent = 'Copied. Paste it in your project folder.'; }
 catch { status.textContent = 'Your browser blocked the copy. Select the command above instead.'; }
});
showPlans(false);`,
  },
  magazine: {
    name: 'Travel magazine', use: 'A walking magazine in the Lagoon library: blue paper, a tall cover picture beside the contents and three short stories to read.', height: 900,
    library: library('lagoon'),
    html: `${siteStyle}<style>
.atlas-cover { display:grid; grid-template-columns:minmax(0,3fr) minmax(0,2fr); gap:calc(2 * var(--ds-unit)); align-items:start; }
.atlas-picture { --ds-corner-size:var(--ds-card-corner-size); }
.atlas-link { display:grid; justify-items:start; color:inherit; text-decoration:none; }
.atlas-link:focus-visible { outline:none; }
.atlas-link:is(:hover,:focus-visible) .t-heading { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:calc(var(--ds-unit) / 5); }
.atlas-story { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,calc(29 * var(--ds-unit))); gap:calc(2 * var(--ds-unit)); align-items:start; }
.atlas-story .t-copy { --ds-text-size:20px; line-height:calc(1.5 * var(--ds-unit)); }
@container (width < 40lh) { .atlas-story { grid-template-columns:minmax(0,1fr) minmax(0,2fr); } }
@container (width < 30lh) { .atlas-cover, .atlas-story { grid-template-columns:minmax(0,1fr); } .atlas-story { gap:var(--ds-unit); } }
</style><ds-page id="top" layout="column" measure="56" data-ds-surface>
${header('Atlas', atlasLinks)}
<div class="t">
  <section class="atlas-cover">
    <div class="t-section">
      ${title('Take the long way. Watch the light.')}
      ${lead('A magazine about places you reach on foot. This issue has three short stories.')}
      <div><ds-button primary href="#letter">Get the letter</ds-button></div>
      <nav class="t-stack" aria-label="In this issue">${stories.map(([id, name, words]) => `<a class="atlas-link" href="#${id}">${text(name, 'size="display" class="t-heading" wrap')}${text(words, 'wrap tone="muted"')}</a>`).join('')}</nav>
    </div>
    ${photo('lake.jpg', 'Low sun on a rocky mountain, reflected in a dark lake with pine trees on the far shore', '2 / 3', 'class="atlas-picture" loading="eager"')}
  </section>
  ${story(stories[0]!, ['Arrive early and the mountain is grey. Sit down anyway. When the sun drops low enough, its light catches the top of the rock first and leaves the trees in the dark.', 'Look at the water as much as the mountain. On a still evening the lake holds the same picture upside down, a little darker and a little softer. One fish is enough to break it.', 'Then the colour goes, quicker than you expect. Bring a lamp for the walk back.'])}
  ${story(stories[1]!, ['Someone planted these trees in two rows and left room for a path between them. The trunks are wider than you are now, and the bark is deep enough to lose a fingertip in.', 'A straight path shows you everything at once. This one bends, so you walk to find out. Go as far as the bend. Then look for the next one.'], photo('forest.webp', 'A gravel path curving between two rows of old trees with grass along the edges', '16 / 9', 'class="atlas-picture"'))}
  ${story(stories[2]!, ['Water, because you will want it before you think you will. A warm layer, for when you stop. Something to eat that survives being sat on.', 'A paper map, which needs no battery. A lamp, so that you can stay for the light. Leave the rest at home.'])}
  <section id="letter" class="t-split">
    <div class="t-tight">${heading('One place, every Sunday')}${copy('A short letter about somewhere to walk. It is free, and you can leave when you like.')}</div>
    <div class="t-stack"><ds-input id="letter-email" type="email" label="Email" placeholder="you@example.com"></ds-input><div><ds-button primary id="letter-join">Get the letter</ds-button></div>${status('letter-status')}</div>
  </section>
</div>
${footer('Atlas', 'Places you reach on foot', atlasLinks)}
</ds-page>`,
    script: `document.querySelector('#letter-join').addEventListener('click', () => {
 const email = (document.querySelector('#letter-email').value || '').trim();
 document.querySelector('#letter-status').textContent = /^\\S+@\\S+\\.\\S+$/.test(email) ? email + ' looks right. No letter is sent from this page.' : 'Write your email address first.';
});`,
  },
};
