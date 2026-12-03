/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./lab-notebook.css"] });

export default async function LabNotebook(ctx: Ctx<any>) {
  ctx.use(files);
  const n = 6;
  const a = 4;
  const C = a / Math.sin(Math.PI / n);
  const b = Math.sqrt(C * C - a * a);
  const W = { x: 11, y: 14 };
  const D = { x: W.x + C, y: W.y };
  const w = 0.42;
  const R = 3.0;
  const f = (v: number) => v.toFixed(3);
  function wheelPath(): string {
    const polar = (deg: number, d: number, off = 0) => {
      const t = (deg * Math.PI) / 180;
      return [W.x + d * Math.cos(t) - off * Math.sin(t), W.y + d * Math.sin(t) + off * Math.cos(t)];
    };
    const slotHalf = (Math.asin(w / b) * 180) / Math.PI;
    const phi = (Math.acos((b * b + C * C - R * R) / (2 * b * C)) * 180) / Math.PI;
    const outer = Math.sqrt(b * b - w * w);
    const inner = C - a - w;
    const parts: string[] = [];
    for (let k = 0; k < n; k++) {
      const base = k * (360 / n);
      const [x1, y1] = polar(base, outer, -w);
      const [x2, y2] = polar(base, inner, -w);
      const [x3, y3] = polar(base, inner, w);
      const [x4, y4] = polar(base, outer, w);
      parts.push(`${k ? 'L' : 'M'} ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)} A ${w} ${w} 0 0 0 ${f(x3)} ${f(y3)} L ${f(x4)} ${f(y4)}`);
      const [r1x, r1y] = polar(base + 30 - phi, b);
      parts.push(`A ${f(b)} ${f(b)} 0 0 1 ${f(r1x)} ${f(r1y)}`);
      const [r2x, r2y] = polar(base + 30 + phi, b);
      parts.push(`A ${R} ${R} 0 0 0 ${f(r2x)} ${f(r2y)}`);
      const [nx, ny] = polar(base + 60 - slotHalf, b);
      parts.push(`A ${f(b)} ${f(b)} 0 0 1 ${f(nx)} ${f(ny)}`);
    }
    return parts.join(' ') + ' Z';
  }
  const pinAngle = 180 + 24;
  const pin = { x: D.x + a * Math.cos((pinAngle * Math.PI) / 180), y: D.y + a * Math.sin((pinAngle * Math.PI) / 180) };
  function lockPath(): string {
    const r = R - 0.15;
    const at = (deg: number, d: number) => [D.x + d * Math.cos((deg * Math.PI) / 180), D.y + d * Math.sin((deg * Math.PI) / 180)];
    const [sx, sy] = at(pinAngle - 62, r);
    const [ex, ey] = at(pinAngle + 62, r);
    return `M ${f(sx)} ${f(sy)} A ${f(r)} ${f(r)} 0 1 0 ${f(ex)} ${f(ey)} A ${f(r * 1.05)} ${f(r * 1.05)} 0 0 1 ${f(sx)} ${f(sy)}`;
  }
  const wheel = wheelPath();
  const wheelTurn = (Math.atan2(pin.y - W.y, pin.x - W.x) * 180) / Math.PI;
  const lock = lockPath();
  const T = { x: 3, y: 29, rise: 2.5 };
  return <><AlignedStudy slug="lab-notebook" theme="light">{" "}<main class="stage pad">{" "}<header class="pad-head">{" "}<p><span>Project</span><b>Feeder carousel</b></p>{" "}<p><span>Subject</span><b>Indexing drive, rev. C</b></p>{" "}<p class="pad-date"><span>Date</span><b>14 Nov 2026</b></p>{" "}<p class="pad-page"><span>Page</span><b>37</b></p>{" "}</header>{" "}<h1 class="title">Geneva drive, six stations: the table must stand still while they eat</h1>{" "}<svg class="drawing" viewBox="0 0 30 30" aria-label="Drawing of a six-slot Geneva drive with its dimensions and a timing diagram">{" "}<defs>{" "}<filter id="hand" x="-5%" y="-5%" width="110%" height="110%">{" "}<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="wobble" />{" "}<feDisplacementMap in="SourceGraphic" in2="wobble" scale="0.12" xChannelSelector="R" yChannelSelector="G" />{" "}</filter>{" "}<marker id="tip" viewBox="0 0 4 4" refX="3.6" refY="2" markerWidth="4" markerHeight="4" orient="auto-start-reverse">{" "}<path d="M0 0.4 L3.8 2 L0 3.6" fill="none" stroke="currentColor" stroke-width="0.5" />{" "}</marker>{" "}</defs>{" "}<g class="pencil" filter="url(#hand)">{" "}<path class="centre" d={`M ${W.x - 8} ${W.y} H ${D.x + 5} M ${W.x} ${W.y - 8} V ${W.y + 8} M ${D.x} ${D.y - 5} V ${D.y + 5}`} />{" "}<circle class="construction" cx={D.x} cy={D.y} r={a} />{" "}<circle class="construction" cx={W.x} cy={W.y} r={C - a} />{" "}</g>{" "}<g class="ink" filter="url(#hand)">{" "}<path d={wheel} transform={`rotate(${wheelTurn.toFixed(2)} ${W.x} ${W.y})`} />{" "}<circle cx={W.x} cy={W.y} r="0.6" />{" "}<path d={lock} />{" "}<circle cx={D.x} cy={D.y} r="0.6" />{" "}<line x1={D.x} y1={D.y} x2={pin.x} y2={pin.y} />{" "}<circle class="pin" cx={pin.x} cy={pin.y} r={w} />{" "}</g>{" "}<g class="dims" filter="url(#hand)">{" "}<path d={`M ${W.x} ${W.y + 7.4} V ${W.y + 8.9} M ${D.x} ${D.y + 4.6} V ${D.y + 8.9}`} />{" "}<line x1={W.x} y1={W.y + 8.5} x2={D.x} y2={D.y + 8.5} marker-start="url(#tip)" marker-end="url(#tip)" />{" "}<line x1={W.x} y1={W.y} x2={W.x - b * Math.cos(Math.PI / 4)} y2={W.y - b * Math.sin(Math.PI / 4)} marker-end="url(#tip)" />{" "}<line x1={D.x} y1={D.y} x2={D.x + a * Math.cos(-Math.PI / 3)} y2={D.y + a * Math.sin(-Math.PI / 3)} marker-end="url(#tip)" />{" "}</g>{" "}<g class="notes">{" "}<text x={(W.x + D.x) / 2} y={W.y + 8.1} text-anchor="middle">C = 80</text>{" "}<text x={W.x - 5.6} y={W.y - 2.6}>b = 69.3</text>{" "}<text x={D.x + 2.4} y={D.y - 3.6}>a = 40</text>{" "}<text x={pin.x - 3.5} y={pin.y + 2.3} class="small">pin ⌀ 8</text>{" "}<text x={W.x - 1} y={W.y + 4.2} class="small">wheel</text>{" "}<text x={D.x + 1} y={D.y + 2.2} class="small">crank</text>{" "}</g>{" "}<g class="ink thin" filter="url(#hand)">{" "}<rect x={W.x - 7} y="1" width="14" height="1" />{" "}<rect x={W.x - 0.5} y="2" width="1" height="3" />{" "}<rect x={W.x - 6.9} y="3.5" width="13.8" height="0.5" />{" "}<rect x={D.x - 3} y="3.5" width="6" height="0.5" />{" "}<rect x={D.x - 0.5} y="4" width="1" height="1" />{" "}<rect x={D.x - 2} y="5" width="4" height="2" />{" "}</g>{" "}<g class="notes">{" "}<text x={W.x + 8} y="1.8" class="small">seed tray, 6 cups</text>{" "}<text x={D.x + 2.6} y="6.4" class="small">motor, 4 rpm</text>{" "}</g>{" "}<g class="pencil" filter="url(#hand)">{" "}<path class="axis" d={`M ${T.x} ${T.y} H ${T.x + 25} M ${T.x} ${T.y} V ${T.y - 4}`} marker-end="url(#tip)" />{" "}</g>{" "}<g class="ink" filter="url(#hand)">{" "}<path d={`M ${T.x} ${T.y - 0.5} H ${T.x + 8} C ${T.x + 10} ${T.y - 0.5}, ${T.x + 14} ${T.y - 0.5 - T.rise}, ${T.x + 16} ${T.y - 0.5 - T.rise} H ${T.x + 24}`} />{" "}</g>{" "}<g class="notes">{" "}<text x={T.x + 1} y={T.y - 1.2} class="small">rest 120°</text>{" "}<text x={T.x + 9.2} y={T.y - 3.6} class="small">turn 120°</text>{" "}<text x={T.x + 17} y={T.y - 3.6} class="small">rest 120°</text>{" "}<text x={T.x + 24.4} y={T.y + 0.9} class="small">360°</text>{" "}</g>{" "}</svg>{" "}<section class="sums">{" "}<p>n = 6 stations</p>{" "}<p>C = a / sin(180°/n) = a / sin 30° = 2a</p>{" "}<p>a = 40 mm, so C = 80 mm</p>{" "}<p>b = √(C² − a²) = a√3 = <u>69.3 mm</u></p>{" "}<p>slot depth ≥ a + b − C = 29.3 → <u>30</u></p>{" "}<p class="struck">dwell = 180/360 = ½</p>{" "}<p>dwell = (180 + 360/n) / 360 = <u>⅔</u></p>{" "}<p>4 rpm: one station every 15 s, still for 10 s</p>{" "}<p class="pencil-note">Great tits take 3 to 4 s a seed (counted Sat., 41 visits). 10 s is plenty.</p>{" "}</section>{" "}<figure class="photo">{" "}<img src="/examples/images/birdie-great-tit.jpg" alt="A great tit on a branch" />{" "}<i class="tape one" aria-hidden="true"></i>{" "}<i class="tape two" aria-hidden="true"></i>{" "}<figcaption>The customer. 19 g, impatient.</figcaption>{" "}</figure>{" "}<table class="parts">{" "}<caption>Parts</caption>{" "}<thead><tr><th>No.</th><th>Part</th><th>Stock</th></tr></thead>{" "}<tbody>{" "}<tr><td>1</td><td>Wheel, 6 slots</td><td>6 mm acrylic</td></tr>{" "}<tr><td>1</td><td>Crank and lock disc</td><td>6 mm acrylic</td></tr>{" "}<tr><td>1</td><td>Pin, ⌀ 8 with sleeve</td><td>brass</td></tr>{" "}<tr><td>2</td><td>Bearings, 608</td><td>from the old skates</td></tr>{" "}<tr><td>1</td><td>Gear motor, 12 V</td><td>4 rpm</td></tr>{" "}<tr><td>6</td><td>Seed cups</td><td>jam-jar lids</td></tr>{" "}</tbody>{" "}</table>{" "}<section class="todo">{" "}<h2>Next</h2>{" "}<ul>{" "}<li class="done">Cut the wheel from 6 mm acrylic</li>{" "}<li>Check pin clearance at 30° off the centre line</li>{" "}<li>Ask Mette for the small gear motor</li>{" "}<li>Squirrel test (it will lose)</li>{" "}</ul>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
