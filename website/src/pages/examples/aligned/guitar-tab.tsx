/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./guitar-tab.css"], scripts: ["./guitar-tab.client.ts"] });

export default async function GuitarTab(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="guitar-tab" theme="dark">{" "}<main class="stage gt" id="gt">{" "}<svg class="gt-sky" id="sky" aria-hidden="true"></svg>{" "}<header class="gt-head">{" "}<h1>Twinkle, Twinkle, Little&nbsp;Star</h1>{" "}<p>Traditional melody, words by Jane Taylor (1806). Arranged for a sleepy room by Mira Okafor.</p>{" "}</header>{" "}<figure class="gt-tab" id="tab-box">{" "}<svg id="tab" role="img" aria-label="Tablature of the melody in six phrases, with chords above and words below."></svg>{" "}</figure>{" "}<aside class="gt-side">{" "}<div class="gt-tuning" aria-label="Tuning: standard, E A D G B E, low to high">{" "}<p class="gt-key">Tuning</p>{" "}<ol aria-hidden="true"><li>E</li><li>A</li><li>D</li><li>G</li><li>B</li><li>e</li></ol>{" "}<p class="gt-key">Capo</p><p class="gt-val">None</p>{" "}<p class="gt-key">Tempo</p><p class="gt-val">66 beats a minute, the speed of a pram being rocked</p>{" "}</div>{" "}<div class="gt-chords" aria-label="Chord shapes">{" "}<svg id="chords" role="img" aria-label="C: x32010. F, small: xx3211. G: 320003."></svg>{" "}</div>{" "}<div class="gt-strum" aria-label="Strumming pattern: down, down up, up down up">{" "}<p class="gt-key">Second time round, strum</p>{" "}<svg id="strum" aria-hidden="true"></svg>{" "}</div>{" "}<div class="gt-play">{" "}<button type="button" id="play" aria-pressed="false">Play it softly</button>{" "}<p id="now" aria-live="polite">Pick the melody with your thumb; let each note ring.</p>{" "}</div>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
