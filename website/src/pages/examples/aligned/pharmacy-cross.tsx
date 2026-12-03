/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./pharmacy-cross.css"], scripts: ["./pharmacy-cross.client.ts"] });

export default async function PharmacyCross(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="pharmacy-cross" theme="dark">{" "}<main class="stage pharmacy">{" "}<h1 class="ph-sr">Pharmacie de l'Écluse</h1>{" "}<div class="ph-glow" id="glow" aria-hidden="true"></div>{" "}<div class="ph-cross" id="cross">{" "}<canvas id="leds" aria-hidden="true"></canvas>{" "}<span class="ph-bolt" style="top: 0; left: 50%"></span>{" "}<span class="ph-bolt" style="bottom: 0; left: 50%"></span>{" "}<span class="ph-bolt" style="left: 0; top: 50%"></span>{" "}<span class="ph-bolt" style="right: 0; top: 50%"></span>{" "}</div>{" "}<p class="ph-sr" id="said" aria-live="polite"></p>{" "}<section class="ph-plaque" aria-label="Horaires">{" "}<p class="ph-name">Pharmacie de l'Écluse</p>{" "}<p class="ph-who">Hélène Garnier, docteur en pharmacie</p>{" "}<dl class="ph-hours">{" "}<div><dt>Lundi</dt><dd>14 h – 19 h 30</dd></div>{" "}<div><dt>Mardi au vendredi</dt><dd>8 h 30 – 19 h 30</dd></div>{" "}<div><dt>Samedi</dt><dd>9 h – 19 h</dd></div>{" "}<div><dt>Dimanche et fêtes</dt><dd>fermé</dd></div>{" "}</dl>{" "}<p class="ph-trade">Préparations magistrales, orthopédie, location de tire-lait</p>{" "}<button type="button" class="ph-again" id="again">Repasser le message</button>{" "}</section>{" "}<aside class="ph-notice">{" "}<p><b>De garde dimanche 15 novembre</b></p>{" "}<p>Pharmacie Moreau<br />14, quai de Jemmapes</p>{" "}<p class="ph-hand">La nuit, sonnez à la grille ou composez le 3237.</p>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
