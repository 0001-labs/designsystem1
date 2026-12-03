/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./arcade-scores.css"], scripts: ["./arcade-scores.client.ts"] });

export default async function ArcadeScores(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="arcade-scores" theme="dark">{" "}<main class="stage arcade">{" "}<h1 class="ar-sr">Lamplight Raid: hall of fame</h1>{" "}<div class="ar-sr">{" "}<ol id="ar-list"></ol>{" "}</div>{" "}<svg class="ar-screen" id="ar-screen" aria-hidden="true" shape-rendering="crispEdges"></svg>{" "}<button type="button" class="ar-coin" id="ar-coin">Insert coin</button>{" "}<p class="ar-sr" id="ar-status" aria-live="polite"></p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
