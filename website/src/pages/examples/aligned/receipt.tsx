/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./receipt.css"], scripts: ["./receipt.client.ts"] });

export default async function Receipt(ctx: Ctx<any>) {
  ctx.use(files);
  function syllables(line: string): number {
    return line.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean).reduce((sum, word) => {
      const groups = word.replace(/e$/, '').match(/[aeiouy]+/g);
      return sum + Math.max(1, groups ? groups.length : 1);
    }, 0);
  }
  const POEMS = [
    { title: 'Groceries', lines: ['a lemon, for the light it keeps', 'bread, still warm, still asleep', 'milk that remembers the field', 'and nothing for the cat, who knows'] },
    { title: 'Receipt for a small day', lines: ['woke', 'made coffee, forgot it', 'found it cold at four', 'drank it anyway', 'called that courage'] },
    { title: 'Returns', lines: ['one umbrella, unopened', 'the rain went somewhere else', 'a sweater too blue to wear', 'an apology, slightly used'] },
    { title: 'Weather, loose', lines: ['a cloud by weight', 'half a pound of drizzle', 'thunder, sold separately', 'a bag for the sun, in case'] },
    { title: 'For the bus', lines: ['the window seat', 'the town going backwards', 'your stop, almost missed', 'the bell, pressed twice', 'the doors, kind as ever'] },
    { title: 'Small print', lines: ['all feelings final sale', 'keep this paper for your records', 'or for the long winter', 'it burns quickly and warm'] },
    { title: 'Late opening', lines: ['the shutter half up', 'a fox reading the price tags', 'the till drawer sighing open', 'for the last customer: you'] },
  ];
  const items = POEMS.map(poem => ({ ...poem, priced: poem.lines.map(line => ({ line, cents: syllables(line) * 5 })) }));
  const lineCount = items.reduce((n, p) => n + p.lines.length, 0);
  const subtotal = items.reduce((sum, p) => sum + p.priced.reduce((s, l) => s + l.cents, 0), 0);
  const tax = Math.round(subtotal * 0.08);
  const money = (cents: number) => (cents / 100).toFixed(2);
  const DIGITS = '041726111426';
  const PATTERNS = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'];
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  const push = (widths: string, dark: boolean) => { for (const w of widths) { if (dark) bars.push({ x, w: Number(w) }); x += Number(w); dark = !dark; } };
  push('111', true);
  for (const d of DIGITS) push(PATTERNS[Number(d)], false);
  push('11111', false);
  const quarters = x;
  return <><AlignedStudy slug="receipt" theme="dark" scroll>{" "}<main class="stage till">{" "}<i class="slot" aria-hidden="true"></i>{" "}<article class="paper" id="paper" aria-label="Receipt from Poem Mart">{" "}<header class="shop">{" "}<p class="shop-name">POEM MART</p>{" "}<p>Corner of Ravn St. and Lindevej</p>{" "}<p>Open until the last line</p>{" "}</header>{" "}<p class="meta"><span>14.11.2026  23:47</span><span>Till 2</span></p>{" "}<p class="meta"><span>Cashier: Margit</span><span>No. 0417</span></p>{" "}<p class="rule" aria-hidden="true"></p>{" "}{items.map(poem => (
        <section class="poem">{" "}<h2>{poem.title}</h2>{" "}<ul>{" "}{poem.priced.map(item => <li><span>{item.line}</span><b>{money(item.cents)}</b></li>)}{" "}</ul>{" "}</section>
      ))}{" "}<p class="rule" aria-hidden="true"></p>{" "}<dl class="sums">{" "}<div><dt>{lineCount} lines</dt><dd>{money(subtotal)}</dd></div>{" "}<div><dt>Tax on melancholy 8%</dt><dd>{money(tax)}</dd></div>{" "}<div class="total"><dt>Total</dt><dd>{money(subtotal + tax)}</dd></div>{" "}<div><dt>Paid in silence</dt><dd>{money(subtotal + tax)}</dd></div>{" "}<div><dt>Change</dt><dd>a little</dd></div>{" "}</dl>{" "}<p class="rule" aria-hidden="true"></p>{" "}<dl class="sums loyalty">{" "}<div><dt>Loyalty points</dt><dd>412</dd></div>{" "}<div><dt>Enough for</dt><dd>one haiku</dd></div>{" "}<div><dt>You saved by reading slowly</dt><dd>0.00</dd></div>{" "}</dl>{" "}<p class="rule" aria-hidden="true"></p>{" "}<p class="note">Lines priced at 5 cents a syllable. Poems may be returned unread within 30 days.</p>{" "}<svg class="barcode" viewBox={`0 0 ${quarters} 12`} preserveAspectRatio="none" aria-label={`Barcode ${DIGITS}`}>{" "}{bars.map(bar => <rect x={bar.x} y="0" width={bar.w} height="12" />)}{" "}</svg>{" "}<p class="digits">{DIGITS.replace(/(\d{4})(?=\d)/g, '$1 ')}</p>{" "}<p class="thanks">Thank you. Come back when it rains.</p>{" "}<p class="thanks small">* * *</p>{" "}</article>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
