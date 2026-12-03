/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./fashion-issue.css"], scripts: ["./fashion-issue.client.ts"] });

export default async function FashionIssue(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="fashion-issue" theme="light">{" "}<main class="stage cover" lang="en">{" "}<figure class="portrait">{" "}<img src="/examples/images/atelier-sofie.jpg" alt="A woman with dark hair in a red turtleneck, laughing" />{" "}</figure>{" "}<h1 class="mast" id="mast" aria-label="Ligne"><span id="mastWord">LIGNE</span></h1>{" "}<p class="issue">Numéro 214<br />Décembre 2026</p>{" "}<div class="lines left">{" "}<p class="kick red"><i>Rouge,</i></p>{" "}<p class="sub">the only colour of the winter, from collar to heel</p>{" "}<p class="story">Sofie Vang<br />laughs last</p>{" "}<p class="small">Twenty years of being told to look serious. The cover story, by Agnès Moreau</p>{" "}</div>{" "}<div class="lines right">{" "}<p class="kick">48 coats</p>{" "}<p class="sub">worth the cold</p>{" "}<p class="small">Paris, Milan, Copenhague: what walked, and what stayed</p>{" "}<p class="mid"><i>The turtleneck</i> returns, and this time it means it</p>{" "}<p class="small">Beauty: a red lip that survives dinner</p>{" "}</div>{" "}<div class="code" aria-label="Barcode 9 771234 214006">{" "}<svg id="barcode" aria-hidden="true"></svg>{" "}<p><span>9</span><span>771234</span><span>214006</span></p>{" "}</div>{" "}<p class="price">€ 9,50<br />£ 7.99</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
