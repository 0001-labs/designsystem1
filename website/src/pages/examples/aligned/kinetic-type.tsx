/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./kinetic-type.css"], scripts: ["./kinetic-type.client.ts"] });

export default async function KineticType(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="kinetic-type" theme="light">{" "}<main class="stage kinetic" id="kinetic">{" "}<h1 class="sr" id="phrase">One square at a time</h1>{" "}<canvas class="traces" id="traces" aria-hidden="true"></canvas>{" "}<div class="cells" id="cells" aria-hidden="true"></div>{" "}<i class="source" id="source" aria-hidden="true"></i>{" "}<p class="caption">{" "}<b>Sequence for a film about surveyors</b>{" "}Each square of every letter moves one square a beat, and only along the lines. Press anywhere, or the space bar, for the next card.{" "}</p>{" "}<p class="card-count" id="card" aria-live="polite">Card 1 of 4</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
