import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { choices, choose, copy, heading, icon, lead, photo, status, templateStyle, text, title } from './template-parts';

const at = (page = '') => `/examples/layouts/birdie${page && `-${page}`}/`;

const style = `${templateStyle}<style>
.t a { color:inherit; text-underline-offset:calc(2px * var(--ds-sf, 1)); }
.birdie-header { max-width:calc(58 * var(--ds-unit)); margin-inline-start:max(0px, round(down, calc((100% - 58 * var(--ds-unit)) / 2), var(--ds-unit))); }
.birdie-footer { margin-top:calc(4 * var(--ds-unit)); }
.birdie-birds { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,calc(9 * var(--ds-unit))),1fr)); gap:calc(2 * var(--ds-unit)); }
.birdie-three { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,calc(16 * var(--ds-unit))),1fr)); gap:calc(2 * var(--ds-unit)); }
.birdie-bird, .birdie-entry { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(var(--ds-unit) / 2); align-content:start; min-width:0; }
.birdie-entry { grid-template-columns:calc(5 * var(--ds-unit)) minmax(0,1fr); gap:var(--ds-unit); }
.birdie-words { display:grid; grid-template-columns:minmax(0,1fr); align-content:start; min-width:0; }
.birdie-words > div { margin-top:calc(var(--ds-unit) / 2); }
.birdie-search { flex:1; max-width:calc(20 * var(--ds-unit)); min-width:min(100%,calc(12 * var(--ds-unit))); }
.birdie-player { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:0 calc(var(--ds-unit) / 2); align-items:end; }
.birdie-player > ds-progress { grid-column:1 / -1; }
.birdie-figure { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(var(--ds-unit) / 2); margin:0; }
@container (width < 40lh) {
 .birdie-birds { grid-template-columns:minmax(0,1fr); gap:var(--ds-unit); }
 .birdie-bird { grid-template-columns:calc(6 * var(--ds-unit)) minmax(0,1fr); gap:var(--ds-unit); }
}
@container (width < 15lh) {
 .birdie-bird { grid-template-columns:minmax(0,1fr); }
}
</style>`;

