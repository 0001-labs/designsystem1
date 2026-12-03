/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./transit-map.css"], scripts: ["./transit-map.client.ts"] });

export default async function TransitMap(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="transit-map" theme="light">{" "}<main class="stage merrow">{" "}<header class="title">{" "}<h1>Merrow Metro</h1>{" "}<p>Network map, from 14 December 2026</p>{" "}<p class="pan">Drag the map sideways to see all of it.</p>{" "}</header>{" "}<div class="map-wrap" tabindex="-1">{" "}<svg class="map" id="map" role="group" aria-label="Network map of the Merrow Metro"></svg>{" "}</div>{" "}<aside class="key" aria-label="Lines">{" "}<ul class="lines" id="legend"></ul>{" "}<dl class="symbols">{" "}<div><dt><svg viewBox="0 0 2 1" aria-hidden="true"><path d="M0 0.5 H2" stroke="#222" stroke-width="0.5"/><path d="M1 0.5 V0" stroke="#222" stroke-width="0.2"/></svg></dt><dd>Station</dd></div>{" "}<div><dt><svg viewBox="0 0 2 1" aria-hidden="true"><circle cx="1" cy="0.5" r="0.4" fill="#fff" stroke="#222" stroke-width="0.14"/></svg></dt><dd>Change here</dd></div>{" "}</dl>{" "}<p class="service">Trains every 4 minutes from 05:30 to midnight; all night on Fridays and Saturdays on the Harbour and Orchard lines.</p>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
