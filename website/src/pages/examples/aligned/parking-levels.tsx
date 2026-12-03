/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./parking-levels.css"], scripts: ["./parking-levels.client.ts"] });

export default async function ParkingLevels(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="parking-levels" theme="light">{" "}<main class="stage park" id="park">{" "}<svg class="park-scene" id="park-scene" aria-hidden="true"></svg>{" "}<p class="park-beam"><span>Max headroom 2.10 m</span></p>{" "}<section class="park-panel" aria-labelledby="park-panel-title">{" "}<h1 id="park-panel-title">Ferry Street car park</h1>{" "}<p class="park-panel-lead">Lifts and stairs. Choose a level.</p>{" "}<div class="park-buttons" role="group" aria-label="Levels" id="park-buttons"></div>{" "}<p class="park-here" aria-live="polite"><span class="park-here-label">You are on</span><b id="park-here">Level 3, Lime</b></p>{" "}<p class="park-note" id="park-note"></p>{" "}<p class="park-pay">Pay at the machine on G before you return to your car. Lost ticket £24. Open 06.00 to 00.30.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
