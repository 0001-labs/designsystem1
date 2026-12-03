/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type P = [number, number];

const files = assets(import.meta.url, { styles: ["./treasure-map.css"], scripts: ["./treasure-map.client.ts"] });

export default async function TreasureMap(ctx: Ctx<any>) {
  ctx.use(files);
  const COAST: P[] = [
    [11, 21], [9.5, 19.5], [8, 17], [8.6, 14], [7.4, 11], [8.5, 8], [11, 5.6], [14.5, 5], [17, 3.6], [20.5, 4.4],
    [24, 3.2], [28, 3.8], [31.5, 5.2], [33.4, 8], [32.4, 10.6], [33.6, 13], [32.6, 16.4], [30, 18.6], [26.5, 19.2],
    [23.5, 21.4], [19.5, 21], [16, 22], [13.6, 21.4], [12.6, 20.2],
  ];
  function smooth(points: P[]) {
    const n = points.length;
    const at = (i: number) => points[(i + n) % n];
    let d = `M ${at(0)[0]} ${at(0)[1]}`;
    for (let i = 0; i < n; i++) {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0]} ${p2[1]}`;
    }
    return d + ' Z';
  }
  const coast = smooth(COAST);
  const START: P = [12, 20];
  const LEGS = [
    { paces: 9, dir: 'north', to: 'to the drowned well', off: [0.9, 0.25] },
    { paces: 6, dir: 'east', to: 'between the two palms', off: [0, -0.5] },
    { paces: 4, dir: 'north', to: 'and mind the bees', off: [-0.8, 0.25] },
    { paces: 11, dir: 'east', to: 'along the ridge', off: [0, 1.2] },
    { paces: 5, dir: 'south', to: 'to the split rock', off: [0.9, 0.25] },
    { paces: 3, dir: 'west', to: 'and dig under the parrot’s chair', off: [0, -0.5] },
  ];
  const STEP: Record<string, P> = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
  const dots: { x: number; y: number; leg: number }[] = [];
  const marks: { x: number; y: number; n: number }[] = [];
  let [x, y] = START;
  LEGS.forEach((leg, i) => {
    const [dx, dy] = STEP[leg.dir];
    marks.push({ x: x + (dx * leg.paces) / 2 + leg.off[0], y: y + (dy * leg.paces) / 2 + leg.off[1], n: leg.paces });
    for (let s = 0; s < leg.paces; s++) { x += dx; y += dy; dots.push({ x, y, leg: i }); }
  });
  const total = dots.length;
  const end = dots[dots.length - 1];
  const rose = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const r = i % 4 === 0 ? 3 : i % 2 === 0 ? 2.1 : 1.4;
    const w = i % 4 === 0 ? 0.42 : 0.28;
    const tip = [Math.sin(a) * r, -Math.cos(a) * r];
    const l = [Math.sin(a - Math.PI / 2) * w, -Math.cos(a - Math.PI / 2) * w];
    const rr = [-l[0], -l[1]];
    const f = (p: number[]) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
    return { i, left: `0,0 ${f(l)} ${f(tip)}`, right: `0,0 ${f(rr)} ${f(tip)}` };
  });
  const rhumbs = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return `M 0 0 L ${(Math.sin(a) * 60).toFixed(1)} ${(-Math.cos(a) * 60).toFixed(1)}`;
  }).join(' ');
  const humps = [22, 25, 28, 31].map(cx => `M ${cx - 1.2} 25.5 A 1.2 1.2 0 0 1 ${cx + 1.2} 25.5`).join(' ');
  return <><AlignedStudy slug="treasure-map" theme="light" fonts="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&display=swap">{" "}<main class="stage tm">{" "}<div class="tm-sheet" aria-hidden="true"><div class="tm-paper" id="paper"></div></div>{" "}<svg class="tm-map" viewBox="0 0 40 28" role="img" aria-labelledby="tm-title">{" "}<defs>{" "}<pattern id="tm-waves" width="2" height="1" patternUnits="userSpaceOnUse">{" "}<path d="M 0.2 0.6 q 0.3 -0.3 0.6 0 t 0.6 0" />{" "}</pattern>{" "}<radialGradient id="tm-fadegrad" cx="0.5" cy="0.5" r="0.5">{" "}<stop offset="0.62" stop-color="#fff" /><stop offset="1" stop-color="#000" />{" "}</radialGradient>{" "}<clipPath id="tm-island"><path d={coast} /></clipPath>{" "}<mask id="tm-fade" maskUnits="userSpaceOnUse" x="-8" y="-6" width="56" height="40"><rect x="-8" y="-6" width="56" height="40" fill="url(#tm-fadegrad)" /></mask>{" "}</defs>{" "}<g mask="url(#tm-fade)">{" "}<rect class="tm-water" x="-8" y="-6" width="56" height="40" />{" "}<rect x="-8" y="-6" width="56" height="40" fill="url(#tm-waves)" class="tm-wave" />{" "}<path class="tm-squares" d={Array.from({ length: 55 }, (_, i) => `M ${i - 7} -6 V 34`).join(' ') + Array.from({ length: 39 }, (_, i) => ` M -8 ${i - 5} H 48`).join('')} />{" "}<path class="tm-rhumb" transform="translate(35 5)" d={rhumbs} />{" "}<path class="tm-rhumb" transform="translate(4 24)" d={rhumbs} />{" "}</g>{" "}<path class="tm-shore" d={coast} />{" "}<path class="tm-land" d={coast} />{" "}<path class="tm-squares tm-on-land" d={Array.from({ length: 39 }, (_, i) => `M ${i + 1} 0 V 28`).join(' ') + Array.from({ length: 27 }, (_, i) => ` M 0 ${i + 1} H 40`).join('')} clip-path="url(#tm-island)" />{" "}<g class="tm-hills">{" "}{[19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29].map((h, i) => <path d={`M ${h - 0.1} 6.1 L ${h + 0.5} ${i % 2 ? 5.3 : 5} L ${h + 1.1} 6.1`} />)}{" "}</g>{" "}<g class="tm-ink">{" "}{[[14.4, 12.6], [15.2, 9.5]].map(([px, py]) => (
          <g transform={`translate(${px} ${py})`}>{" "}<path d="M 0 1 q 0.2 -0.6 0 -1.2" />{" "}<path d="M 0 -0.2 q -0.6 -0.5 -1 0 M 0 -0.2 q 0.6 -0.5 1 0 M 0 -0.2 q -0.3 -0.6 -0.7 -0.6 M 0 -0.2 q 0.3 -0.6 0.7 -0.6" />{" "}</g>
        ))}{" "}<circle cx="12" cy="11" r="0.55" /><circle cx="12" cy="11" r="0.25" />{" "}<path d="M 19.4 8.9 a 0.5 0.6 0 1 1 1 0 z M 19.5 8.6 h 0.8 M 19.6 8.3 h 0.6" />{" "}<g class="tm-bees"><circle cx="21.1" cy="8.1" r="0.07" /><circle cx="21.5" cy="8.5" r="0.07" /><circle cx="20.9" cy="7.7" r="0.07" /><circle cx="21.7" cy="7.9" r="0.07" /></g>{" "}<path d="M 29.4 12.2 l 0.5 -0.7 l 0.7 0.2 l 0.2 0.6 z M 29.5 12.5 l 1.4 -0.1 l -0.3 0.7 l -0.9 0 z" />{" "}<path d="M 11.3 20.6 l 0.2 -0.7 h 0.4 l 0.1 0.4 l 0.5 0.1 v 0.2 z" />{" "}<path d="M 25.5 12.9 v -0.9 h 0.9 v 0.9 M 25.5 12.4 h 0.9 M 26.4 12 v -0.8" />{" "}</g>{" "}<g class="tm-path" id="path">{" "}{dots.map(({ x: dx, y: dy, leg }, i) => <circle cx={dx} cy={dy} r="0.13" data-leg={leg} style={`--i:${i}`} />)}{" "}<circle class="tm-start" cx={START[0]} cy={START[1]} r="0.28" />{" "}</g>{" "}<g class="tm-counts">{" "}{marks.map(({ x: mx, y: my, n }, i) => <text x={mx} y={my} data-leg={i}>{n}</text>)}{" "}</g>{" "}<g class="tm-x" id="x" transform={`translate(${end.x} ${end.y})`}>{" "}<path d="M -0.7 -0.7 L 0.7 0.7 M 0.7 -0.7 L -0.7 0.7" />{" "}</g>{" "}<g class="tm-names">{" "}<text x="13.2" y="21.9">Cutlass Cove</text>{" "}<text x="12.9" y="20.25" class="tm-small">the Boot Stone</text>{" "}<text x="9.6" y="10.4" class="tm-small">drowned well</text>{" "}<text x="17.4" y="13.2" class="tm-small">two palms</text>{" "}<text x="20.7" y="9.7" class="tm-small">Bee Hill</text>{" "}<text x="21" y="4.6" class="tm-small">the Ridge</text>{" "}<text x="30.6" y="13.6" class="tm-small">Split Rock</text>{" "}<text x="22.6" y="14.3" class="tm-small">the parrot’s chair</text>{" "}<text x="17" y="16.6" class="tm-island">Mallow Cay</text>{" "}<text x="2.4" y="15.6" class="tm-sea">The Unfriendly Sea</text>{" "}<text x="27" y="2.2" class="tm-sea tm-small">Shoals of Regret</text>{" "}</g>{" "}<g class="tm-serpent">{" "}<path class="tm-body" d={humps} />{" "}<path class="tm-body" d="M 32.2 25.5 q 0.6 -2.4 2.2 -2.6 q 1.4 -0.1 1.8 0.9 l -1.1 0.2 q -0.6 -0.2 -1 0.4 q -0.5 0.6 -0.5 1.1" />{" "}<path class="tm-tongue" d="M 36.2 23.8 l 0.8 0.1 m -0.8 -0.1 l 0.7 0.4" />{" "}<circle cx="34.9" cy="23.3" r="0.13" class="tm-eye" />{" "}<path class="tm-body" d="M 18.6 25.5 q 0.8 -0.9 1.6 0" />{" "}<path class="tm-ripple" d="M 17.6 25.9 h 19.4 M 19 26.3 h 16" />{" "}<text x="22" y="27.3" class="tm-small tm-sea">here be a large eel</text>{" "}</g>{" "}<g class="tm-rose" transform="translate(35 5)">{" "}<circle r="3.4" class="tm-ring" /><circle r="3.1" class="tm-ring" />{" "}{rose.map(({ i, left, right }) => <g class={i % 4 === 0 ? 'tm-card' : 'tm-minor'}><polygon points={left} class="tm-dark" /><polygon points={right} class="tm-light" /></g>)}{" "}<text y="-3.7" class="tm-n">N</text>{" "}</g>{" "}<g class="tm-scale" transform="translate(2 2)">{" "}{Array.from({ length: 10 }, (_, i) => <rect x={i} y="0" width="1" height="0.4" class={i % 2 ? 'tm-open' : 'tm-fill'} />)}{" "}<text x="0" y="1.3" class="tm-small">0</text>{" "}<text x="5" y="1.3" class="tm-small">5</text>{" "}<text x="10" y="1.3" class="tm-small">10 paces</text>{" "}</g>{" "}</svg>{" "}<section class="tm-notes" id="notes">{" "}<h1 id="tm-title">Mallow Cay</h1>{" "}<p class="tm-sub">A true chart, drawn by Capt. Hester Quill in the year 1714, who buried here what she would not share with her crew.</p>{" "}<p class="tm-hand tm-lead">Land at Cutlass Cove at low water. From the Boot Stone:</p>{" "}<ol class="tm-legs" data-own-keys>{" "}{LEGS.map((leg, i) => (
          <li><button type="button" class="tm-hand" data-leg={i}><b>{leg.paces}</b> paces {leg.dir}, {leg.to}.</button></li>
        ))}{" "}</ol>{" "}<p class="tm-hand tm-sum">{total} paces in all. If the parrot is sitting in the chair, wait.</p>{" "}<p class="tm-key">A pace is one square of this chart, as walked by a long-legged man. Burn after reading. Do not burn the map.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
