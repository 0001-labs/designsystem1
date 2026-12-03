/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./memory-game.css"], scripts: ["./memory-game.client.ts"] });

export default async function MemoryGame(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="memory-game" theme="light">{" "}<main class="stage mg">{" "}<header class="mg-head">{" "}<p class="mg-maker">A Hedgerow Games pastime for two or more, or one patient person</p>{" "}<h1>Spot the Pair</h1>{" "}<p class="mg-rules">Sixteen cards, eight birds. Turn two at a time; when they match, they stay up. Fewer turns is better birding.</p>{" "}</header>{" "}<dl class="mg-score">{" "}<div><dt>Turns</dt><dd id="mg-moves">0</dd></div>{" "}<div><dt>Pairs</dt><dd><span id="mg-pairs">0</span>/8</dd></div>{" "}<div><dt>Time</dt><dd id="mg-time">0:00</dd></div>{" "}</dl>{" "}<section class="mg-list" aria-labelledby="mg-list-title">{" "}<h2 id="mg-list-title">Spotter’s checklist</h2>{" "}<ol id="mg-checklist"></ol>{" "}</section>{" "}<div class="mg-end">{" "}<p class="mg-status" id="mg-status" aria-live="polite">Turn any card to begin.</p>{" "}<button type="button" class="mg-deal" id="mg-deal">Shuffle and deal again</button>{" "}</div>{" "}<div class="mg-board" id="mg-board" role="grid" aria-label="Sixteen face-down cards" data-own-keys></div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
