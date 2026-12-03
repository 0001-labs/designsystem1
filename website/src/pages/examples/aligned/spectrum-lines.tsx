/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./spectrum-lines.css"], scripts: ["./spectrum-lines.client.ts"] });

export default async function SpectrumLines(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="spectrum-lines" theme="light">{" "}<main class="stage sl" id="sl">{" "}<h1 class="sl-sr">Bright-line spectra of the elements</h1>{" "}<svg class="sl-plate" id="sl-plate" tabindex="0" data-own-keys role="img" aria-labelledby="sl-plate-title"><title id="sl-plate-title">Plate of emission spectra</title></svg>{" "}<p class="sl-sr" id="sl-read" aria-live="polite"></p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
