/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./seed-catalogue.css"], scripts: ["./seed-catalogue.client.ts"] });

export default async function SeedCatalogue(ctx: Ctx<any>) {
  ctx.use(files);
  const VARIETIES = [
    { name: 'Crimson Globe Beet', note: 'Round, smooth and blood-red to the heart; sweet when lifted the size of a cricket ball.', pkt: 3, oz: 8 },
    { name: 'James’s Scarlet Carrot', note: 'Stump-rooted, close-grained, the best keeper for the clamp through a hard winter.', pkt: 3, oz: 10 },
    { name: 'Telegraph Pea', note: 'Tall, heavy-cropping; pods of nine and ten. Sticks of five feet wanted.', pkt: 4, oz: 6 },
    { name: 'Ailsa Craig Onion', note: 'Straw-skinned and mild, grown to two pounds and more by our own men.', pkt: 4, oz: 18 },
    { name: 'Hollins’ Early Drumhead', note: 'A cabbage for the first cutting in June; firm, white and quick to heart.', pkt: 3, oz: 12 },
    { name: 'Tender & True Parsnip', note: 'Hollow-crowned, free from canker; the sort to win the show bench.', pkt: 3, oz: 6 },
    { name: 'Lincolnshire Runner Bean', note: 'Scarlet flowers, then pods a foot long, stringless when young.', pkt: 6, oz: 5 },
  ];
  const ORDER = VARIETIES.slice(0, 6);
  const price = (d: number) => (d >= 12 ? `${Math.floor(d / 12)}s.${d % 12 ? ` ${d % 12}d.` : ''}` : `${d}d.`);
  return <><AlignedStudy slug="seed-catalogue" theme="light">{" "}<main class="stage seedsman">{" "}<header class="mast">{" "}<p class="firm">Hollins Brothers, Seedsmen</p>{" "}<h1>Reliable Garden Seeds</h1>{" "}<p class="ribbon">Spring catalogue for 1912, from the trial grounds at Ashby Hill, Lincolnshire</p>{" "}</header>{" "}<section class="varieties" aria-label="Kitchen garden varieties">{" "}<h2>The kitchen garden</h2>{" "}<ul>{" "}{VARIETIES.map(v => (
          <li>{" "}<p class="row"><b>{v.name}</b><span class="lead"></span><span class="cost">Pkt. {price(v.pkt)} Oz. {price(v.oz)}</span></p>{" "}<p class="note">{v.note}</p>{" "}</li>
        ))}{" "}</ul>{" "}</section>{" "}<figure class="plate">{" "}<svg id="beet" role="img" aria-label="An engraving of a beetroot with three leaves"></svg>{" "}<figcaption><b>Crimson Globe.</b> Engraved from a root grown on our grounds, two-thirds natural size.</figcaption>{" "}</figure>{" "}<form class="order" id="order" aria-labelledby="order-title">{" "}<h2 id="order-title">Order sheet</h2>{" "}<p class="hint">Write the number wanted in each box.</p>{" "}<div class="table" role="table" aria-label="Seeds ordered">{" "}<div class="tr th" role="row"><span role="columnheader">Variety</span><span role="columnheader">Pkts.</span><span role="columnheader">Ozs.</span></div>{" "}{ORDER.map((v, i) => (
          <div class="tr" role="row">{" "}<span role="cell">{v.name.replace(/ (Beet|Carrot|Pea|Onion|Parsnip|Runner Bean)$/, '')}</span>{" "}<span role="cell"><input inputmode="numeric" maxlength="2" aria-label={`Packets of ${v.name}`} data-price={v.pkt} /></span>{" "}<span role="cell"><input inputmode="numeric" maxlength="2" aria-label={`Ounces of ${v.name}`} data-price={v.oz} /></span>{" "}</div>
        ))}{" "}</div>{" "}<p class="total"><span>Amount enclosed</span><output id="total" for="order">nothing yet</output></p>{" "}<p class="terms">Carriage paid on orders of five shillings and over. Postal orders to be crossed “Hollins Bros.”</p>{" "}<p class="stamp" aria-hidden="true"><span>Tested<br />for<br />growth</span></p>{" "}</form>{" "}<p class="warehouse">Seed Warehouse, Market Place, Ashby Hill. Established 1868.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
