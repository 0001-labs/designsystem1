/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./chocolate-bar.css"], scripts: ["./chocolate-bar.client.ts"] });

export default async function ChocolateBar(ctx: Ctx<any>) {
  ctx.use(files);
  const NUTRITION: [string, string, string][] = [
    ['Energy', '2,318 kJ / 557 kcal', '129 kJ / 31 kcal'],
    ['Fat', '42 g', '2.3 g'],
    ['of which saturates', '26 g', '1.4 g'],
    ['Carbohydrate', '33 g', '1.8 g'],
    ['of which sugars', '28 g', '1.6 g'],
    ['Fibre', '11 g', '0.6 g'],
    ['Protein', '8.6 g', '0.5 g'],
    ['Salt', '0.02 g', '0 g'],
  ];
  const BARS = '1121312113211231213111321211312121131221'.split('').map(Number);
  return <><AlignedStudy slug="chocolate-bar" theme="dark">{" "}<main class="stage cb">{" "}<header class="cb-house">{" "}<h1>Maison Vauquelin</h1>{" "}<p class="cb-since">Chocolatiers à Lyon depuis 1898</p>{" "}</header>{" "}<p class="cb-story">Our seventy-two comes from one cooperative at Tumaco, on Colombia’s Pacific coast, where cacao grows in the shade of banana and coconut. The beans ferment six days in cedar boxes, dry on raised beds in the sun and reach Lyon in jute. We roast them for forty minutes and conche for three days, so the bar tastes of red fruit first and of the forest last.</p>{" "}<div class="cb-table" id="table">{" "}<div class="cb-foil" aria-hidden="true"></div>{" "}<div class="cb-bar" id="bar" role="group" aria-label="The bar: eighteen pieces"></div>{" "}<div class="cb-sleeve" id="sleeve" aria-hidden="true">{" "}<div class="cb-sleeve-face">{" "}<p class="cb-sleeve-house">Vauquelin</p>{" "}<p class="cb-sleeve-kind">Noir <br />72 %</p>{" "}<p class="cb-sleeve-origin">Tumaco, Colombie</p>{" "}<p class="cb-sleeve-weight">100 g</p>{" "}</div>{" "}</div>{" "}</div>{" "}<p class="cb-count" aria-live="polite"><span id="count">Eighteen pieces, 100 g. Break one off.</span> <button type="button" id="rewrap" class="cb-rewrap" hidden>Wrap a new bar</button></p>{" "}<section class="cb-back" aria-label="The back of the pack">{" "}<p class="cb-ingredients"><b>Ingredients</b> cocoa mass, cane sugar, cocoa butter, Bourbon vanilla pod. Cocoa solids 72 % minimum. May contain traces of hazelnut and milk.</p>{" "}<table class="cb-nutrition">{" "}<caption>Nutrition, average values</caption>{" "}<thead><tr><th scope="col"></th><th scope="col">100 g</th><th scope="col">A piece, 5.6 g</th></tr></thead>{" "}<tbody>{NUTRITION.map(([what, hundred, piece]) => <tr class:list={{ sub: what.startsWith('of which') }}><th scope="row">{what}</th><td>{hundred}</td><td>{piece}</td></tr>)}</tbody>{" "}</table>{" "}<div class="cb-codes">{" "}<div class="cb-barcode" aria-label="Barcode 3 760123 450728" role="img">{" "}<span class="cb-bars">{BARS.map((w, i) => <i style={`--w: ${w}`} class:list={{ gap: i % 2 === 1 }} />)}</span>{" "}<span class="cb-digits">3 760123 450728</span>{" "}</div>{" "}<p class="cb-dates">Best before<br /><b>03 / 2028</b><br />Lot T-1114</p>{" "}</div>{" "}<p class="cb-keep">Keep cool and dry, between 15 and 18 °C, away from strong smells. White bloom on the surface is cocoa butter, not age.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