type Bird = { id: string; name: string; mark: string; habitat: string; alt: string };
const HABITATS = ['Garden', 'Woodland', 'Wetland', 'Coast', 'Farmland'];
const BIRDS: Bird[] = [
  { id: 'robin', name: 'European robin', mark: 'Orange face and breast', habitat: 'Garden', alt: 'A robin with an orange face and breast on a mossy stump' },
  { id: 'blue-tit', name: 'Eurasian blue tit', mark: 'Blue cap, yellow breast', habitat: 'Garden', alt: 'A blue tit with a blue cap on a mossy branch' },
  { id: 'great-tit', name: 'Great tit', mark: 'Black head, yellow breast', habitat: 'Garden', alt: 'A great tit with a black head, white cheek and yellow breast' },
  { id: 'blackbird', name: 'Common blackbird', mark: 'The male is black with an orange bill', habitat: 'Garden', alt: 'A male blackbird with an orange bill and eye ring' },
  { id: 'goldfinch', name: 'European goldfinch', mark: 'Red face, yellow wing bar', habitat: 'Garden', alt: 'A goldfinch with a red face and a yellow wing bar' },
  { id: 'starling', name: 'Common starling', mark: 'Glossy, with pale spots', habitat: 'Garden', alt: 'A glossy starling with pale spots, standing in grass' },
  { id: 'wren', name: 'Eurasian wren', mark: 'Small and brown, tail held up', habitat: 'Woodland', alt: 'A small brown wren singing with its tail up' },
  { id: 'woodpecker', name: 'Great spotted woodpecker', mark: 'Black and white, red under the tail', habitat: 'Woodland', alt: 'A black and white woodpecker with red under its tail, on a trunk' },
  { id: 'jay', name: 'Eurasian jay', mark: 'Pinkish brown, blue wing patch', habitat: 'Woodland', alt: 'A pinkish-brown jay with a blue wing patch' },
  { id: 'long-tailed-tit', name: 'Long-tailed tit', mark: 'Round body, very long tail', habitat: 'Woodland', alt: 'A round, white-headed long-tailed tit on a bare branch' },
  { id: 'kingfisher', name: 'Common kingfisher', mark: 'Blue back, orange breast', habitat: 'Wetland', alt: 'A blue and orange kingfisher on a cut branch, looking left' },
  { id: 'heron', name: 'Grey heron', mark: 'Tall and grey, black head plume', habitat: 'Wetland', alt: 'A grey heron walking over bare ground in mist' },
  { id: 'swan', name: 'Mute swan', mark: 'White, with an orange bill', habitat: 'Wetland', alt: 'A mute swan on dark, glittering water' },
  { id: 'mallard', name: 'Mallard', mark: 'The male has a green head', habitat: 'Wetland', alt: 'A male mallard with a green head on a pond' },
  { id: 'crane', name: 'Red-crowned crane', mark: 'White body, red crown', habitat: 'Wetland', alt: 'A red-crowned crane with its bill to the snow' },
  { id: 'puffin', name: 'Atlantic puffin', mark: 'Broad bill with orange stripes', habitat: 'Coast', alt: 'A puffin with a striped bill against a blue sea' },
  { id: 'oystercatcher', name: 'Eurasian oystercatcher', mark: 'Black and white, long orange bill', habitat: 'Coast', alt: 'A black and white oystercatcher with a long orange bill, on a rock' },
  { id: 'barn-owl', name: 'Western barn owl', mark: 'Pale, heart-shaped face', habitat: 'Farmland', alt: 'A pale barn owl among yellow flowers' },
  { id: 'swallow', name: 'Barn swallow', mark: 'Blue back, rust-red throat', habitat: 'Farmland', alt: 'A swallow with a blue back and a rust-red throat, on a pipe' },
  { id: 'kestrel', name: 'Common kestrel', mark: 'Rust-brown back, dark spots', habitat: 'Farmland', alt: 'A male kestrel with a grey head and a spotted breast' },
];
const bird = (id: string) => BIRDS.find(entry => entry.id === id)!;
const picture = (id: string, attrs = '') => photo(`birdie-${id}.jpg`, bird(id).alt, '1 / 1', attrs);
const muted = (words: string, attrs = '') => text(words, `tone="muted" wrap ${attrs}`);
const name = (id: string, level: number) => text(id === 'robin' ? `<a href="${at('species')}">${bird(id).name}</a>` : bird(id).name, `strong wrap role="heading" aria-level="${level}"`);
const add = (id: string, look = 'secondary') => `<div><ds-button ${look} data-list="${id}" data-name="${bird(id).name}" label="Add to my list: ${bird(id).name}">Add to my list</ds-button></div>`;
const cover = (id: string, line = bird(id).mark) => `<article class="birdie-bird">${picture(id)}<div class="birdie-words">${name(id, 3)}${muted(line)}</div></article>`;
const button = (words: string, page: string, look = 'secondary') => `<div><ds-button ${look} href="${at(page)}">${words}</ds-button></div>`;

const footer = `<ds-footer slot="footer" class="t-edge birdie-footer" brand="Birdie" href="${at()}" tagline="A field guide to twenty birds" literal year="2026" preferences="theme" columns='${JSON.stringify([
  { heading: 'Guide', links: [{ label: 'Birds', href: at('discover') }, { label: 'European robin', href: at('species') }, { label: 'Life list', href: at('watcher') }] },
  { heading: 'Outside', links: [{ label: 'Tønder Marsh', href: at('place') }, { label: 'Field notes', href: at('notes') }] },
])}'><span slot="legal" style="min-width:0">${muted('Photographs from Unsplash.')}</span></ds-footer>`;
const page = (current: string, content: string) => {
  const link = (target: string, words: string) => `<a href="${at(target)}"${target === current ? ' aria-current="page"' : ''}>${words}</a>`;
  return `${style}<ds-header class="birdie-header" brand="Birdie" href="${at()}" literal>${link('discover', 'Birds')}${link('place', 'Places')}${link('notes', 'Field notes')}${link('watcher', 'Life list')}</ds-header>
<ds-page layout="column" measure="56" data-ds-surface>
<div class="t">
${content}
</div>
${footer}
</ds-page>`;
};

