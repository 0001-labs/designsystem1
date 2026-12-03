/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./piano-roll.css"], scripts: ["./piano-roll.client.ts"] });

export default async function PianoRoll(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="piano-roll" theme="dark">{" "}<main class="stage pr" id="pr">{" "}<h1 class="pr-sr">The Gridiron Rag, a word roll for player piano</h1>{" "}<div class="pr-box" id="box" aria-hidden="true">{" "}<svg class="pr-paper" id="paper"></svg>{" "}<div class="pr-spool pr-spool-top"></div>{" "}</div>{" "}<div class="pr-tracker" id="tracker" aria-hidden="true"></div>{" "}<div class="pr-keys" id="keys" aria-hidden="true"></div>{" "}<div class="pr-takeup" aria-hidden="true"></div>{" "}<aside class="pr-fall">{" "}<p class="pr-maker">Aurelia</p>{" "}<p class="pr-model">Player piano, eighty-eight note</p>{" "}<div class="pr-now">{" "}<p class="pr-label">On the spool</p>{" "}<p class="pr-title">The Gridiron Rag</p>{" "}<p>Fox-trot. Played by Rosa Lindqvist</p>{" "}<p>Roll 4471, Nordisk Notevalse Co.</p>{" "}</div>{" "}<div class="pr-tempo" aria-label="Tempo 70">{" "}<p class="pr-label">Tempo</p>{" "}<div class="pr-scale" id="scale"></div>{" "}</div>{" "}<div class="pr-controls">{" "}<button type="button" id="play" aria-pressed="false">Play</button>{" "}<button type="button" id="rewind">Rewind</button>{" "}</div>{" "}<p class="pr-hint">Play sounds the roll. It can be loud, as pianos are.</p>{" "}<div class="pr-singing"><p class="pr-label">Sing along</p><p class="pr-sing" id="sing" aria-live="off"></p></div>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
