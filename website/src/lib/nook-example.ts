import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { choices, choose, copy, heading, lead, status, templateStyle, text } from './template-parts';

const people = ['Mina', 'Tomas', 'Aiko'];
const tasks = [
  { name: 'Book the hall', person: 'Mina', date: '3 Nov', done: true },
  { name: 'Send the invitations', person: 'Tomas', date: '10 Nov', done: false },
  { name: 'Print the signs', person: 'Aiko', date: '17 Nov', done: false },
  { name: 'Borrow twelve tables', person: 'Mina', date: '20 Nov', done: false },
  { name: 'Thank the helpers', person: 'Tomas', date: '24 Nov', done: false },
];

const composition = `<style>
.nook-drawing { display:block; width:100%; max-width:calc(28 * var(--ds-unit)); height:auto; }
.nook-form { display:flex; flex-wrap:wrap; align-items:flex-end; gap:calc(var(--ds-unit) / 2); }
.nook-form ds-input { flex:1 1 calc(10 * var(--ds-unit)); width:auto; min-width:0; }
.nook-views { display:grid; grid-template-columns:minmax(0,1fr); }
.nook-views > * { grid-area:1 / 1; min-width:0; }
.nook-views > [data-off] { visibility:hidden; }
.nook-line { display:grid; grid-template-columns:minmax(0,1fr) calc(3 * var(--ds-unit)) calc(3 * var(--ds-unit)); gap:var(--ds-unit); align-items:start; }
.nook-task { display:grid; grid-template-columns:var(--ds-unit) minmax(0,1fr); gap:calc(var(--ds-unit) / 2); align-items:start; cursor:pointer; }
pre.nook-file { margin:0; font-family:var(--ds-typeface-mono); font-size:var(--ds-type-size-default); line-height:var(--ds-unit); white-space:pre-wrap; overflow-wrap:anywhere; }
.nook-footer { padding-block-start:calc(5 * var(--ds-unit)); }
@container (width < 30lh) {
 .nook-line { grid-template-columns:auto minmax(0,1fr); row-gap:0; padding-inline-start:calc(1.5 * var(--ds-unit)); }
 .nook-line > .nook-task { grid-column:1 / -1; margin-inline-start:calc(-1.5 * var(--ds-unit)); }
}
@container (width >= 40lh) { .nook-title { --ds-display-text-size:80px; --ds-display-text-tracking:-3px; line-height:calc(4 * var(--ds-unit)); } }
</style>`;

const drawing = `<svg class="nook-drawing" viewBox="0 0 400 320" role="img" aria-label="A line drawing of a house. Inside it stand a laptop and a phone, joined by a dashed line" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20 300H380M50 300V136M350 136V300"/>
  <path d="M28 152L200 24L372 152"/>
  <path d="M262 70V40H290V91"/>
  <rect x="88" y="180" width="124" height="80" rx="5"/>
  <path d="M86 260H214L226 272H74Z"/>
  <path d="M106 202H160M106 218H186M106 234H142"/>
  <rect x="266" y="188" width="46" height="84" rx="7"/>
  <path d="M276 206H302M276 218H296M276 230H302M284 262H294"/>
  <path d="M224 222H254" stroke-dasharray="3 5"/>
</svg>`;

const tryPage = '<ds-button href="#try" primary>Try a page</ds-button>';
const answer = (question: string, words: string) => `<div class="t-split">${heading(question)}${copy(words)}</div>`;

