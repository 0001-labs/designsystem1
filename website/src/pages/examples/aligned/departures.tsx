/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./departures.css"], scripts: ["./departures.client.ts"] });

export default async function Departures(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="departures" theme="dark">{" "}<main class="stage departures" id="board-stage">{" "}<h1 class="sr-only">Departures to the winter grounds</h1>{" "}<div class="title" id="title" aria-hidden="true"></div>{" "}<div class="clock" id="clock" aria-hidden="true"></div>{" "}<p class="sub" id="sub">Winter grounds <span>Hivernage</span></p>{" "}<div class="labels" id="labels" aria-hidden="true"></div>{" "}<div class="wall" id="wall" aria-hidden="true"></div>{" "}<div class="sr-only"><table id="table"></table></div>{" "}<p class="foot" id="foot">Flocks board from the reed beds. Departures wait for a north wind and a clear night.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