const home = page('', `
  <section class="t-split">
    <div class="t-section">${title('Meet a bird. Learn its name.')}${lead('Birdie is a field guide to twenty birds, each with a picture and a mark to know it by.')}${button('Find your bird', 'discover', 'primary')}</div>
    ${picture('kingfisher', 'loading="eager"')}
  </section>
  <section class="t-section">
    ${heading('Start with five from the garden')}
    <div class="birdie-birds">${['robin', 'blue-tit', 'great-tit', 'blackbird', 'goldfinch'].map(id => cover(id)).join('')}</div>
  </section>
  <section class="t-split">
    <article class="t-stack">${picture('starling')}${heading('Watch starlings at dusk')}${copy('In spring and autumn they gather over Tønder Marsh in Denmark. See when to go and what else to look for.')}${button('Visit the marsh', 'place')}</article>
    <article class="t-stack">${picture('crane')}${heading('The cranes that dance on snow')}${copy('In winter the red-crowned cranes of Hokkaido bow, leap and toss grass in the air.')}${button('Read the story', 'story')}</article>
  </section>
  <section class="t-split">${heading('Keep a list of your own')}<div class="t-stack">${copy('Add each bird the day you first meet it. The whole guide is your checklist, from the robin by the door to the puffin on the cliff.')}${button('Open my list', 'watcher')}</div></section>`);

const discover = page('discover', `
  <section class="t-section">
    <div class="t-section">${title('Find your bird')}${lead('Type what you noticed, such as a colour. Or choose where you were.')}</div>
    <div class="t-stack">
      <div class="t-between"><ds-input id="birdie-search" class="birdie-search" type="search" label="What did you see?" placeholder="Yellow breast"></ds-input>${choices('Habitat', 'habitat', ['All', ...HABITATS])}</div>
      <div class="t-between">${text('20 birds', 'id="birdie-found" role="status"')}${button('Open my list', 'watcher', 'primary')}</div>
      ${status('birdie-status')}
    </div>
    <div class="birdie-birds">
      ${BIRDS.map(entry => `<article class="birdie-bird" data-bird="${entry.habitat.toLowerCase()}" data-words="${`${entry.name} ${entry.mark} ${entry.habitat}`.toLowerCase()}">${picture(entry.id)}<div class="birdie-words">${name(entry.id, 2)}${muted(entry.mark)}${add(entry.id)}</div></article>`).join('')}
    </div>
  </section>`);

const recording = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/29/120401-132827_Erithacus_rubecula.ogg/120401-132827_Erithacus_rubecula.ogg.mp3';
const species = page('species', `
  <section class="t-split">
    <div class="t-section">
      <div class="t-tight">${title('European robin')}${muted('Erithacus rubecula')}</div>
      ${lead('Look for the orange face and breast. Listen for a thin, clear song, even in winter.')}
      <div class="t-tight">${add('robin', 'primary')}${status('birdie-status')}</div>
      <div class="t-tight">
        <div class="birdie-player"><ds-button secondary icon id="birdie-play" aria-label="Play" aria-pressed="false" data-src="${recording}">${icon('play-alt')}</ds-button>${text('Spring song', 'strong id="birdie-playing"')}${text('0:53', 'tone="muted" id="birdie-length"')}<ds-progress id="birdie-progress" value="0" label="Played"></ds-progress></div>
        <ds-list heading="Recording" literal id="birdie-calls"><ds-row interactive data-call="Spring song"><ds-text class="ds-row__name" literal>Spring song</ds-text><ds-text class="ds-row__value" literal>0:53</ds-text></ds-row></ds-list>
        ${muted('Recorded in Doische, Belgium, by <a href="https://commons.wikimedia.org/wiki/File:120401-132827_Erithacus_rubecula.ogg">Gilles San Martin</a>. <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.')}
        ${status('birdie-sound')}
      </div>
    </div>
    ${picture('robin', 'loading="eager"')}
  </section>
  <section class="t-columns" aria-label="Measures"><ds-stat figure="14 cm" label="Length" caption="Bill to tail" literal></ds-stat><ds-stat figure="20–22 cm" label="Wingspan" caption="Tip to tip" literal></ds-stat><ds-stat figure="14–21 g" label="Weight" caption="Like three or four sheets of A4" literal></ds-stat><ds-stat figure="4–5" label="Eggs" caption="In a usual clutch" literal></ds-stat></section>
  <section class="birdie-three">
    <div class="t-stack">${heading('Know it')}${copy('Male and female look alike. Young birds are brown and speckled, with no orange until they moult in their first summer.')}</div>
    <div class="t-stack">${heading('Hear it')}${copy('Both sexes sing to hold a winter territory. A dry tick, often in quick bursts, is a sign of alarm. So is a thin, high whistle.')}</div>
    <div class="t-stack">${heading('Find it')}${copy('Turn some soil and wait. Robins follow gardeners, and larger animals, for the worms and insects they uncover.')}</div>
  </section>
  <section class="t-section">
    ${heading('Often in the same garden')}
    <div class="birdie-birds">${['blue-tit', 'great-tit', 'blackbird', 'wren', 'starling'].map(id => cover(id)).join('')}</div>
    ${button('Find your bird', 'discover')}
  </section>`);

