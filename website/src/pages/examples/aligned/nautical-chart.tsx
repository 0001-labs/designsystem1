/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./nautical-chart.css"], scripts: ["./nautical-chart.client.ts"] });

export default async function NauticalChart(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="nautical-chart" theme="light">{" "}<main class="stage chart" id="chart">{" "}<h1 class="chart-sr">Chart 1137: Nordskær to Hvalbugten, approaches</h1>{" "}<canvas class="chart-sea" id="sea" aria-hidden="true"></canvas>{" "}<svg class="chart-marks" id="marks" aria-hidden="true"></svg>{" "}<p class="chart-readout" id="readout" aria-live="off"></p>{" "}<section class="chart-notes" id="notes">{" "}<h2>Chart 1137</h2>{" "}<p class="chart-name">Nordskær to Hvalbugten</p>{" "}<p>Soundings in metres, reduced to the lowest tide the harbourmaster can remember. Heights above high water. Scale 1:25 000 at 57°40′.</p>{" "}<p>The ferry to the Holms keeps west of the yellow buoy, which is not yellow.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
