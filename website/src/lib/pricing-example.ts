import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { choices, choose, copy as paragraph, heading, lead, status, templateStyle, text, title } from './template-parts';

const composition = `<style>
.pricing { min-height:100%; background:var(--ds-paper); }
.pricing-title, .pricing-price { --ds-typeface-regular:var(--ds-typeface-medium); --ds-type-weight-default:600; }
.pricing-title { --ds-display-text-size:80px; --ds-display-text-tracking:-2px; line-height:calc(4 * var(--ds-unit)); text-wrap:balance; }
.pricing-offers { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(22 * var(--ds-unit))),1fr)); gap:calc(var(--ds-unit) / 2) calc(2 * var(--ds-unit)); min-width:0; }
.pricing-offer { display:grid; grid-template-columns:minmax(0,1fr); grid-template-rows:subgrid; grid-row:span var(--pricing-rows); align-items:start; min-width:0; }
.pricing-price { --ds-display-text-size:30px; }
.pricing-price[data-package] { --ds-display-text-size:60px; --ds-display-text-tracking:-2px; line-height:calc(3 * var(--ds-unit)); }
.pricing-list { display:grid; gap:calc(var(--ds-unit) / 2); margin:0; padding:0; list-style:none; }
@container (width < 48lh) { .pricing-offer + .pricing-offer { margin-block-start:calc(3 * var(--ds-unit)); } }
@container (width < 40lh) {
 .pricing-title { --ds-display-text-size:40px; --ds-display-text-tracking:-1px; line-height:calc(2 * var(--ds-unit)); }
 .pricing-price[data-package] { --ds-display-text-size:40px; --ds-display-text-tracking:-1px; line-height:calc(2 * var(--ds-unit)); }
}
</style>`;
const japanese = `<style>
.pricing ds-text:lang(ja) { line-break:strict; word-break:auto-phrase; overflow-wrap:anywhere; }
.pricing .pricing-title:lang(ja), .pricing .pricing-price:lang(ja) { --ds-typeface-regular:var(--ds-typeface-medium); }
.pricing .pricing-title:lang(ja) { --ds-display-text-tracking:-1px; line-height:calc(5 * var(--ds-unit)); }
.pricing .t-lead:lang(ja) { line-height:calc(2 * var(--ds-unit)); }
.pricing .t-copy:lang(ja) { line-height:calc(1.5 * var(--ds-unit)); }
@container (width < 40lh) { .pricing .pricing-title:lang(ja) { --ds-display-text-tracking:0px; line-height:calc(2.5 * var(--ds-unit)); } }
</style>`;

interface Offer { name: string; amount: number; audience?: string; facts?: string; items: string[] }
interface PricingCopy {
  lang?: string; currency: string; money: (amount: number) => string; name: string; use: string;
  nav: [string, string, string, string]; title: string; lead: string; book: string; bookAbout: (name: string) => string;
  plans: [Offer, Offer]; addonsTitle: string; addonsLead: string; addons: [Offer, Offer];
  sendTitle: string; sendLead: string; needs: [string, string][];
  careTitle: string; careLead: string; care: [Offer, Offer]; perMonth: (price: string) => string;
  questionsTitle: string; questions: [string, string][];
  bookTitle: string; bookLead: string; about: string; unsure: string; time: string; times: string[]; answer: string; footer: string;
}

const offer = (words: string[]) => `<article class="pricing-offer" style="--pricing-rows:${words.length}">${words.join('')}</article>`;
const price = (words: string, attrs = '') => text(words, `size="display" class="pricing-price" wrap ${attrs}`);
const list = (items: string[]) => `<ul class="pricing-list">${items.map(item => `<li>${text(item, 'wrap')}</li>`).join('')}</ul>`;

