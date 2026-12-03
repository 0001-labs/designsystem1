/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./sheet-music.css"], scripts: ["./sheet-music.client.ts"] });

export default async function SheetMusic(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="sheet-music" theme="dark">{" "}<main class="stage score">{" "}<p class="sc-house">Éditions du Petit Feu</p>{" "}<p class="sc-op">Op. 12, no. 3</p>{" "}<h1 class="sc-title"><span lang="fr">Berceuse pour une bouilloire</span></h1>{" "}<p class="sc-sub">Lullaby for a kettle, for voice and kettle on a low flame</p>{" "}<p class="sc-words">Words by Jeanne Vernier</p>{" "}<p class="sc-composer">Agathe Vernier-Lune</p>{" "}<p class="sc-tempo"><b lang="it">Andante, quasi bollendo</b> <span>(♩ = 60)</span></p>{" "}<svg class="sc-music" id="music" role="img" aria-label="Twenty bars in three-four time, F major: the voice sings the lullaby over a kettle that ticks, then rumbles, then whistles."></svg>{" "}<p class="sc-foot"><span>É.P.F. 1931</span> The kettle should be filled to the one-litre line; a fuller kettle sings a third lower.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
