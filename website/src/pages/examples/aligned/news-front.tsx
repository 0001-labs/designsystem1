/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./news-front.css"], scripts: ["./news-front.client.ts"] });

export default async function NewsFront(ctx: Ctx<any>) {
  ctx.use(files);
  const SECTIONS = ['News', 'Council', 'Schools', 'Sport', 'Fete 2026', 'Planning', 'Letters', 'Lost and found', 'Births and deaths', 'Weather', 'Puzzles', 'Archive since 1871'];
  const TICKER = [
    'Autumn fete: the tombola is being drawn now, ticket 0412 has won a ham',
    'Marrow judging delayed by rain; marrows reported unbothered',
    'Lost on the green: one red wellington, left foot, child’s size 11',
    'Bake-off: Mrs Achterberg’s lemon drizzle disqualified for being “too good”, appeal pending',
    'B1172 now clear after this morning’s swan',
  ];
  const MOST = [
    'Bench on Mill Green to be repainted green after four-hour meeting',
    'Swan holds up traffic for forty minutes on the B1172',
    'The church clock has been four minutes fast since 1996. We asked why',
    'Missing tortoise Gerald found 300 metres from home after eight months',
    'Fenwick Rovers lose 0–7; manager praises “outstanding second half”',
  ];
  const HOURS = [['12', '9°', 'rain'], ['13', '9°', 'rain'], ['14', '10°', 'cloud'], ['15', '10°', 'cloud'], ['16', '8°', 'sun']];
  const PLANNING = [
    ['14 Tanners Lane', 'Replace shed with slightly larger shed', '2 objections'],
    ['The Old Forge', 'Change of use: forge to café to forge', 'Pending'],
    ['3 Coopers Row', 'Second chimney, decorative', 'Approved'],
    ['Hollow Farm', 'Polytunnel for the vicar’s dahlias', '1 objection'],
    ['5 Mill Green', 'Window boxes, quantity: six', 'Approved'],
  ];
  return <><AlignedStudy slug="news-front" theme="light">{" "}<main class="stage nf">{" "}<div class="nf-util">{" "}<span>Saturday 14 November 2026</span>{" "}<span>Edition no. 41,207</span>{" "}<span class="nf-util-end"><a href="#subscribe">Subscribe for £1 a week</a><a href="#sign-in">Sign in</a></span>{" "}</div>{" "}<header class="nf-mast">{" "}<h1>The Fenwick Clarion</h1>{" "}<p>Lower Fenwick’s newspaper since 1871. Population 2,340; readership, most of it.</p>{" "}</header>{" "}<div class="nf-ticker" aria-label="Live updates">{" "}<b class="nf-live">Live</b>{" "}<div class="nf-track"><p id="ticker">{[...TICKER, ...TICKER].map((t, i) => <span aria-hidden={i >= TICKER.length ? 'true' : undefined}>{t}</span>)}</p></div>{" "}</div>{" "}<nav class="nf-rail" aria-label="Sections">{" "}<ul>{SECTIONS.map((s, i) => <li><a href={`#${s.toLowerCase().replace(/\W+/g, '-')}`} aria-current={i === 0 ? 'page' : undefined}>{s}</a></li>)}</ul>{" "}<p class="nf-tip">Got a story? Ring Hattie on Fenwick 4417 or leave a note at the post office.</p>{" "}</nav>{" "}<section class="nf-main" aria-label="Top stories">{" "}<figure class="nf-lead-pic">{" "}<img src="/examples/images/birdie-mallard.jpg" alt="A mallard drake on the pond" />{" "}<figcaption>A Mill Green mallard, who did not attend. The bench, out of shot, is currently brown.</figcaption>{" "}</figure>{" "}<article class="nf-lead">{" "}<p class="nf-kicker">Council</p>{" "}<h2><a href="#bench">Bench on Mill Green to be repainted green, council decides after four-hour meeting</a></h2>{" "}<p class="nf-stand">The vote passed four to three. Councillor Pratt, who wanted “a heritage blue”, says the matter is not over and has asked for the minutes.</p>{" "}<p class="nf-by">Hattie Ng, local democracy reporter. Updated 2 hours ago. <a href="#comments">212 comments</a></p>{" "}</article>{" "}<div class="nf-seconds">{" "}<article class="nf-second">{" "}<img src="/examples/images/birdie-swan.jpg" alt="A mute swan on still water" />{" "}<p class="nf-kicker">Roads</p>{" "}<h3><a href="#swan">Swan holds up B1172 for forty minutes; drivers “not in a position to argue”</a></h3>{" "}<p class="nf-meta">5 hours ago</p>{" "}</article>{" "}<article class="nf-second nf-plain">{" "}<p class="nf-kicker">Pets</p>{" "}<h3><a href="#gerald">Gerald the tortoise found 300 metres from home after eight months</a></h3>{" "}<p class="nf-meta">Yesterday</p>{" "}</article>{" "}<article class="nf-second nf-plain">{" "}<p class="nf-kicker nf-opinion">Opinion</p>{" "}<h3><a href="#roundabout">The new roundabout is fine, actually</a></h3>{" "}<p class="nf-meta">Derek Lowe, retired driving instructor</p>{" "}</article>{" "}</div>{" "}<div class="nf-more">{" "}<article><p class="nf-kicker">Sport</p><h4>Fenwick Rovers lose 0–7 at home</h4><p>Manager Sal Brennan praised an “outstanding second half”, in which Rovers conceded only four. Next week: away at Upper Fenwick, who have a pitch.</p><h4>Bowls ladder: Dennis still top</h4><p>Eleventh week running. A challenger has not been found.</p></article>{" "}<article><p class="nf-kicker">Schools</p><h4>Year 4’s egg-box longship to go on show</h4><p>The Viking ship, built from 1,140 egg boxes, will sail at the library from Monday. Visitors are asked not to board it.</p><h4>Robin census: fourteen</h4><p>Up from eleven last year. Fenwick Primary counted from the playground at break.</p></article>{" "}<article><p class="nf-kicker">Letters</p><p class="nf-letter">Sir, the church clock has been four minutes fast since 1996. I have written about this every year. Is anyone going to do anything, or are we all simply to arrive early for ever?</p><p class="nf-meta">R. Lisle, Coopers Row</p><p class="nf-kicker">Births</p><p>A calf at Hollow Farm, named Clarion by readers’ vote, beating Daisy by nine.</p></article>{" "}</div>{" "}</section>{" "}<aside class="nf-side" aria-label="Weather, most read and notices">{" "}<section class="nf-weather" aria-label="Weather">{" "}<p class="nf-temp">9°</p>{" "}<p class="nf-sky"><b>Lower Fenwick, now</b>Drizzle until three, then thinking about it.</p>{" "}<ol class="nf-hours">{" "}{HOURS.map(([h, t, sky]) => <li><span>{h}:00</span><i class={`nf-${sky}`} aria-label={sky}></i><b>{t}</b></li>)}{" "}</ol>{" "}</section>{" "}<section class="nf-most" aria-labelledby="nf-most-h">{" "}<h2 id="nf-most-h">Most read</h2>{" "}<ol>{MOST.map(m => <li><a href="#most">{m}</a></li>)}</ol>{" "}</section>{" "}<section class="nf-bins" aria-label="Bin day">{" "}<p><b>Bin day is Thursday.</b> Green bin and glass. Not the brown one; that is next week.</p>{" "}</section>{" "}<section class="nf-plan" aria-labelledby="nf-plan-h">{" "}<h2 id="nf-plan-h">Planning this week</h2>{" "}<dl>{PLANNING.map(([where, what, state]) => <div><dt>{where}</dt><dd>{what}</dd><dd class="nf-state">{state}</dd></div>)}</dl>{" "}</section>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