const page = (copy: PricingCopy) => {
  const plan = ({ name, amount, audience, facts, items }: Offer) => offer([
    heading(name), price(copy.money(amount), 'data-package'), text(audience!, 'wrap'), text(facts!, 'wrap strong'),
    `<div><ds-button secondary data-size="medium" href="#book" data-pricing-choose="${name}" label="${copy.bookAbout(name)}">${copy.book}</ds-button></div>`, list(items)]);
  const addon = ({ name, amount, audience, facts, items }: Offer) => offer([heading(name, 3), price(`+${copy.money(amount)}`), text(audience!, 'wrap'), text(facts!, 'wrap strong'), list(items)]);
  const care = ({ name, amount, items }: Offer) => offer([heading(name, 3), price(copy.perMonth(copy.money(amount))), list(items)]);
  const pairs = (entries: [string, string][]) => entries.map(([name, words]) => `<div class="t-tight">${text(name, 'wrap strong role="heading" aria-level="3"')}${paragraph(words)}</div>`).join('');
  const [packages, send, after, questions] = copy.nav;
  return `${templateStyle}${composition}${copy.lang === 'ja' ? japanese : ''}<ds-page class="pricing" layout="column" measure="60" data-ds-surface${copy.lang ? ` lang="${copy.lang}"` : ''}>
  <div slot="header" class="t-between">${text('plainshop', 'strong')}<nav class="t-row" aria-label="${copy.name}"><ds-button href="#packages">${packages}</ds-button><ds-button href="#send">${send}</ds-button><ds-button href="#after">${after}</ds-button><ds-button href="#questions">${questions}</ds-button></nav></div>
  <div class="t">
    <section class="t-section">
      ${title(copy.title, '', 'pricing-title')}
      ${lead(copy.lead)}
      <div><ds-button primary data-size="large" href="#book">${copy.book}</ds-button></div>
    </section>
    <section class="pricing-offers" id="packages" aria-label="${packages}">${copy.plans.map(plan).join('')}</section>
    <section class="t-section" id="add-ons"><div class="t-stack">${heading(copy.addonsTitle)}${paragraph(copy.addonsLead)}</div><div class="pricing-offers">${copy.addons.map(addon).join('')}</div></section>
    <section class="t-section" id="send"><div class="t-stack">${heading(copy.sendTitle)}${paragraph(copy.sendLead)}</div><div class="t-split">${pairs(copy.needs)}</div></section>
    <section class="t-section" id="after"><div class="t-stack">${heading(copy.careTitle)}${paragraph(copy.careLead)}</div><div class="pricing-offers">${copy.care.map(care).join('')}</div></section>
    <section class="t-section" id="questions">${heading(copy.questionsTitle)}<div class="t-split">${pairs(copy.questions)}</div></section>
    <section class="t-split" id="book">
      <div class="t-stack">${heading(copy.bookTitle)}${paragraph(copy.bookLead)}</div>
      <div class="t-stack">
        <div class="t-tight">${text(copy.about)}${choices(copy.about, 'pricing-about', [...copy.plans.map(({ name }) => name), copy.unsure])}</div>
        <div class="t-tight">${text(copy.time)}${choices(copy.time, 'pricing-time', copy.times)}</div>
        <div><ds-button primary data-size="large" data-pricing-book>${copy.book}</ds-button></div>
        ${status('pricing-status')}
      </div>
    </section>
  </div>
  <div slot="footer">${text(copy.footer, 'wrap')}</div>
</ds-page>`;
};

const script = (copy: PricingCopy) => `${choose}
const chosen = { about:${JSON.stringify(copy.plans[0].name)}, time:${JSON.stringify(copy.times[0])} };
const answer = document.querySelector('#pricing-status');
['about','time'].forEach(part => document.querySelectorAll('[data-pricing-' + part + ']').forEach(button => button.addEventListener('click', () => {
  chosen[part] = button.textContent.trim(); choose('[data-pricing-' + part + ']', button); if (answer) answer.textContent = '';
})));
document.querySelectorAll('[data-pricing-choose]').forEach(link => link.addEventListener('click', () => {
  document.querySelectorAll('[data-pricing-about]').forEach(button => { if (button.textContent.trim() === link.dataset.pricingChoose) button.click(); });
}));
document.querySelectorAll('[data-pricing-book]').forEach(button => button.addEventListener('click', () => {
  if (answer) answer.textContent = ${JSON.stringify(copy.answer)}.replace('{about}', chosen.about).replace('{time}', chosen.time);
}));`;

