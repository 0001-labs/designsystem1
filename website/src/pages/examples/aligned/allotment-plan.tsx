/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./allotment-plan.css"], scripts: ["./allotment-plan.client.ts"] });

export default async function AllotmentPlan(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="allotment-plan" theme="light">{" "}<main class="stage allot">{" "}<header class="al-head">{" "}<h1>Plot 14B</h1>{" "}<p>Mill Lane Allotments. The plan for 2027, drawn on a wet Sunday in January by R. Okafor.</p>{" "}</header>{" "}<figure class="al-plan" id="al-plan">{" "}<svg id="al-svg" role="group" aria-label="The plot from above"></svg>{" "}<figcaption class="al-scale">One square is 25 cm. Gate at the bottom of the main path.</figcaption>{" "}</figure>{" "}<aside class="al-side">{" "}<section class="al-note" aria-live="polite">{" "}<h2 id="al-note-title"></h2>{" "}<p class="al-was" id="al-note-was"></p>{" "}<p id="al-note-text"></p>{" "}</section>{" "}<section class="al-key" aria-labelledby="al-key-title">{" "}<h2 id="al-key-title">What the marks mean</h2>{" "}<ul id="al-key"></ul>{" "}</section>{" "}<section class="al-rotation" aria-labelledby="al-rot-title">{" "}<h2 id="al-rot-title">Rotation, four years round</h2>{" "}<div class="al-rot" id="al-rot" role="table" aria-label="Which family goes in which bed each year"></div>{" "}<p>Each year every family moves down a bed, and the potatoes go back to the top. Nothing sees the same soil twice in four years, least of all the club root.</p>{" "}</section>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
