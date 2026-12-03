/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./airline-routes.css"], scripts: ["./airline-routes.client.ts"] });

export default async function AirlineRoutes(ctx: Ctx<any>) {
  ctx.use(files);
  const FLEET = [
    { reg: 'TF-LUN', name: 'Lundi', kind: 'Widebody', seats: 262, range: '11,100 km', note: 'Seattle, Denver and the long way round', long: 1, tail: '#f26a21' },
    { reg: 'TF-HRA', name: 'Hrafn', kind: 'Narrowbody', seats: 190, range: '7,400 km', note: 'Most of Europe, all of the east coast', long: 0.78, tail: '#f26a21' },
    { reg: 'TF-KRI', name: 'Kría', kind: 'Turboprop', seats: 72, range: '1,500 km', note: 'Nuuk, Vágar and Tromsø, low and slow', long: 0.56, tail: '#f26a21', prop: true },
  ];
  return <><AlignedStudy slug="airline-routes" theme="light">{" "}<main class="stage air">{" "}<header class="air-head">{" "}<p class="air-brand"><span class="air-puffin" aria-hidden="true"></span>Lundair</p>{" "}<p class="air-issue">Áfram, the Lundair magazine<br />Winter 2026/27, take it with you</p>{" "}<p class="air-folio">112</p>{" "}</header>{" "}<section class="air-map-wrap" aria-labelledby="air-map-title">{" "}<h1 id="air-map-title" class="air-title">Where we fly</h1>{" "}<p class="air-lede">Thirty cities, one island in the middle. Every flight leaves from or lands at Keflavík, so the shortest way between Denver and Helsinki is a stopover with a geyser in it.</p>{" "}<svg class="air-map" id="map" role="img" aria-label="Route map: arcs from Keflavík to North America and Europe"></svg>{" "}<p class="air-card" id="card" aria-live="polite"><b>Keflavík</b> Choose a city to see its flight.</p>{" "}</section>{" "}<section class="air-times" aria-label="Flight times from Keflavík">{" "}<ol class="air-list" id="list"></ol>{" "}</section>{" "}<aside class="air-side">{" "}<h2>The fleet</h2>{" "}<ul class="air-fleet">{" "}{FLEET.map(plane => (
          <li>{" "}<svg viewBox="0 0 24 3" class="air-plane" style={`--long:${plane.long};--tail:${plane.tail}`} aria-hidden="true">{" "}<g transform={`scale(${plane.long} 1)`}>{" "}<path class="air-body" d="M1.2 1.15 C1.6 0.75 2.6 0.7 3.6 0.7 L20.4 0.7 L23.2 0.05 L23.7 0.05 L22.9 1.05 C22.2 1.5 21.4 1.65 20.4 1.65 L2.6 1.65 C1.6 1.65 1.0 1.45 1.2 1.15 Z" />{" "}<path class="air-tail" d="M20.4 0.7 L23.2 0.05 L23.7 0.05 L22.9 1.05 C22.6 1.25 22.2 1.4 21.6 1.5 Z" />{" "}<path class="air-cheat" d="M3.6 1.3 L21 1.3" />{" "}<path class="air-windows" d="M3.4 0.98 L19.6 0.98" />{" "}<path class="air-wing" d="M9.5 1.4 L13.5 1.4 L11.2 2.4 L10.2 2.4 Z" />{" "}</g>{" "}{plane.prop
                ? <circle class="air-engine" cx={10.6 * plane.long} cy="0.62" r="0.28" />
                : <rect class="air-engine" x={9.4 * plane.long} y="1.65" width="2.4" height="0.5" rx="0.25" />}{" "}</svg>{" "}<p><b>{plane.name}</b> {plane.reg}<br /><span>{plane.kind}, {plane.seats} seats, {plane.range}. {plane.note}.</span></p>{" "}</li>
        ))}{" "}</ul>{" "}<h2>Kría, seat by seat</h2>{" "}<div class="air-seats-wrap">{" "}<svg class="air-seats" id="seats" role="img" aria-label="Seat map of the turboprop, seventy-two seats, two and two"></svg>{" "}</div>{" "}<p class="air-seat-note" id="seat-note">Rows 1 to 18. Choose a seat. A and D are windows; the propellers are outside row 6.</p>{" "}<p class="air-stop"><b>Stop over</b> Break any journey in Iceland for up to seven nights at no extra fare. The lagoon is twenty minutes from the terminal; the aurora is not on the timetable.</p>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
