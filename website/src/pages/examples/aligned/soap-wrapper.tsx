/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./soap-wrapper.css"], scripts: ["./soap-wrapper.client.ts"] });

export default async function SoapWrapper(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="soap-wrapper" theme="light">{" "}<main class="stage sw" id="sw">{" "}<svg class="sw-net" id="sw-net" aria-hidden="true"></svg>{" "}<section class="sw-face" aria-labelledby="sw-name">{" "}<p class="sw-maker">Savonnerie Marius Aubanel, à Manosque</p>{" "}<p class="sw-script sw-script-top">Savon à la</p>{" "}<h1 class="sw-name" id="sw-name">Lavande</h1>{" "}<p class="sw-script sw-script-bottom">fine de Haute-Provence</p>{" "}<p class="sw-small">Pur végétal, à l’huile d’olive et à l’essence de lavande fine</p>{" "}<p class="sw-weight"><span>125 g</span></p>{" "}<div class="sw-medal sw-medal-1" data-city="Paris" data-year="1889" data-ring="Exposition universelle · Médaille d’or"></div>{" "}<div class="sw-medal sw-medal-2" data-city="Lyon" data-year="1894" data-ring="Exposition internationale · Grand prix"></div>{" "}<div class="sw-medal sw-medal-3" data-city="Bruxelles" data-year="1897" data-ring="Exposition internationale · Diplôme d’honneur"></div>{" "}<div class="sw-medal sw-medal-4" data-city="Marseille" data-year="1906" data-ring="Exposition coloniale · Hors concours"></div>{" "}</section>{" "}<p class="sw-side sw-side-top">Fabriqué à Manosque depuis 1872, à la chaudière, en cinq jours</p>{" "}<p class="sw-side sw-side-bottom">Conserver au sec, sur une soucoupe: il durera tout l’été. Le pain se dépouille de son papier par ce côté.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