const ENGLISH: PricingCopy = {
  currency: 'EUR', money: amount => `€${amount.toLocaleString('en')}`, name: 'Packages and prices', book: 'Book 15 minutes', bookAbout: name => `Book 15 minutes about ${name}`,
  use: 'A fixed-price service page: two packages on shared rows, add-ons and care in the same order, and a time to book at the end.',
  nav: ['Packages', 'What you send', 'After launch', 'Questions'],
  title: 'Open your online shop. Know the price first.', lead: 'Two packages, each at a fixed price for the whole shop. No hourly rates. Prices exclude VAT.',
  plans: [
    { name: 'Start', amount: 2900, audience: 'For a single product or a small range, up to five.', facts: '7 working days, 1 round of changes', items: ['Theme in your brand', 'Home page and one strong product page', 'Card and mobile payments', 'Shipping', 'Legal pages', 'Checked on phones', '30-minute handover'] },
    { name: 'Grow', amount: 5900, audience: 'For up to 50 products, or for selling subscriptions.', facts: '12 working days, 2 rounds of changes', items: ['Everything in Start', 'Collections with filters', 'Subscriptions', 'Discount codes', 'Free-shipping bar', 'Suggestions for a second product', 'Newsletter', 'One feature of your own'] },
  ],
  addonsTitle: 'Add what you need', addonsLead: 'Both add-ons fit either package.',
  addons: [
    { name: 'Ads ready', amount: 2900, audience: 'For running ads from day one.', facts: '3 more working days', items: ['Ad pixels, server events and analytics, all tested', 'Product copy written for ads, up to five products', 'Three ad texts and one video script', 'An ad plan for the first 30 days'] },
    { name: 'Moving', amount: 1500, audience: 'For a shop that already lives somewhere else.', facts: '3 more working days', items: ['Up to 100 products with variants and images', 'Your customer list', 'Old addresses forwarded to the new shop'] },
  ],
  sendTitle: 'What you send', sendLead: 'The working days start when your deposit is paid and I have everything here.',
  needs: [
    ['Logo', 'PNG or SVG. No logo yet? I will set your name in a typeface that suits you.'],
    ['Photos', 'At least three of each product, sharp and in daylight. A new phone takes fine pictures.'],
    ['Products', 'Name, price, variants, weight and stock. For Grow, in one spreadsheet.'],
    ['Words', 'A few lines about you. For Start, a few more on each product. For Grow, finished product texts.'],
    ['Shipping and rules', 'Your carriers and their prices, your returns policy and your company details.'],
    ['Access', 'Your domain and your old shop, if you have them. I set up the rest.'],
  ],
  careTitle: 'After launch', careLead: 'Run the shop yourself, or let me look after it. Stop any month.',
  care: [
    { name: 'Care', amount: 190, items: ['Theme and app updates', 'Small changes to words, pictures and prices, up to one hour', 'Basket, payment and shipping checked', 'An answer within one working day'] },
    { name: 'Care and growth', amount: 390, items: ['Everything in Care', 'A look at your sales and where customers leave', 'One improvement to a page, the basket or an offer, up to three hours'] },
  ], perMonth: words => `${words} a month`,
  questionsTitle: 'Questions',
  questions: [
    ['Which platform do you build on?', 'Mostly Shopify. If you prefer another, tell me on the call.'],
    ['How do I pay?', 'Half when you order, and the rest before the shop opens.'],
    ['Who owns the shop?', 'You do. It is built on your own account.'],
    ['Is the platform’s monthly fee included?', 'No. You pay your shop platform directly, and I help you choose the plan that fits.'],
    ['What if I want more changes?', 'I price them before I begin, and you decide.'],
    ['Can you improve the shop I already have?', 'Often, yes. Bring it to the call and we will look at it together.'],
  ],
  bookTitle: 'Talk before you decide', bookLead: 'Tell me what you sell. I will say which package fits, or whether you need one at all.',
  about: 'Package', unsure: 'Not sure', time: 'Time', times: ['Tue 10:00', 'Wed 14:00', 'Thu 16:00'], answer: '{about}, {time}. Your choice is ready, but nothing has been sent.', footer: 'plainshop. Online shops at a fixed price.',
};

