import type { LayoutExample } from './layout-examples';
import { choices, choose, copy, heading, lead, status, templateStyle, text, title } from './template-parts';

const row = (id: string, words: string, value: string) => `<div class="morrow-row">${text(words, `id="morrow-${id}" wrap`)}${text(value, `id="morrow-${id}-value" strong`)}</div>`;
const way = (kind: string, name: string, words: string, action: string) => `<article class="t-stack">${heading(name, 3)}${copy(words)}<div><ds-button secondary href="#morrow-record" data-morrow-show="${kind}">${action}</ds-button></div></article>`;

export const FINANCIAL_EXAMPLE: LayoutExample = {
  name: 'Financial services', use: 'A payments site that opens with a working record: choose how to sell, try a payment and see who receives what.', height: 900,
  html: `${templateStyle}<style>
.morrow { --ds-accent-color:var(--ds-sharp-blue); --ds-button-primary-fill:var(--ds-sharp-blue); --ds-button-primary-text:var(--ds-white); --ds-button-background-color-primary:var(--ds-sharp-blue); --ds-button-text-color-on-accent:var(--ds-white); }
.morrow-title { --ds-display-text-size:100px; --ds-display-text-tracking:-3px; line-height:calc(5 * var(--ds-unit)); text-wrap:balance; }
.morrow-row { --ds-text-size:20px; --ds-text-leading:30px; display:grid; grid-template-columns:minmax(0,1fr) auto; gap:var(--ds-unit); }
.morrow-row > ds-text { line-height:calc(1.5 * var(--ds-unit)); }
.morrow-payout { --ds-display-text-size:60px; line-height:calc(3 * var(--ds-unit)); }
.morrow-code { margin:0; min-height:calc(7 * var(--ds-unit)); font-family:var(--ds-typeface-mono); font-size:var(--ds-type-size-default); line-height:var(--ds-unit); white-space:pre-wrap; overflow-wrap:anywhere; }
@container (width < 60lh) { .morrow-title { --ds-display-text-size:60px; --ds-display-text-tracking:-1px; line-height:calc(3 * var(--ds-unit)); } }
@container (width < 40lh) {
 .morrow-title { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
 .morrow-row { --ds-text-size:16px; }
 .morrow-code { min-height:calc(8 * var(--ds-unit)); }
 .morrow-payout { --ds-display-text-size:40px; line-height:calc(2 * var(--ds-unit)); }
}
</style><ds-page class="morrow" layout="column" measure="60" data-ds-surface>
  <div slot="header" class="t-between">${text('Morrow', 'strong')}<nav class="t-row" aria-label="Main"><ds-button href="#morrow-ways">Ways to sell</ds-button><ds-button href="#morrow-developers">Code</ds-button><ds-button href="#morrow-contact">Contact</ds-button></nav></div>
  <div class="t">
    <section class="t-section" id="morrow-record">
      ${title('Take the payment. Follow the money.', '', 'morrow-title')}
      <div class="t-split">
        <div class="t-stack">
          ${lead('One-off payments, subscriptions and marketplace sales meet in one record. Choose one and see who receives what.')}
          ${choices('Kind of payment', 'morrow-kind', ['One-off', 'Monthly', 'Split'])}
          <div><ds-button primary data-morrow-try>Try a payment</ds-button></div>
          ${status('morrow-status')}
        </div>
        <div class="t-stack" role="group" aria-label="The record">
          <div>${row('pays', 'Mika buys an overshirt', '¥8,400')}${row('receives', 'Riverside studio receives', '¥8,400')}${row('next', 'Paid out', 'Friday')}</div>
          <div class="t-tight">${text('Next payout, before fees')}${text('¥17,200', 'id="morrow-payout" class="morrow-payout" size="display" wrap')}${text('From 3 sales', 'id="morrow-count"')}</div>
        </div>
      </div>
    </section>
    <section class="t-section" id="morrow-ways">
      ${heading('Three ways to sell')}
      <div class="t-columns">
        ${way('one-off', 'One-off payments', 'A customer buys something once. The order and its payment stay together from checkout to payout.', 'Show a one-off payment')}
        ${way('monthly', 'Subscriptions', 'A customer pays again each month. The next renewal stands beside the payment before it.', 'Show a subscription')}
        ${way('split', 'Marketplaces', 'One sale pays two people. The maker and the marketplace each see their own part.', 'Show a split payment')}
      </div>
    </section>
    <section class="t-split" id="morrow-developers">
      <div class="t-stack">${heading('The same payment, in code')}${copy('An order, a currency and an amount are enough to begin. Add a renewal or a second receiver when the business needs one.')}</div>
      <pre class="morrow-code"><code id="morrow-code">const payment = {
  order: "overshirt",
  currency: "JPY",
  amount: 8400,
};</code></pre>
    </section>
    <section class="t-split" id="morrow-contact">
      <div class="t-stack">${heading('Tell us how you sell')}${copy('Describe what your customers buy and who should be paid. We reply with the shortest way to start.')}</div>
      <div><ds-button secondary href="mailto:hello@morrow.example">Write to Morrow</ds-button></div>
    </section>
  </div>
  <div slot="footer">${text('Morrow. Payments, subscriptions and payouts.', 'wrap')}</div>
</ds-page>`,
  script: `${choose}
const kinds = {
  'one-off': { pays:['Mika buys an overshirt',8400], receives:['Riverside studio receives',8400], next:['Paid out','Friday'], order:'overshirt' },
  monthly: { pays:['Mika renews a membership',1200], receives:['Riverside studio receives',1200], next:['Renews','Next month'], order:'membership', extra:'renews: "monthly"' },
  split: { pays:['Mika buys a tote bag',3600], receives:['The maker receives',3240], next:['The marketplace keeps',360], order:'tote-bag', extra:'split: { maker: 3240, marketplace: 360 }' },
};
const yen = value => typeof value === 'number' ? '¥' + value.toLocaleString('en') : value;
const say = (id, words) => { const target = document.querySelector('#morrow-' + id); if (target) target.textContent = words; };
let kind = 'one-off', payout = 17200, count = 3;
function total(){ say('payout', yen(payout)); say('count', 'From ' + count + ' sales'); }
function show(next){
  kind = next; const payment = kinds[kind];
  ['pays','receives','next'].forEach(part => { say(part, payment[part][0]); say(part + '-value', yen(payment[part][1])); });
  say('code', ['const payment = {', '  order: "' + payment.order + '",', '  currency: "JPY",', '  amount: ' + payment.pays[1] + ',', payment.extra && '  ' + payment.extra, '};'].filter(Boolean).join('\\n'));
  say('status', '');
  document.querySelectorAll('[data-morrow-kind]').forEach(button => { if (button.dataset.morrowKind === kind) choose('[data-morrow-kind]', button); });
}
document.querySelectorAll('[data-morrow-kind]').forEach(button => button.addEventListener('click', () => show(button.dataset.morrowKind)));
document.querySelectorAll('[data-morrow-show]').forEach(button => button.addEventListener('click', () => show(button.dataset.morrowShow)));
document.querySelectorAll('[data-morrow-try]').forEach(button => button.addEventListener('click', () => {
  const amount = kinds[kind].receives[1]; payout += amount; count++; total();
  say('status', yen(amount) + ' added to the payout. No money moved.');
}));
show(kind); total();`,
};
