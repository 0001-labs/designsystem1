/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./scoreboard.css"], scripts: ["./scoreboard.client.ts"] });

export default async function Scoreboard(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="scoreboard" theme="dark">{" "}<main class="stage ballpark">{" "}<canvas id="board" class="bulbs" role="img" aria-labelledby="score-text"></canvas>{" "}<p id="score-text" class="visually-hidden">Halloran Field. Top of the seventh: Gulls 3, Owls 4. Two balls, one strike, two out. Gulls by inning: 0 1 0 0 2 0 0; Owls: 2 0 0 1 1 0. Hits 7 and 9, errors 1 and 0.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
