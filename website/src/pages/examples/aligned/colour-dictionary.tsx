/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./colour-dictionary.css"], scripts: ["./colour-dictionary.client.ts"] });

export default async function ColourDictionary(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="colour-dictionary" theme="light">{" "}<main class="stage wada">{" "}<header class="title">{" "}<h1 lang="ja">配色事典</h1>{" "}<p class="en">A dictionary of colour combinations</p>{" "}<p class="after">348 combinations of 159 colours, after the plates of Sanzo Wada, 1933–34.</p>{" "}</header>{" "}<nav class="volumes" aria-label="Volumes">{" "}<button type="button" data-from="1" data-to="120"><span lang="ja">二色</span>Two colours<small>1–120</small></button>{" "}<button type="button" data-from="121" data-to="240"><span lang="ja">三色</span>Three colours<small>121–240</small></button>{" "}<button type="button" data-from="241" data-to="348"><span lang="ja">四色</span>Four colours<small>241–348</small></button>{" "}</nav>{" "}<section class="plates" id="plates" aria-label="Plates; arrow keys move between them" data-own-keys tabindex="0"></section>{" "}<footer class="pager">{" "}<button type="button" id="prev" aria-label="Previous page">Previous</button>{" "}<span id="page-label">Page 1</span>{" "}<button type="button" id="next" aria-label="Next page">Next</button>{" "}</footer>{" "}<article class="enlarged" id="enlarged" aria-live="polite"></article>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