const JAPANESE: PricingCopy = {
  lang: 'ja', currency: 'JPY', money: amount => `${amount.toLocaleString('en')}円`, name: 'ネットショップ制作の料金', book: '15分の相談を予約', bookAbout: name => `15分の相談を予約（${name}）`,
  use: '固定料金のサービスページを日本語で。2つのプランを同じ行で比べ、オプションと保守も同じ順に読み、最後に相談の日時を選びます。',
  nav: ['料金プラン', 'ご用意いただくもの', '公開後のサポート', 'よくある質問'],
  title: 'ネットショップ制作を、固定料金で。', lead: 'ショップ制作の一式を、2つのプランからお選びいただけます。時間課金はありません。表示価格はすべて税込です。',
  plans: [
    { name: 'スタート', amount: 298000, audience: '商品数が少ないお店に。5商品まで対応します。', facts: '7営業日で公開、修正1回', items: ['ブランドに合わせたテーマ設定', 'トップページと商品ページ', 'クレジットカードとPayPay決済', '送料の設定', '特定商取引法に基づく表記などの法定ページ', 'スマホ表示の確認', '納品時の操作説明、30分'] },
    { name: 'グロース', amount: 598000, audience: '50商品まで。定期購入を始めたいお店にも。', facts: '12営業日で公開、修正2回', items: ['スタートの内容すべて', 'コレクションページと絞り込み検索', '定期購入', 'クーポン', '送料無料バー', 'おすすめ商品の表示', 'メルマガとLINEの連携', 'オリジナル機能1つ'] },
  ],
  addonsTitle: '必要なものだけ追加', addonsLead: 'どちらのプランにも追加できます。',
  addons: [
    { name: '広告スタート', amount: 198000, audience: '公開初日から広告を出したい方に。', facts: '納期に3営業日を追加', items: ['Metaピクセル、コンバージョンAPI、GA4、Google広告の設定と計測テスト', '広告向けの商品説明文、5商品まで', '広告文3本と動画台本1本', '最初の30日間の広告プラン'] },
    { name: 'ショップ移転', amount: 148000, audience: 'BASEやSTORES、WooCommerceなどからの移転に。', facts: '納期に3営業日を追加', items: ['商品情報、バリエーション、画像の移行、100商品まで', '顧客リスト', '旧URLから新しいショップへの転送設定'] },
  ],
  sendTitle: 'ご用意いただくもの', sendLead: '納期は、着手金のお支払いが済み、ご用意いただくものがそろった日から数えます。',
  needs: [
    ['ロゴ', 'PNGかSVGで。ロゴがなければ、お店に合う書体で店名をロゴにします。'],
    ['商品写真', '1商品につき3枚以上。明るい場所で撮影したものを。最近のスマホで十分です。'],
    ['商品情報', '商品名、価格、バリエーション、重さ、在庫数。グロースは1つの表にまとめてください。'],
    ['文章', 'お店の紹介を数行。スタートは各商品の説明も数行、グロースは完成した商品説明をお願いします。'],
    ['配送とルール', '配送会社と送料、返品条件、特定商取引法に基づく表記に載せる事業者情報。'],
    ['アカウント', 'ドメインや既存のショップがあれば、その利用権限を。ほかはこちらで開設します。'],
  ],
  careTitle: '公開後のサポート', careLead: 'ご自身での運営も、保守のご依頼も選べます。保守は月ごとに解約できます。',
  care: [
    { name: '保守', amount: 19800, items: ['テーマとアプリの更新', '文章、画像、価格の小さな修正、月1時間まで', 'カート、決済、配送の動作確認', '1営業日以内にお返事'] },
    { name: '保守と改善', amount: 39800, items: ['保守の内容すべて', '売上の分析と、お客様が離脱する場所の確認', '商品ページ、カート、キャンペーンなどの改善を1回、合計3時間まで'] },
  ], perMonth: words => `月額${words}`,
  questionsTitle: 'よくある質問',
  questions: [
    ['いつ支払えばよいですか？', 'ご注文時に着手金として50%、残りをショップ公開前にお支払いいただきます。'],
    ['ショップの所有権は誰にありますか？', 'お客様です。お客様のアカウントで構築します。'],
    ['制作費のほかに毎月かかる費用はありますか？', 'ショッププラットフォームの月額料金と決済手数料はお客様のご負担です。'],
    ['どのプラットフォームで作りますか？', '主にShopifyで構築します。ご希望があれば、最初の相談でお聞かせください。'],
    ['修正を追加できますか？', 'はい。作業前にお見積もりをお伝えします。'],
    ['今あるショップを改善できますか？', '多くの場合、可能です。相談の際に一緒に確認します。'],
  ],
  bookTitle: '迷ったら、まず相談', bookLead: '販売したい商品をお聞かせください。どのプランが合うか、15分でお答えします。',
  about: 'プラン', unsure: '未定', time: '日時', times: ['火曜 10:00', '水曜 14:00', '木曜 16:00'], answer: '{about}、{time}を選びました。まだ送信されていません。', footer: 'plainshop。固定料金のネットショップ制作。',
};

const example = (copy: PricingCopy): LayoutExample => ({ name: copy.name, use: copy.use, height: 900, library: library('tally'), html: page(copy), script: script(copy) });

export const PRICING_EXAMPLE = example(ENGLISH);

const seo = (copy: PricingCopy, title: string, description: string) => ({
  lang: copy.lang!, title, description,
  structuredData: [
    { '@context': 'https://schema.org', '@type': 'Service', name: title, serviceType: 'ネットショップ制作', description, areaServed: 'JP', inLanguage: copy.lang, provider: { '@type': 'Organization', name: 'plainshop' },
      offers: copy.plans.map(plan => ({ '@type': 'Offer', name: plan.name, description: plan.audience, price: plan.amount, priceCurrency: copy.currency })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: copy.lang, mainEntity: copy.questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
  ],
});

export const PRICING_JAPANESE_EXAMPLE: LayoutExample = {
  ...example(JAPANESE),
  seo: seo(JAPANESE, `ネットショップ制作の料金プラン|固定料金で税込${JAPANESE.money(JAPANESE.plans[0].amount)}から|plainshop`, `ネットショップ制作を固定料金で。5商品までのスタートは税込${JAPANESE.money(JAPANESE.plans[0].amount)}、7営業日で公開します。時間課金はありません。ECサイト制作の費用、納期、公開後の保守までご案内します。`),
};
