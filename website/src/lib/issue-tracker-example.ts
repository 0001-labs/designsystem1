import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { choices, choose, status, templateStyle, text } from './template-parts';

const issues = [
  ['Fleet connectivity resilience', 'Reduce rider impact during intermittent vehicle network connectivity.', 'Infrastructure', 1, 'Done', 'High'],
  ['Unprotected turn strategy', 'Improve planning for unprotected turns at busy intersections.', 'Vehicle intelligence', 1, 'In progress', 'High'],
  ['Incident response playbooks', 'Standardise procedures for handling production incidents.', 'Infrastructure', 1, 'Done', 'Medium'],
  ['Disaster recovery drills', 'Test regional recovery scenarios on a recurring basis.', 'Infrastructure', 1, 'Planned', 'Medium'],
  ['Map tile streaming', 'Reduce map loading delays under poor network conditions.', 'Mobile apps', 2, 'In progress', 'High'],
  ['Local payment methods', 'Support local payment methods and billing requirements in Japan.', 'Japan expansion', 2, 'At risk', 'High'],
  ['Backend latency reduction', 'Improve response times for core ride and dispatch services.', 'Infrastructure', 2, 'In progress', 'High'],
  ['Multi-agent prediction', 'Improve prediction accuracy in dense traffic situations.', 'Vehicle intelligence', 2, 'Planned', 'Medium'],
  ['Build pipeline hardening', 'Reduce flaky tests and keep release builds reliable.', 'Infrastructure', 2, 'Planned', 'Low'],
  ['Offline mode', 'Keep essential trip information available when connectivity is lost.', 'Mobile apps', 3, 'Planned', 'High'],
  ['Autoscaling improvements', 'Tune capacity for peak demand periods.', 'Infrastructure', 3, 'Planned', 'Medium'],
  ['Android interface parity', 'Align Android behaviour with the updated iOS designs.', 'Mobile apps', 3, 'Planned', 'Medium'],
  ['Tokyo launch', 'Prepare the initial autonomous service rollout in Tokyo.', 'Japan expansion', 4, 'In progress', 'High'],
  ['Geofencing boundaries', 'Define and validate initial service area boundaries.', 'Japan expansion', 4, 'Planned', 'Medium'],
  ['Kyoto launch', 'Prepare a limited service rollout in Kyoto.', 'Japan expansion', 4, 'Planned', 'Low'],
  ['Ride arrival accuracy', 'Reduce arrival-time jitter during live trips.', 'Mobile apps', 4, 'Planned', 'Low'],
].map(([title, description, team, quarter, status, priority], index) => ({ id: `RD-${101 + index}`, title, description, team, quarter, status, priority }));
const statuses = ['At risk', 'In progress', 'Planned', 'Done'];
const teams = ['Infrastructure', 'Mobile apps', 'Vehicle intelligence', 'Japan expansion'];

const composition = `<style>
.t-section { gap:calc(2 * var(--ds-unit)); }
.issue-tools { display:flex; flex-wrap:wrap; align-items:center; gap:var(--ds-unit); min-width:0; }
.issue-tools ds-input { flex:1 1 calc(22 * var(--ds-unit)); width:auto; min-width:0; }
.issue-groups { display:grid; grid-template-columns:minmax(0,1fr); gap:calc(6 * var(--ds-unit)); min-width:0; }
.issue-groups > section { display:grid; grid-template-columns:minmax(0,1fr); min-width:0; }
.issue-group { display:flex; align-items:center; gap:var(--ds-unit); min-height:var(--ds-row-height); }
.issue-row { --ds-row-align:center; --ds-row-gap:var(--ds-unit); --ds-row-padding:0px; min-height:var(--ds-row-height); }
.issue-code { flex:none; width:calc(3 * var(--ds-unit)); }
.issue-facts { display:grid; grid-template-columns:calc(13 * var(--ds-unit)) calc(14 * var(--ds-unit)) calc(8 * var(--ds-unit)); gap:calc(2 * var(--ds-unit)); align-items:center; min-height:var(--ds-row-height); }
.issue-fact { display:flex; align-items:center; gap:calc(var(--ds-unit) / 2); min-width:0; }
.issue-fact > ds-icon { flex:none; color:var(--ds-text-color-muted); }
.issue-fact > ds-icon[data-status="In progress"] { color:var(--ds-warning-color); }
.issue-fact > ds-icon[data-status="At risk"] { color:var(--ds-danger-color); }
.issue-fact > ds-icon[data-status="Done"] { color:var(--ds-success-color); }
.issue-fact > ds-select { --ds-button-background-color-secondary:transparent; }
.issue-detail { display:grid; grid-template-columns:minmax(0,1fr) calc(39 * var(--ds-unit)); gap:calc(2 * var(--ds-unit)); align-items:start; padding-block:var(--ds-unit) calc(3 * var(--ds-unit)); padding-inline-start:calc(7 * var(--ds-unit)); }
.issue-fields { display:grid; grid-template-columns:minmax(0,1fr); gap:var(--ds-unit); min-width:0; }
.issue-fields label { display:grid; grid-template-columns:minmax(0,1fr); min-width:0; }
.issue-settings label { grid-template-columns:calc(8 * var(--ds-unit)) minmax(0,1fr); align-items:center; }
@container (width < 80lh) {
 .issue-tools { width:100%; }
 .issue-groups { gap:calc(4 * var(--ds-unit)); }
 .issue-groups > section { gap:var(--ds-unit); }
 .issue-row { flex-wrap:wrap; row-gap:0; }
 .issue-row::part(target) { flex-basis:100%; }
 .issue-facts { display:flex; flex-wrap:wrap; column-gap:calc(2 * var(--ds-unit)); row-gap:0; }
 .issue-detail { grid-template-columns:minmax(0,1fr); padding-inline-start:0; }
}
@container (width < 45lh) {
 .issue-facts { display:grid; grid-template-columns:minmax(0,1fr) calc(8 * var(--ds-unit)); }
 .issue-fact:nth-child(2) { order:1; grid-column:1 / -1; }
}
</style>`;

