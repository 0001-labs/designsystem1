import type { LayoutExample } from './layout-examples';
import * as part from './template-parts';

const choice = (name: string, on: boolean) => `<label class="settings-choice">${part.text(name, 'wrap')}<ds-switch><button type="button" role="switch" aria-label="${name}" aria-checked="${on}"></button></ds-switch></label>`;
const select = (label: string, id: string, options: [string, string][]) => `<label class="settings-field">${part.text(label)}<ds-select><select id="${id}" aria-label="${label}">${options.map(([value, name]) => `<option value="${value}">${name}</option>`).join('')}</select></ds-select></label>`;

export const SETTINGS_EXAMPLE: LayoutExample = {
  name: 'General settings',
  use: 'A settings page where every change applies at once and is answered in its own group.',
  height: 900,
  html: `${part.templateStyle}<style>
.settings-group { display:grid; grid-template-columns:calc(12 * var(--ds-unit)) minmax(0,1fr); gap:calc(2 * var(--ds-unit)); align-items:start; }
.settings-field { display:grid; grid-template-columns:minmax(0,1fr); align-content:start; min-width:0; }
.settings-choice { display:flex; justify-content:space-between; align-items:flex-end; gap:var(--ds-unit); cursor:pointer; }
@container (width < 40lh) { .settings-group { grid-template-columns:minmax(0,1fr); gap:var(--ds-unit); } }
</style><ds-page layout="column" measure="48" data-ds-surface>
  <div slot="header">${part.text('Studio', 'strong id="settings-workspace"')}</div>
  <div class="t">
    ${part.title('General settings')}
    <section class="settings-group">${part.heading('You')}<div class="t-stack">
      <div class="t-split">
        <ds-input data-field label="Name" value="Alex Morgan" autocomplete="name"></ds-input>
        <ds-input data-field label="Email" type="email" value="alex@example.com"></ds-input>
        <ds-input data-field data-workspace label="Workspace name" value="Studio"></ds-input>
      </div>
      ${part.status('settings-you-status')}
    </div></section>
    <section class="settings-group">${part.heading('Dates and times')}<div class="t-stack">
      <div class="t-columns">
        ${select('Time zone', 'settings-zone', [['Europe/London', 'London'], ['Europe/Copenhagen', 'Copenhagen'], ['Asia/Tokyo', 'Tokyo'], ['America/New_York', 'New York']])}
        ${select('Week starts on', 'settings-week', [['Monday', 'Monday'], ['Saturday', 'Saturday'], ['Sunday', 'Sunday']])}
        ${select('Clock', 'settings-clock', [['24', '24 hours'], ['12', '12 hours']])}
      </div>
      <ds-text id="settings-times-status" class="t-status" literal role="status" wrap>Your week starts on Monday. A call at 09:00 in London is at 09:00 for you.</ds-text>
    </div></section>
    <section class="settings-group">${part.heading('Email')}<div class="t-stack">
      ${choice('Comments and replies', true)}
      ${choice('Weekly summary', false)}
      ${choice('Product news', false)}
      ${part.copy('Messages about your account and its security always arrive.')}
      ${part.status('settings-email-status')}
    </div></section>
  </div>
</ds-page>`,
  script: `const say = (group, words) => { document.querySelector('#settings-' + group + '-status').textContent = words; };
document.querySelectorAll('[data-field]').forEach(input => {
 const label = input.getAttribute('label');
 let kept = input.getAttribute('value');
 input.addEventListener('change', () => {
  const value = input.value.trim();
  const wrong = !value ? label + ' cannot be empty.' : input.getAttribute('type') === 'email' && !input.checkValidity() ? 'Write the whole address, with an @ and what follows it.' : '';
  input.ariaInvalid = wrong ? 'true' : '';
  if (wrong) { say('you', wrong + ' ' + kept + ' stays in use.'); return; }
  if (value === kept) { say('you', ''); return; }
  kept = value;
  if (input.hasAttribute('data-workspace')) document.querySelector('#settings-workspace').textContent = value;
  say('you', label + ' is now ' + value + '.');
 });
});
const call = new Date('2026-10-19T08:00:00Z');
const choices = ['zone','week','clock'].map(name => document.querySelector('#settings-' + name));
function times() {
 const [zone, week, clock] = choices.map(select => select.value);
 const at = timeZone => new Intl.DateTimeFormat('en-GB',{timeZone,hour:clock === '12' ? 'numeric' : '2-digit',minute:'2-digit',hour12:clock === '12'}).format(call);
 say('times', 'Your week starts on ' + week + '. A call at ' + at('Europe/London') + ' in London is at ' + at(zone) + ' for you.');
}
choices.forEach(select => select.addEventListener('change', times));
document.querySelectorAll('[role="switch"]').forEach(button => button.addEventListener('click', () => {
 const on = button.getAttribute('aria-checked') !== 'true';
 button.setAttribute('aria-checked', String(on));
 say('email', button.getAttribute('aria-label') + (on ? ' will reach your inbox.' : ' will stop.'));
}));`,
};
