/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./sankey-day.css"], scripts: ["./sankey-day.client.ts"] });

export default async function SankeyDay(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="sankey-day" theme="light">{" "}<main class="stage sk" id="sk">{" "}<header class="sk-head">{" "}<p class="sk-date">Tuesday 10 November</p>{" "}<h1>Where Tuesday went</h1>{" "}<p class="sk-dek">One day's energy, from waking to sleep, measured in spoons. A spoon is one square. I got up with twenty and went to bed with none.</p>{" "}</header>{" "}<figure class="sk-fig" id="fig">{" "}<svg id="chart" role="img" aria-labelledby="chart-title">{" "}<title id="chart-title">Twenty spoons of energy flowing from sleep, coffee and food, through morning, afternoon and evening, into the day's tasks.</title>{" "}</svg>{" "}</figure>{" "}<aside class="sk-notes">{" "}<h2>Notes</h2>{" "}<ol>{" "}<li>The third coffee, at 15:10, was borrowed against Wednesday. It is drawn hatched and will be repaid as a nap.</li>{" "}<li>Meetings took four spoons. None of them had an agenda; one of them was about agendas.</li>{" "}<li>The memo was the only thing on the list. It got five, all before lunch, which is when memos are written.</li>{" "}<li>The cat gave one spoon by sitting on the keyboard at 21:00, which counts as rest.</li>{" "}</ol>{" "}<p class="sk-hover">Point at a source or a task to follow its spoons.</p>{" "}</aside>{" "}<p class="sk-foot">Unspent at midnight: 0. Carried into Wednesday: minus 1.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
