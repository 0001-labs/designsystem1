/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./herbarium.css"], scripts: ["./herbarium.client.ts"] });

export default async function Herbarium(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="herbarium" theme="light">{" "}<main class="stage herbarium">{" "}<figure class="sheet" id="sheet">{" "}<svg class="drawing" id="drawing" role="img" aria-labelledby="name"></svg>{" "}<div class="loupe" id="loupe" aria-hidden="true"><svg id="loupe-drawing"></svg></div>{" "}</figure>{" "}<article class="record">{" "}<p class="house">Herbarium of the Northern Shore</p>{" "}<h1 id="name"><i id="binomial"></i> <span id="author"></span></h1>{" "}<p class="common" id="common"></p>{" "}<dl class="fields" id="fields"></dl>{" "}<p class="notes" id="notes"></p>{" "}<div class="others" id="others" role="group" aria-label="Other sheets in the folder"></div>{" "}<p class="hint">Hold the pointer over the sheet to look through the loupe.</p>{" "}</article>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
