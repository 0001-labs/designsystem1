/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./bingo-card.css"], scripts: ["./bingo-card.client.ts"] });

export default async function BingoCard(ctx: Ctx<any>) {
  ctx.use(files);
  const CARD = [
    [7, 22, 33, 52, 66],
    [12, 17, 41, 47, 71],
    [3, 29, 0, 60, 63],
    [14, 19, 38, 55, 75],
    [9, 26, 44, 49, 68],
  ];
  const LETTERS = ['B', 'I', 'N', 'G', 'O'];
  return <><AlignedStudy slug="bingo-card" theme="light">{" "}<main class="stage bingo" id="bingo">{" "}<header class="bg-hall">{" "}<p class="bg-name">The Lantern Rooms</p>{" "}<p class="bg-session">Tuesday evening session, eyes down at half seven</p>{" "}</header>{" "}<p class="bg-game">Game 4 of 9<br /><b>One line wins £25</b><br />Full house £120</p>{" "}<section class="bg-card" aria-label="Your card, number 0417">{" "}<div class="bg-letters" aria-hidden="true">{LETTERS.map(l => <span>{l}</span>)}</div>{" "}<div class="bg-cells" id="cells" role="grid" aria-label="Card numbers">{" "}{CARD.map((row, r) => (
          <div role="row" class="bg-row">{" "}{row.map((n, c) => n === 0
              ? <span role="gridcell" class="bg-cell bg-free is-dabbed" data-r={r} data-c={c} aria-label="Free space, dabbed"><i class="bg-daub" aria-hidden="true"></i><em>Free</em></span>
              : <button type="button" role="gridcell" class="bg-cell" data-n={n} data-r={r} data-c={c} aria-label={`${LETTERS[c]} ${n}`} aria-pressed="false"><i class="bg-daub" aria-hidden="true"></i><span>{n}</span></button>)}{" "}</div>
        ))}{" "}</div>{" "}<svg class="bg-strike" id="strike" aria-hidden="true"></svg>{" "}<p class="bg-serial"><span>Card 0417</span><span>Sheet 3, pink</span></p>{" "}</section>{" "}<section class="bg-caller" aria-label="The caller">{" "}<div class="bg-ball" id="ball" aria-hidden="true"><span class="bg-ball-letter" id="ball-letter">G</span><span class="bg-ball-n" id="ball-n">47</span></div>{" "}<div class="bg-call">{" "}<p class="bg-said" id="said" aria-live="polite">Four and seven, forty-seven</p>{" "}<p class="bg-count" id="count">Call 12 of 75</p>{" "}<p class="bg-hint" id="hint" aria-live="polite">Dab the numbers you have. A line across, down or corner to corner wins.</p>{" "}</div>{" "}<button type="button" class="bg-go" id="go">Call the next number</button>{" "}</section>{" "}<section class="bg-board" aria-label="Flashboard of called numbers">{" "}<svg id="board" role="img" aria-label="Numbers called so far"></svg>{" "}</section>{" "}<section class="bg-night" aria-label="Tonight's games">{" "}<h2>Tonight</h2>{" "}<ol>{" "}<li><span>Early bird</span><span>£10</span></li>{" "}<li><span>Two lines</span><span>£15</span></li>{" "}<li><span>Four corners</span><span>£12</span></li>{" "}<li class="is-now"><span>Line and house</span><span>£25, £120</span></li>{" "}<li><span>The kite</span><span>£20</span></li>{" "}<li><span>Pie and peas</span><span>£3.50</span></li>{" "}<li><span>Postage stamp</span><span>£15</span></li>{" "}<li><span>Blackout</span><span>£60</span></li>{" "}<li><span>Snowball, 52 calls</span><span>£340</span></li>{" "}</ol>{" "}</section>{" "}<p class="bg-small">Shout before the next number is called or the prize rolls over. Dabbers are 80p at the bar. Please do not dab the tables.</p>{" "}<div class="bg-win" id="win" hidden>{" "}<p class="bg-win-word">House!</p>{" "}<p class="bg-win-line">A line on card 0417. Stay in your seat, a checker is coming over with £25.</p>{" "}<button type="button" class="bg-again" id="again">Play the next game</button>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
