/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./concert-poster.css"], scripts: ["./concert-poster.client.ts"] });

export default async function ConcertPoster(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="concert-poster" theme="light">{" "}<main class="stage poster">{" "}<svg class="rings" id="rings" aria-hidden="true"></svg>{" "}<p class="figure" aria-hidden="true">9</p>{" "}<h1 class="title">Neunte<br />Sinfonie</h1>{" "}<p class="house">Tonhalle am See<br />Grosser Saal</p>{" "}<dl class="dates">{" "}<div><dt>Do</dt><dd>14.11.</dd></div>{" "}<div><dt>Fr</dt><dd>15.11.</dd></div>{" "}<div><dt>Sa</dt><dd>16.11.</dd></div>{" "}</dl>{" "}<p class="time">19.30</p>{" "}<ol class="programme">{" "}<li><b>Feierlich, misterioso</b><span>I. Satz, 24 Min.</span></li>{" "}<li><b>Scherzo. Bewegt, lebhaft</b><span>II. Satz, 11 Min.</span></li>{" "}<li><b>Adagio. Langsam, feierlich</b><span>III. Satz, 26 Min.</span></li>{" "}</ol>{" "}<p class="players">Kammerorchester Seefeld<br />Leitung Ida Varga</p>{" "}<p class="tickets">Karten an der Abendkasse und im Musikhaus, Seestrasse 12</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