export const ISSUE_TRACKER_EXAMPLE: LayoutExample = {
  name: 'Issue tracker',
  use: 'A product roadmap as one dense list: group it by quarter, status or team, change a status in its line and open an issue in place.',
  height: 760,
  library: library('slate'),
  html: `${templateStyle}${composition}<ds-page layout="column" measure="120" data-ds-surface>
  <div slot="header" class="t-between">
    ${text('Product roadmap', 'size="display" class="t-heading" wrap role="heading" aria-level="1"')}
    <div class="issue-tools">
      <ds-input variant="field" id="issue-search" type="search" aria-label="Search issues" placeholder="Search issues"></ds-input>
      <ds-select><select id="issue-team" aria-label="Show team">${['All teams', ...teams].map(team => `<option>${team}</option>`).join('')}</select></ds-select>
    </div>
  </div>
  <div class="t">
    <section class="t-section" aria-label="Issues">
      <form id="issue-form" class="issue-tools">
        <ds-input variant="field" id="issue-new" aria-label="Title of the new issue" placeholder="What needs to happen?"></ds-input>
        <ds-button id="issue-add" primary>Add issue</ds-button>
      </form>
      <div class="t-between">${choices('Group issues by', 'group', ['Quarter', 'Status', 'Team'])}${status('issue-status')}</div>
      <div id="issue-list" class="issue-groups"></div>
      <ds-empty id="issue-empty" literal heading="No issue matches" text="Try another word or choose All teams." hidden></ds-empty>
    </section>
  </div>
</ds-page>`,
  script: `const issues = ${JSON.stringify(issues)};
const statuses = ${JSON.stringify(statuses)};
const teams = ${JSON.stringify(teams)};
const priorities = ['High', 'Medium', 'Low'];
const quarters = [1, 2, 3, 4];
const at = id => document.querySelector('#issue-' + id);
const list = at('list');
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
${choose}
let grouping = 'quarter';
let openId = null;
let nextId = 117;
const groups = {
  quarter: quarters.map(value => ({ value, name: 'Quarter ' + value })),
  status: statuses.map(value => ({ value, name: value })),
  team: teams.map(value => ({ value, name: value })),
};
const words = (value, attrs = '') => '<ds-text literal ' + attrs + '>' + escape(value) + '</ds-text>';
const select = (issue, set, label, options, attrs = '') => '<ds-select ' + attrs + '><select data-set="' + set + '" aria-label="' + escape(label + ' of ' + issue.id) + '">' + options.map(option => '<option value="' + escape(option) + '"' + (option === issue[set] ? ' selected' : '') + '>' + (set === 'quarter' ? 'Quarter ' : '') + escape(option) + '</option>').join('') + '</select></ds-select>';
const detail = issue => '<div class="issue-detail"><div class="issue-fields"><label>' + words('Title') + '<ds-input variant="field" data-set="title" aria-label="Title of ' + issue.id + '" value="' + escape(issue.title) + '"></ds-input></label><label>' + words('Description') + '<ds-input variant="field" multiline rows="3" data-set="description" aria-label="Description of ' + issue.id + '" value="' + escape(issue.description) + '"></ds-input></label></div><div class="issue-fields issue-settings"><label>' + words('Quarter') + select(issue, 'quarter', 'Quarter', quarters) + '</label><label>' + words('Team') + select(issue, 'team', 'Team', teams) + '</label><label>' + words('Priority') + select(issue, 'priority', 'Priority', priorities) + '</label></div></div>';
const line = issue => '<div data-issue="' + issue.id + '"><ds-row auto interactive class="issue-row">' + words(issue.id, 'tone="muted" class="issue-code"') + words(issue.title, 'wrap data-title') + '<div slot="end" class="issue-facts"><div class="issue-fact"><ds-icon type="' + (issue.status === 'Planned' ? 'status' : 'health') + '" data-status="' + issue.status + '" aria-hidden="true"></ds-icon>' + select(issue, 'status', 'Status', statuses, 'chip') + '</div><div class="issue-fact">' + words(issue.team, 'tone="muted"') + '</div><div class="issue-fact"><ds-icon type="priority-' + issue.priority.toLowerCase() + '" aria-hidden="true"></ds-icon>' + words(issue.priority) + '</div></div></ds-row>' + (issue.id === openId ? detail(issue) : '') + '</div>';
const order = (a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) || priorities.indexOf(a.priority) - priorities.indexOf(b.priority);
const count = number => number + (number === 1 ? ' issue' : ' issues');
const say = message => { at('status').textContent = message; };
function render() {
  const query = String(at('search').value || '').trim().toLowerCase();
  const team = at('team').value;
  const matches = issues.filter(issue => (!team || team === 'All teams' || issue.team === team) && (issue.id + ' ' + issue.title + ' ' + issue.description).toLowerCase().includes(query)).sort(order);
  list.innerHTML = groups[grouping].map(group => {
    const members = matches.filter(issue => issue[grouping] === group.value);
    return members.length ? '<section aria-label="' + escape(group.name) + '"><div class="issue-group">' + words(group.name, 'strong role="heading" aria-level="2"') + words(count(members.length), 'tone="muted"') + '</div>' + members.map(line).join('') + '</section>' : '';
  }).join('');
  list.querySelectorAll('ds-row').forEach(row => { row.open = row.parentElement.dataset.issue === openId; });
  list.hidden = !matches.length;
  at('empty').hidden = matches.length > 0;
  return matches;
}
function show() {
  const matches = render();
  say(count(matches.length) + ', ' + matches.filter(issue => issue.status === 'At risk').length + ' at risk');
}
const within = (issue, selector) => list.querySelector('[data-issue="' + issue.id + '"] ' + selector);
const focusRow = issue => { const row = within(issue, 'ds-row'); Promise.resolve(row?.updateComplete).then(() => row?.focus()); };
const issueAt = target => { const holder = target.closest('[data-issue]'); return holder && issues.find(issue => issue.id === holder.dataset.issue); };
list.addEventListener('ds-row-press', event => {
  const issue = issueAt(event.target);
  if (!issue) return;
  openId = openId === issue.id ? null : issue.id;
  render();
  focusRow(issue);
});
list.addEventListener('input', event => {
  const issue = issueAt(event.target), set = event.target.dataset.set, value = String(event.target.value || '').trim();
  if (!issue || (set !== 'title' && set !== 'description')) return;
  if (set === 'title' && !value) { say('An issue needs a title.'); return; }
  issue[set] = value;
  if (set === 'title') { within(issue, '[data-title]').textContent = value; say(''); }
});
list.addEventListener('change', event => {
  const issue = issueAt(event.target), set = event.target.dataset.set;
  if (!issue) return;
  if (set === 'title') { event.target.value = issue.title; say(''); return; }
  if (set === 'description') return;
  issue[set] = set === 'quarter' ? Number(event.target.value) : event.target.value;
  render();
  say(issue.id + ': ' + (set === 'quarter' ? 'Quarter ' : '') + issue[set] + (set === 'priority' ? ' priority' : ''));
  within(issue, 'select[data-set="' + set + '"]')?.focus();
});
function add() {
  const title = String(at('new').value || '').trim();
  if (!title) { say('Give the issue a title first.'); at('new').focus(); return; }
  const team = at('team').value;
  const issue = { id: 'RD-' + nextId++, title, description: '', team: teams.includes(team) ? team : teams[0], quarter: 4, status: 'Planned', priority: 'Medium' };
  issues.push(issue);
  openId = issue.id;
  at('new').value = '';
  at('search').value = '';
  render();
  say(issue.id + ' added to Quarter 4.');
  focusRow(issue);
}
document.querySelectorAll('[data-group]').forEach(button => button.addEventListener('click', () => { choose('[data-group]', button); grouping = button.dataset.group; render(); }));
at('search').addEventListener('input', show);
at('team').addEventListener('change', show);
at('add').addEventListener('click', add);
at('form').addEventListener('submit', event => { event.preventDefault(); add(); });
show();`,
};
