/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./isometric-town.css"], scripts: ["./isometric-town.client.ts"] });

export default async function IsometricTown(ctx: Ctx<any>) {
  ctx.use(files);
  const KEY = [
    ['St Brannoc’s', 'bells at nine, eleven and when a boat comes home'],
    ['Town hall', 'its clock kept four minutes fast for the ferry'],
    ['Bandstand', 'Sunday brass from two, weather allowing'],
    ['Fish market', 'mornings, until the ice runs out'],
    ['Quay Row', 'four houses, four colours, one argument'],
    ['The school', 'thirty-one pupils and a tortoise'],
    ['Hendy’s', 'pasties from eight, sold out by noon'],
    ['Harbourmaster', 'tide tables in the window'],
    ['Island ferry', 'twice daily, three times in August'],
    ['Gull Rock light', 'one white flash every ten seconds'],
  ];
  return <><AlignedStudy slug="isometric-town" theme="light">{" "}<main class="stage iso">{" "}<header class="it-title">{" "}<h1>Port Ellery</h1>{" "}<p>A walking map. From the church to the light in eleven minutes, if you don’t stop at Hendy’s.</p>{" "}</header>{" "}<svg class="it-map" id="it-map" role="img" aria-label="Isometric map of Port Ellery"></svg>{" "}<section class="it-key" aria-labelledby="it-key-title">{" "}<h2 id="it-key-title">Where things are</h2>{" "}<ol id="it-key">{" "}{KEY.map(([name, note], k) => (
          <li><button type="button" data-k={k + 1}><b>{k + 1}</b><span class="it-name">{name}</span><span class="it-note">{note}</span></button></li>
        ))}{" "}</ol>{" "}</section>{" "}<p class="it-ferry">To the islands, forty minutes on the <i>Morwenna</i>.<br />Last boat back at 17.40, and it does not wait.</p>{" "}<div class="it-foot">{" "}<svg class="it-compass" viewBox="0 0 6 4" aria-hidden="true">{" "}<path d="M3 2 L5 1 L4.2 1.9 Z" fill="#2f3a52" /><path d="M3 2 L1 3 L1.8 2.1 Z" fill="#fff" stroke="#2f3a52" stroke-width="0.08" />{" "}<text x="5.2" y="1.05" font-size="0.9">N</text>{" "}</svg>{" "}<p class="it-scale"><span aria-hidden="true"></span>One tile, about forty yards</p>{" "}<p class="it-credit">Issued by the Port Ellery Traders, free at the quay and at Hendy’s counter.</p>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
