/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./org-chart.css"], scripts: ["./org-chart.client.ts"] });

export default async function OrgChart(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="org-chart" theme="light">{" "}<main class="stage oc" id="oc">{" "}<header class="oc-head">{" "}<h1>Organisation chart</h1>{" "}<p>Hive 14, south wall of the orchard, Lower Field. 51,400 staff.</p>{" "}</header>{" "}<aside class="oc-detail" id="oc-detail" aria-live="polite">{" "}<p class="oc-detail-name">Point at a box</p>{" "}<p class="oc-detail-line">to see who it reports to and who reports to it.</p>{" "}</aside>{" "}<svg class="oc-lines" id="oc-lines" aria-hidden="true"></svg>{" "}<div class="oc-units" id="oc-units"></div>{" "}<section class="oc-career" id="oc-career" aria-labelledby="oc-career-title">{" "}<h2 id="oc-career-title">One worker’s career, a square a day</h2>{" "}<div class="oc-days" id="oc-days" aria-hidden="true"></div>{" "}<ol class="oc-legend" id="oc-legend"></ol>{" "}</section>{" "}<p class="oc-note" id="oc-note">Nobody on this chart gives orders. Work is picked by age, by smell and by what needs doing; the chart only writes it down afterwards.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