const place = page('place', `
  <section class="t-section">
    ${title('Tønder Marsh')}
    ${lead('Flat, wet meadows behind the Danish Wadden Sea. In spring and autumn, starlings fill the evening sky.')}
    <div><ds-button primary href="https://www.openstreetmap.org/#map=12/54.93/8.75" target="_blank" rel="noopener">Show on a map</ds-button></div>
    <figure class="birdie-figure">${photo('birdie-marsh.jpg', 'The head and long neck of a grey heron above flat grass', '16 / 9', 'loading="eager"')}<figcaption>${muted('A grey heron looks out over the grass.')}</figcaption></figure>
  </section>
  <section class="t-section">
    ${heading('When to go')}
    <div class="t-columns">${[
      ['Spring', 'March to May', 'Starlings gather from mid-March to mid-April. Come before sunset. Swallows arrive in April.'],
      ['Summer', 'June to August', 'Swallows hunt low over the grass. Oystercatchers breed here. Starlings start to gather again in mid-August.'],
      ['Autumn', 'September to November', 'Until late October, starling flocks turn over the reeds at dusk, then drop in to sleep.'],
      ['Winter', 'December to February', 'Most starlings have left. Look for the swans and geese that spend the winter here.'],
    ].map(([season, months, words]) => `<div class="t-tight">${text(season!, 'strong role="heading" aria-level="3"')}${muted(months!)}${copy(words!)}</div>`).join('')}</div>
  </section>
  <section class="t-section">
    ${heading('Five birds to look for')}
    <div class="birdie-birds">${[['starling', 'Spring and autumn, at dusk'], ['swallow', 'April to September'], ['oystercatcher', 'Breeds in the marsh'], ['heron', 'Seen at the salt lake'], ['swan', 'Breeds in the marsh']].map(([id, when]) => cover(id!, when)).join('')}</div>
    ${button('Find your bird', 'discover')}
  </section>`);

const watcher = page('watcher', `
  <section class="t-section">
    ${title('Your life list')}
    ${lead('Add a bird the day you first meet it. Your list stays in this browser.')}
    ${text('0 of 20 birds met', 'id="birdie-count" size="display" class="t-heading" wrap')}
    ${button('Find your bird', 'discover', 'primary')}
    ${status('birdie-status')}
  </section>
  ${HABITATS.map(habitat => `<section class="t-section">${heading(habitat)}<div class="birdie-three">${BIRDS.filter(entry => entry.habitat === habitat).map(({ id }) => `<article class="birdie-entry">${picture(id)}<div class="birdie-words">${name(id, 3)}${muted('Not met yet', `data-day="${id}"`)}${add(id)}</div></article>`).join('')}</div></section>`).join('')}`);

