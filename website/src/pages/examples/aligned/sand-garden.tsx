/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./sand-garden.css"], scripts: ["./sand-garden.client.ts"] });

export default async function SandGarden(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="sand-garden" theme="light">{" "}<main class="stage karesansui">{" "}<header class="place">{" "}<h1>Kōsen-in, the south garden</h1>{" "}<p>Five stones in white gravel, raked each morning before the gate opens at eight</p>{" "}</header>{" "}<canvas class="garden" id="garden" role="img" aria-label="A raked gravel garden drawn in characters: stones with moss, rings raked around them, straight lines elsewhere"></canvas>{" "}<aside class="poem" lang="ja" aria-label="Haiku">{" "}<p class="tate">熊手去り<br />石は輪をもつ<br />秋の風</p>{" "}</aside>{" "}<div class="english">{" "}<p class="haiku">The rake has gone home.<br />Each stone keeps its own circles.<br />Autumn wind, passing.</p>{" "}<p class="how">Move over the gravel to rake it. Press to set a pebble.</p>{" "}<button type="button" class="rake" id="rake">Rake again</button>{" "}</div>{" "}<p class="foot">Gravel of Shirakawa granite, raked to a depth of two fingers</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
