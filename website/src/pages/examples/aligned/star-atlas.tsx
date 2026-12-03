/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./star-atlas.css"], scripts: ["./star-atlas.client.ts"] });

export default async function StarAtlas(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="star-atlas" theme="dark">{" "}<main class="stage atlas" id="atlas">{" "}<svg class="atlas-plate" id="atlas-plate" role="img" aria-label="Star chart of Orion, Taurus, Gemini, Auriga, Canis Major and their neighbours"></svg>{" "}<aside class="atlas-panel">{" "}<p class="atlas-plate-no">Tabula IV</p>{" "}<h1>Orion, Taurus, Gemini et vicinae</h1>{" "}<p class="atlas-note">Equidistant cylindrical projection for the epoch 2000.0. One square of the plate is two and a half degrees; an hour of right ascension, six.</p>{" "}<figure class="atlas-legend">{" "}<figcaption>Magnitudines</figcaption>{" "}<svg id="atlas-legend" aria-hidden="true"></svg>{" "}</figure>{" "}<div class="atlas-readout" id="atlas-readout" aria-live="polite">{" "}<p class="atlas-starname" id="atlas-star">Sirius</p>{" "}<p id="atlas-desig">α Canis Majoris, magnitude −1.5</p>{" "}<p id="atlas-pos">RA 6h 45m, Dec −16° 43′</p>{" "}</div>{" "}<p class="atlas-foot">Stars brighter than the fifth magnitude after the catalogue; the fainter ones as the engraver saw them. Drawn for the Northfield Astronomical Society.</p>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