const crane = () => photo('birdie-crane-wide.jpg', 'A red-crowned crane bending to the snow with its bill open', '16 / 9', 'loading="eager"');
const note = (id: string, words: string, body: string) => `<article class="t-stack">${picture(id)}<div class="t-tight">${text(words, 'strong wrap role="heading" aria-level="3"')}${copy(body)}</div></article>`;
const notes = page('notes', `
  <section class="t-section">
    ${title('Stand still. See more birds.')}
    ${lead('Notes on what birds do, for the next time you are outside.')}
    <div class="t-section"><div class="t-stack">${heading('The cranes that dance on snow')}${copy('In winter the red-crowned cranes of Hokkaido bow, leap and toss grass in the air.')}${button('Read the story', 'story', 'primary')}</div>${crane()}</div>
  </section>
  <section class="t-section">
    ${heading('Six things to look for')}
    <div class="birdie-three">
      ${note('robin', 'A robin singing at night', 'In towns, robins may sing after dark, sometimes beside a street lamp. Stop and listen on the way home.')}
      ${note('wren', 'A loud song from a small bird', 'A wren weighs about ten grams and fills a hedge with sound. Listen for the fast trill near the end.')}
      ${note('swallow', 'A drink without landing', 'Swallows drink on the wing. Watch still water for a bird that skims it with an open bill.')}
      ${note('kingfisher', 'A whistle before the blue', 'A kingfisher often calls as it flies. Hear a sharp whistle, then look low along the water.')}
      ${note('barn-owl', 'A hunter that listens', 'The face of a barn owl gathers sound like a dish. It can find a vole in the grass without seeing it.')}
      ${note('oystercatcher', 'A bill that opens shells', 'Some oystercatchers hammer a mussel open. Others slip the bill between the shells and prise them apart.')}
    </div>
  </section>`);

const story = page('notes', `
  <article class="t">
    <div class="t-section">
      ${title('The cranes that dance on snow')}
      ${lead('In winter the red-crowned cranes of Hokkaido gather on frozen fields. They bow, leap and toss grass in the air.')}
      ${button('See all notes', 'notes')}
      <figure class="birdie-figure">${crane()}<figcaption>${muted('A red-crowned crane picks at the snow.')}</figcaption></figure>
    </div>
    <div class="t-section">
      <div class="t-stack">${copy('A pair calls together. For each note from the male, the female gives two or three.')}${copy('They stand about a metre and a half tall, white with a dark neck, black on the male and pearl grey on the female. The red crown is bare skin, not feathers.')}</div>
      <div class="t-stack">${heading('Why they dance')}${copy('A crane bows, leaps and runs with its wings spread. It may pick up grass or leaves and toss them in the air.')}${copy('Dancing helps a pair to form a bond and to keep it. Young birds dance too, long before they have a mate.')}</div>
      <div class="t-stack">${heading('Almost gone')}${copy('By the early twentieth century the cranes of Hokkaido were thought to be lost. In the 1920s a small group was found in the Kushiro marsh.')}${copy('People protected the marsh and put out grain in winter. Well over a thousand cranes now live in eastern Hokkaido.')}</div>
      <div class="t-stack">${heading('If you go')}${copy('Go between November and March, when the cranes gather to feed. Come early, dress for standing still and keep your distance.')}${button('Find your bird', 'discover', 'primary')}</div>
    </div>
  </article>`);

