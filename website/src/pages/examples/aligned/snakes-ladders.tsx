/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./snakes-ladders.css"], scripts: ["./snakes-ladders.client.ts"] });

export default async function SnakesLadders(ctx: Ctx<any>) {
  ctx.use(files);
  const LADDERS: [number, number, string][] = [
    [4, 25, 'Watered the office plant'],
    [13, 46, 'Refilled the printer'],
    [33, 49, 'Remembered every name'],
    [42, 63, 'Fixed the wifi by unplugging it'],
    [50, 69, 'Brought in a lemon drizzle'],
    [62, 81, 'Clear desk on a Friday'],
    [74, 92, 'Answered within the hour'],
  ];
  const SNAKES: [number, number, string][] = [
    [27, 5, 'Replied all'],
    [40, 3, 'Microwaved fish'],
    [43, 18, 'Took the last coffee, made none'],
    [54, 31, 'Talked for ten minutes on mute'],
    [66, 45, 'Booked a meeting at 16.55'],
    [76, 58, 'Left the stapler empty'],
    [89, 53, 'Called it a quick sync'],
    [99, 41, 'Deployed on a Friday'],
  ];
  const place = (n: number) => {
    const fromFoot = Math.floor((n - 1) / 10);
    const along = (n - 1) % 10;
    return { col: fromFoot % 2 === 0 ? along : 9 - along, row: 9 - fromFoot };
  };
  const TINTS = ['#e8423a', '#f6b81f', '#2f7fd6', '#2fa36b'];
  const squares = Array.from({ length: 100 }, (_, i) => ({ n: i + 1, ...place(i + 1) }))
    .sort((a, b) => a.row - b.row || a.col - b.col)
    .map(s => ({ ...s, tint: (s.row + s.col) % 2 === 0 ? TINTS[(9 - s.row + Math.floor(s.col / 5)) % 4] : null }));
  return <><AlignedStudy slug="snakes-ladders" theme="dark">{" "}<main class="stage sl">{" "}<div class="sl-board" id="board" style="--cell: 4">{" "}<div class="sl-squares" aria-hidden="true">{" "}{squares.map(s => (
          <span
            class:list={['sl-sq', { 'sl-plain': !s.tint, 'sl-home': s.n === 100 }]}
            style={s.tint ? `--tint: ${s.tint}` : undefined}
          ><b>{s.n}</b></span>
        ))}{" "}</div>{" "}<svg class="sl-art" viewBox="0 0 10 10" aria-hidden="true">{" "}<g id="ladders"></g>{" "}<g id="snakes"></g>{" "}</svg>{" "}<i class="sl-pawn sl-pawn-you" id="pawn-you" aria-hidden="true"></i>{" "}<i class="sl-pawn sl-pawn-gary" id="pawn-gary" aria-hidden="true"></i>{" "}</div>{" "}<section class="sl-panel" id="panel" aria-label="The game">{" "}<header class="sl-head">{" "}<h1>Ups <span>&amp;</span> Downs</h1>{" "}<p>The game of office virtue, for two colleagues aged 8 to retirement</p>{" "}</header>{" "}<div class="sl-play">{" "}<button type="button" class="sl-die" id="die" aria-label="Roll the die">{" "}<span class="sl-face" id="face" data-n="6" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>{" "}<span class="sl-roll">Roll</span>{" "}</button>{" "}<dl class="sl-scores">{" "}<div><dt><i class="sl-dot sl-dot-you"></i>You</dt><dd id="at-you">Start</dd></div>{" "}<div><dt><i class="sl-dot sl-dot-gary"></i>Gary from Accounts</dt><dd id="at-gary">Start</dd></div>{" "}</dl>{" "}</div>{" "}<p class="sl-news" id="news" aria-live="polite">Roll a six or anything else; this office has no waiting rule. First to 100 goes home early.</p>{" "}<ol class="sl-how">{" "}<li>Roll the die and walk your counter that many squares, up the board and back.</li>{" "}<li>Land at the foot of a ladder and climb it. Land on a snake's head and slide to its tail.</li>{" "}<li>Gary rolls after you. He always rolls after you.</li>{" "}</ol>{" "}<div class="sl-rules">{" "}<section>{" "}<h2>Ladders</h2>{" "}<ul>{LADDERS.map(([a, b, deed]) => <li><b>{a}</b><span>{deed}</span><em>{b}</em></li>)}</ul>{" "}</section>{" "}<section>{" "}<h2>Snakes</h2>{" "}<ul>{SNAKES.map(([a, b, sin]) => <li><b>{a}</b><span>{sin}</span><em>{b}</em></li>)}</ul>{" "}</section>{" "}</div>{" "}<p class="sl-foot">No. 412. Board, two counters and one die. Contents may settle in transit.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