const html = `${templateStyle}${composition}<ds-page layout="column" measure="60" data-ds-surface>
  <div slot="header" class="t-between">${text('Nook', 'strong')}<ds-button href="#answers">Questions</ds-button></div>
  <div class="t">
    <section class="t-split">
      <div class="t-section">${text('Write together. Keep it at home.', 'size="display" class="t-title nook-title" wrap role="heading" aria-level="1"')}${lead('Nook keeps your team’s pages and lists on your own laptops and phones.')}<div>${tryPage}</div></div>
      ${drawing}
    </section>
    <section id="try" class="t-split">
      <div class="t-section">
        ${heading('One page, read three ways')}
        ${copy('Tick a task or add your own. Then read the same page as a list, by person or as a plain file.')}
        ${choices('Read the page as', 'view', ['List', 'People', 'File'])}
        <form id="nook-form" class="nook-form">
          <ds-input variant="field" id="nook-name" aria-label="Task" placeholder="Bring the lights"></ds-input>
          <ds-select><select id="nook-person" aria-label="Person">${people.map(person => `<option>${person}</option>`).join('')}</select></ds-select>
          <ds-button id="nook-add" secondary>Add task</ds-button>
        </form>
        ${status('nook-status')}
      </div>
      <div class="t-stack">
        ${heading('Autumn fair', 3)}
        <div class="nook-views">
          <div id="nook-list" class="t-tight" data-pane="list"></div>
          <div id="nook-people" class="t-stack" data-pane="people" data-off></div>
          <pre id="nook-file" class="nook-file" data-pane="file" data-off></pre>
        </div>
      </div>
    </section>
    <section id="answers" class="t-section">
      ${answer('Where is our work kept?', 'On the laptops and phones your team already uses, not on a server. Write offline, and your changes reach the others when you connect.')}
      ${answer('Who can read it?', 'Only the people you share a page with. Each page is locked before it leaves your device, so we cannot open it either.')}
      ${answer('What if we leave?', 'Take every page with you as a plain text file. It opens in any editor, with or without Nook.')}
    </section>
    <section class="t-section">${heading('Start with one page')}<div>${tryPage}</div></section>
  </div>
  <div slot="footer" class="nook-footer">${text('Nook, a private workspace for small teams', 'wrap')}</div>
</ds-page>`;

const script = `const tasks = ${JSON.stringify(tasks)};
const people = ${JSON.stringify(people)};
const at = id => document.querySelector('#nook-' + id);
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
${choose}
const words = (value, attrs = 'wrap') => '<ds-text literal ' + attrs + '>' + escape(value) + '</ds-text>';
const check = (task, index) => '<label class="nook-task"><ds-checkbox><input type="checkbox" data-task="' + index + '" aria-label="' + escape(task.name) + '"' + (task.done ? ' checked' : '') + '></ds-checkbox>' + words(task.name) + '</label>';
function writeFile() {
  at('file').textContent = ['# Autumn fair', '', ...tasks.map(task => '- [' + (task.done ? 'x' : ' ') + '] ' + task.name + ' (' + [task.person, task.date].filter(Boolean).join(', ') + ')')].join('\\n');
}
function render() {
  at('list').innerHTML = tasks.map((task, index) => '<div class="nook-line">' + check(task, index) + words(task.person) + words(task.date, 'tone="muted" wrap') + '</div>').join('');
  at('people').innerHTML = people.map(person => '<section class="t-tight">' + words(person, 'strong role="heading" aria-level="4"') + tasks.map((task, index) => task.person === person ? check(task, index) : '').join('') + '</section>').join('');
  writeFile();
}
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  choose('[data-view]', button);
  document.querySelectorAll('[data-pane]').forEach(pane => pane.toggleAttribute('data-off', pane.dataset.pane !== button.dataset.view));
}));
[at('list'), at('people')].forEach(pane => pane.addEventListener('change', event => {
  const index = event.target.dataset.task;
  if (index === undefined) return;
  tasks[index].done = event.target.checked;
  document.querySelectorAll('[data-task="' + index + '"]').forEach(input => { input.checked = tasks[index].done; });
  writeFile();
}));
function add() {
  const name = String(at('name').value || '').trim();
  if (!name) { at('status').textContent = 'Write the task first.'; at('name').focus(); return; }
  const person = at('person').value;
  tasks.push({ name, person, date: '', done: false });
  at('name').value = '';
  at('status').textContent = 'Added for ' + person + '.';
  render();
}
at('add').addEventListener('click', add);
at('form').addEventListener('submit', event => { event.preventDefault(); add(); });
render();`;

export const NOOK_EXAMPLE: LayoutExample = {
  name: 'Private workspace',
  use: 'A product home page for a private workspace: two short sentences, a page to try and three plain answers about where the work is kept.',
  height: 900,
  library: library('nook'),
  html,
  script,
};
