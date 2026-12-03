/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./watch-catalogue.css"], scripts: ["./watch-catalogue.client.ts"] });

export default async function WatchCatalogue(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="watch-catalogue" theme="dark">{" "}<main class="stage atelier-vautrin">{" "}<svg class="watch" id="watch" role="img" aria-label="The Régulateur Saumon: a salmon enamel dial with a central minute hand, hours in a subdial at twelve and small seconds at six, in a rose gold case on a brown alligator strap"></svg>{" "}<p class="folio">Collection 2027, page 23</p>{" "}<header class="model">{" "}<p class="maker">Vautrin &amp; Fils, Le Sentier</p>{" "}<h1>Régulateur<br /><em>Saumon</em></h1>{" "}<p class="ref">Référence 5917R-001</p>{" "}</header>{" "}<p class="note">A regulator as the clockmakers of the Vallée de Joux built them for their own benches: minutes from the centre, the hours in a dial of their own at twelve, seconds at six. The salmon dial is grand feu enamel, fired eleven times.</p>{" "}<dl class="specs">{" "}<div><dt>Calibre</dt><dd>VF 21-1, hand-wound</dd></div>{" "}<div><dt>Frequency</dt><dd>21,600 vibrations an hour</dd></div>{" "}<div><dt>Power reserve</dt><dd>46 hours</dd></div>{" "}<div><dt>Jewels</dt><dd>19</dd></div>{" "}<div><dt>Case</dt><dd>38.5 mm, 5N rose gold</dd></div>{" "}<div><dt>Back</dt><dd>Sapphire crystal</dd></div>{" "}<div><dt>Strap</dt><dd>Alligator, hand-stitched</dd></div>{" "}<div><dt>Edition</dt><dd>Sixty pieces</dd></div>{" "}</dl>{" "}<p class="price"><em>Price on request.</em> Viewings by appointment at the manufacture.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
