/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./motel-sign.css"], scripts: ["./motel-sign.client.ts"] });

export default async function MotelSign(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="motel-sign" theme="dark">{" "}<main class="stage motel" id="motel">{" "}<h1 class="motel-sr">Flyway Motor Court: vacancy, rates by the night for geese, swans and cranes</h1>{" "}<svg class="motel-scene" id="motel-scene" aria-hidden="true"></svg>{" "}<button type="button" class="motel-vac" id="motel-vac" aria-pressed="false">Light the NO</button>{" "}<section class="motel-board" id="motel-board" aria-label="Tonight's rates">{" "}<ul id="motel-lines"></ul>{" "}</section>{" "}<p class="motel-curb">Flyway Motor Court, Route 9 at Marsh Junction. Open all season, both directions. Pond view from every room; ring the bell twice for the night porter.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
