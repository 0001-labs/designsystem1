/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./mineral-drawer.css"], scripts: ["./mineral-drawer.client.ts"] });

export default async function MineralDrawer(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="mineral-drawer" theme="light">{" "}<main class="stage mineral" id="mineral">{" "}<div class="mineral-cabinet" aria-hidden="true"></div>{" "}<div class="mineral-floor" id="floor" aria-hidden="true"></div>{" "}<h1 class="mineral-sr">Mineral cabinet C, drawer 14: minerals of the northern orefield</h1>{" "}<ul class="mineral-trays" id="trays" aria-label="Specimens in the drawer"></ul>{" "}<div class="mineral-front" id="front">{" "}<p class="mineral-holder"><span>Cabinet C &nbsp;Drawer 14</span>Minerals of the northern orefield</p>{" "}<span class="mineral-pull" aria-hidden="true"></span>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
