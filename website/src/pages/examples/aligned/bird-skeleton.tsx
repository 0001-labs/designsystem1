/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./bird-skeleton.css"], scripts: ["./bird-skeleton.client.ts"] });

export default async function BirdSkeleton(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="bird-skeleton" theme="light">{" "}<main class="stage plate">{" "}<div class="pl-mark" aria-hidden="true"></div>{" "}<p class="pl-series">Osteology of Birds</p>{" "}<p class="pl-number">Plate XIV.</p>{" "}<svg class="pl-drawing" id="drawing" role="img" aria-labelledby="caption"></svg>{" "}<section class="pl-key" aria-labelledby="key-title">{" "}<h2 id="key-title">Explanation of the plate</h2>{" "}<ol id="key"></ol>{" "}<p class="pl-note">Drawn from a male taken on the marshes in March and mounted standing. The neck is shown in its resting curve; in flight it folds back upon the shoulders and the head is carried between them.</p>{" "}</section>{" "}<h1 class="pl-caption" id="caption"><i>Ardea cinerea</i>, Linn. The Grey Heron. Skeleton from the left side, one-fifth of natural size.</h1>{" "}<p class="pl-del">E. Harrow del. et sc.</p>{" "}<p class="pl-imp">Fennick &amp; Sons imp.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
