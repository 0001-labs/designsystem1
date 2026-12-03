/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./ski-trails.css"], scripts: ["./ski-trails.client.ts"] });

export default async function SkiTrails(ctx: Ctx<any>) {
  ctx.use(files);
  const RUNS = [
    { id: 'meadow', name: 'Picture Book Meadow', aisle: 'Children’s, aisle 1', grade: 'green', status: 'open' },
    { id: 'cookery', name: 'Cookery Traverse', aisle: 'Food and drink, aisle 3', grade: 'green', status: 'open' },
    { id: 'travel', name: 'Travel Bowl', aisle: 'Maps and guides, aisle 5', grade: 'blue', status: 'open' },
    { id: 'history', name: 'History Glade', aisle: 'Reshelving until 11.00', grade: 'blue', status: 'groom' },
    { id: 'crime', name: 'Crime Chute', aisle: 'Fiction, aisle 8', grade: 'black', status: 'open' },
    { id: 'scifi', name: 'Science Fiction Moguls', aisle: 'Fiction, aisle 8½', grade: 'black', status: 'open' },
    { id: 'philosophy', name: 'Philosophy Face', aisle: 'Upstairs, aisle 9; no handrail', grade: 'double', status: 'open' },
    { id: 'poetry', name: 'Poetry Couloir', aisle: 'A reading is in progress', grade: 'double', status: 'closed' },
  ];
  const STATUS: Record<string, string> = { open: 'Open', groom: 'Grooming', closed: 'Closed' };
  const GRADE: Record<string, string> = { green: 'Easy', blue: 'Intermediate', black: 'Difficult', double: 'Experts only' };
  return <><AlignedStudy slug="ski-trails" theme="dark">{" "}<main class="stage ski">{" "}<header class="ski-head">{" "}<h1>Altitude Books</h1>{" "}<p>Trail board, Saturday 14 November. Doors open 9.00, last descent to the till 17.45.</p>{" "}</header>{" "}<ol class="ski-runs" id="runs" aria-label="Runs">{" "}{RUNS.map(run => (
        <li>{" "}<button type="button" class="ski-run" data-run={run.id} data-status={run.status}>{" "}<span class={`ski-plate ski-${run.grade}`} title={GRADE[run.grade]}><i></i>{run.grade === 'double' && <i></i>}</span>{" "}<span class="ski-name">{run.name}</span>{" "}<span class="ski-aisle">{run.aisle}</span>{" "}<span class="ski-status">{STATUS[run.status]}</span>{" "}</button>{" "}</li>
      ))}{" "}</ol>{" "}<section class="ski-lifts" aria-label="Lifts">{" "}<h2>Lifts</h2>{" "}<ul>{" "}<li><b>Stairwell Gondola</b><span>Ground to First Floor, every 4 min</span></li>{" "}<li><b>Poetry Chair</b><span>Two at a time, no browsing aloft</span></li>{" "}<li><b>Pushchair Drag</b><span>Children’s floor, ramp at the side door</span></li>{" "}</ul>{" "}</section>{" "}<section class="ski-report" aria-label="Snow report">{" "}<dl>{" "}<div><dt>New overnight</dt><dd>34 titles</dd></div>{" "}<div><dt>Base</dt><dd>1.2 m of paperbacks</dd></div>{" "}<div><dt>Stack danger</dt><dd><b>3</b> Considerable</dd></div>{" "}</dl>{" "}<p>Tall piles in Remainders. Walk, don’t browse, under the tables.</p>{" "}</section>{" "}<figure class="ski-map" aria-label="Trail map of the shop">{" "}<svg id="map" role="img" aria-label="The shop drawn as a mountain, with its runs and lifts"></svg>{" "}</figure>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
