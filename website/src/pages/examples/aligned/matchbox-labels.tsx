/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./matchbox-labels.css"], scripts: ["./matchbox-labels.client.ts"] });

export default async function MatchboxLabels(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="matchbox-labels" theme="light">{" "}<main class="stage mb" id="mb">{" "}<header class="mb-head">{" "}<h1>Birds, lightning and stars</h1>{" "}<p>Sheet 14 of the exchange album, Harwich Phillumenists’ Circle. A pencilled cross means I have a spare to swap.</p>{" "}</header>{" "}<aside class="mb-card" id="mb-card" aria-live="polite">{" "}<p class="mb-card-no" id="mb-no">Index</p>{" "}<p class="mb-card-brand" id="mb-brand">Point at a label</p>{" "}<p id="mb-where">or tab to one, to read its entry.</p>{" "}<p id="mb-state">Labels are fronts only, soaked off the box.</p>{" "}<p id="mb-swap"></p>{" "}</aside>{" "}<div class="mb-field" id="mb-field" role="list" aria-label="Matchbox labels"></div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
