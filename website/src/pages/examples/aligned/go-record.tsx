/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./go-record.css"], scripts: ["./go-record.client.ts"] });

export default async function GoRecord(ctx: Ctx<any>) {
  ctx.use(files);
  const comments: { move: number; text: string }[] = [
    { move: 1, text: 'Black takes the upper right star point. Tsuruoka has opened here in every game of the cup.' },
    { move: 5, text: 'A stone high on the right side, so both of Black’s corners face the same open water.' },
    { move: 6, text: 'Mori approaches at once, before the right side can harden into a wall.' },
    { move: 7, text: 'A pincer three lines away. Severe; Diagram 1 shows the quieter enclosure most players choose.' },
    { move: 8, text: 'White slides under to the 3-3 point: a small life in the corner, the outside given away.' },
    { move: 13, text: 'Black’s wall now faces the right side, and the stone at 5 works twice.' },
    { move: 14, text: 'The same approach in the other corner, and Black pincers again. Consistency, or stubbornness?' },
    { move: 22, text: 'Standard to here. White is settled on the top; Black keeps the move.' },
    { move: 29, text: 'Tengen. The room went quiet, and one commentator put down his tea.' },
    { move: 30, text: 'Mori ignores the centre stone and takes the last wide point on the top side.' },
    { move: 35, text: 'Black reaches toward the middle. The stone at 29 is beginning to make sense.' },
    { move: 38, text: 'White invades the right. Diagram 2: why Black cannot simply cut at 40.' },
    { move: 41, text: 'Black caps from the outside. Mori spent thirty-eight minutes on her reply; the record continues overleaf.' },
  ];
  return <><AlignedStudy slug="go-record" theme="dark">{" "}<main class="stage gorec">{" "}<div class="gr-board" id="board" data-own-keys tabindex="0" aria-label="The board. Left and right arrows step through the moves; Home and End go to the first and last.">{" "}<svg id="boardSvg" aria-hidden="true"></svg>{" "}</div>{" "}<header class="gr-head">{" "}<p class="gr-cup" lang="ja">第三十一期 鴨川杯 決勝 第二局</p>{" "}<p class="gr-cup-en">The 31st Kamogawa Cup, final, game two</p>{" "}<h1>The tengen game</h1>{" "}</header>{" "}<dl class="gr-players">{" "}<div><dt><span class="gr-dot b"></span>Black</dt><dd>Tsuruoka Sen, 4-dan</dd></div>{" "}<div><dt><span class="gr-dot w"></span>White</dt><dd>Mori Kaede, 7-dan</dd></div>{" "}<div><dt>Komi</dt><dd>6½ points, three hours each</dd></div>{" "}<div><dt>Played</dt><dd>Kyoto, 12 October 2026</dd></div>{" "}<div><dt>Result</dt><dd>White by 2½ after 214 moves</dd></div>{" "}</dl>{" "}<div class="gr-controls" role="group" aria-label="Moves">{" "}<button type="button" id="first" aria-label="First move">|◀</button>{" "}<button type="button" id="back" aria-label="Back one move">◀</button>{" "}<output id="readout" aria-live="polite"></output>{" "}<button type="button" id="next" aria-label="Next move">▶</button>{" "}<button type="button" id="last" aria-label="Last move">▶|</button>{" "}</div>{" "}<ol class="gr-comments" id="comments" reversed>{" "}{comments.map(c => (
        <li data-move={c.move}>{" "}<button type="button" class="gr-jump" data-move={c.move} aria-label={`Go to move ${c.move}`}>{c.move}</button>{" "}<p>{c.text}</p>{" "}</li>
      ))}{" "}</ol>{" "}<figure class="gr-diagram d1">{" "}<svg id="dia1" viewBox="0 0 9 7" aria-hidden="true"></svg>{" "}<figcaption><b>Diagram 1</b> 7 at 1 instead: White extends to 2 and both sides settle.</figcaption>{" "}</figure>{" "}<figure class="gr-diagram d2">{" "}<svg id="dia2" viewBox="0 0 9 7" aria-hidden="true"></svg>{" "}<figcaption><b>Diagram 2</b> If Black cuts at 1, White 2 and 4 leave the cutting stone short of breath.</figcaption>{" "}</figure>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