const script = `${choose}
const found = document.querySelector('#birdie-found');
if (found) {
  let habitat = 'all', words = '';
  const filter = () => {
    let count = 0;
    document.querySelectorAll('[data-bird]').forEach(bird => {
      bird.hidden = (habitat !== 'all' && bird.dataset.bird !== habitat) || !words.split(/\\s+/).every(word => bird.dataset.words.includes(word));
      if (!bird.hidden) count++;
    });
    found.textContent = count ? count + (count === 1 ? ' bird' : ' birds') : 'No birds. Try a colour, or All.';
  };
  document.querySelectorAll('[data-habitat]').forEach(button => button.addEventListener('click', () => { choose('[data-habitat]', button); habitat = button.dataset.habitat; filter(); }));
  document.querySelector('#birdie-search').addEventListener('input-change', event => { words = event.detail.value.trim().toLowerCase(); filter(); });
}
let met = {};
try { met = JSON.parse(localStorage.getItem('birdie-list')) || {}; } catch {}
const showList = () => {
  document.querySelectorAll('[data-list]').forEach(button => {
    const on = Boolean(met[button.dataset.list]);
    button.textContent = on ? 'Remove from my list' : 'Add to my list';
    button.setAttribute('label', button.textContent + ': ' + button.dataset.name);
  });
  document.querySelectorAll('[data-day]').forEach(line => {
    const day = met[line.dataset.day];
    line.textContent = day ? 'Met ' + new Date(day + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not met yet';
  });
  const count = document.querySelector('#birdie-count');
  if (count) count.textContent = document.querySelectorAll('[data-day]').length - [...document.querySelectorAll('[data-day]')].filter(line => !met[line.dataset.day]).length + ' of 20 birds met';
};
if (Object.keys(met).length) showList();
document.querySelectorAll('[data-list]').forEach(button => button.addEventListener('click', () => {
  const { list, name } = button.dataset;
  if (met[list]) delete met[list];
  else { const now = new Date(); met[list] = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'); }
  let kept = true;
  try { localStorage.setItem('birdie-list', JSON.stringify(met)); } catch { kept = false; }
  showList();
  document.querySelector('#birdie-status').textContent = name + (met[list] ? ' added' : ' removed') + (kept ? '.' : ' until you close this page.');
}));
const play = document.querySelector('#birdie-play');
if (play) {
  const progress = document.querySelector('#birdie-progress'), sound = document.querySelector('#birdie-sound');
  let audio;
  const sync = () => {
    const on = !audio.paused && !audio.ended;
    play.setAttribute('aria-pressed', String(on));
    play.setAttribute('aria-label', on ? 'Pause' : 'Play');
    play.querySelector('ds-icon').setAttribute('type', on ? 'pause' : 'play-alt');
    progress.value = audio.duration > 0 ? audio.currentTime / audio.duration : 0;
  };
  const start = () => {
    if (!audio) {
      audio = new Audio();
      for (const event of ['play', 'pause', 'ended', 'timeupdate', 'error']) audio.addEventListener(event, sync);
    }
    if (!audio.getAttribute('src') || audio.error) audio.src = play.dataset.src;
    sound.textContent = '';
    audio.play().catch(error => { if (error.name !== 'AbortError') sound.textContent = 'The recording could not play. Try again.'; });
  };
  play.addEventListener('click', () => { if (audio && !audio.paused) audio.pause(); else start(); });
  document.querySelectorAll('[data-call]').forEach(row => row.addEventListener('ds-row-press', () => { if (audio && audio.readyState > 0) audio.currentTime = 0; start(); }));
}`;

const example = (name: string, use: string, html: string): LayoutExample => ({ name, use, height: 900, library: library('birdie'), html, script });

export const BIRDIE_EXAMPLES: Record<string, LayoutExample> = {
  birdie: example('Birdie', 'The front page of a bird guide: one bird beside the promise, five from the garden, a marsh to visit and a story to read.', home),
  'birdie-discover': example('Birdie · Discover', 'A guide to twenty birds that you search by colour, mark or name, or narrow by habitat.', discover),
  'birdie-species': example('Birdie · Species', 'One species, the European robin: its portrait, a real recording of its song, its measures and how to find it.', species),
  'birdie-place': example('Birdie · Place', 'A marsh to visit, with what each season brings and five birds to look for.', place),
  'birdie-watcher': example('Birdie · Watcher', 'A life list to keep: every bird in the guide by habitat, with the day you first met it.', watcher),
  'birdie-notes': example('Birdie · Field notes', 'Field notes led by one story, with six short observations to read on the spot.', notes),
  'birdie-story': example('Birdie · Story', 'One story from the field notes: a headline, a wide photograph and a single column of writing.', story),
};
