/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./passport-visas.css"], scripts: ["./passport-visas.client.ts"] });

export default async function PassportVisas(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="passport-visas" theme="light">{" "}<main class="stage pv" id="pv">{" "}<h1 class="pv-sr">Passport, visa pages 14 and 15</h1>{" "}<svg class="pv-defs" aria-hidden="true">{" "}<filter id="pv-ink" x="-5%" y="-5%" width="110%" height="110%">{" "}<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="noise" />{" "}<feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.4 2.5" result="specks" />{" "}<feComposite in="SourceGraphic" in2="specks" operator="in" />{" "}</filter>{" "}</svg>{" "}<section class="pv-page pv-left" id="left" aria-label="Page 14"></section>{" "}<section class="pv-page pv-right" id="right" aria-label="Page 15"></section>{" "}<p class="pv-hint" id="hint">Press a page to be admitted somewhere.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
