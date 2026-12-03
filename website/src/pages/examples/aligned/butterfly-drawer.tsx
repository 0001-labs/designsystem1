/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./butterfly-drawer.css"], scripts: ["./butterfly-drawer.client.ts"] });

export default async function ButterflyDrawer(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="butterfly-drawer" theme="dark">{" "}<main class="stage bf" id="bf">{" "}<div class="bf-wood" aria-hidden="true"></div>{" "}<p class="bf-plate" id="plate" aria-live="polite"><b id="plate-name">Drawer 14. Lepidoptera of the North</b><span id="plate-data">Papilionidae, Pieridae, Nymphalidae and Lycaenidae, arranged after Linnaeus</span></p>{" "}<section class="bf-drawer" id="drawer" aria-label="Drawer 14, unit trays of pinned butterflies"></section>{" "}<div class="bf-glass" aria-hidden="true"></div>{" "}<svg class="bf-defs" aria-hidden="true" width="0" height="0"><defs id="defs"></defs></svg>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
