/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./synth-catalogue.css"], scripts: ["./synth-catalogue.client.ts"] });

export default async function SynthCatalogue(ctx: Ctx<any>) {
  ctx.use(files);
  const KEYS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C'];
  const KNOBS = [
    { id: 'wave', label: 'wave', x: 13 },
    { id: 'cutoff', label: 'cutoff', x: 17 },
    { id: 'decay', label: 'decay', x: 21 },
    { id: 'volume', label: 'volume', x: 25 },
  ];
  const P = (x: number, y: number, h: number) => `${x - y + 8},${(x + y) / 2 + h}`;
  const slab = (w: number, d: number, h: number, t: number) => {
    const top = [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)].join(' ');
    const front = [P(0, d, h), P(w, d, h), P(w, d, h + t), P(0, d, h + t)].join(' ');
    const side = [P(w, 0, h), P(w, d, h), P(w, d, h + t), P(w, 0, h + t)].join(' ');
    return { top, front, side };
  };
  const LAYERS = [
    { n: 6, h: 16, t: 1.5, cls: 'shell' },
    { n: 4, h: 12, t: 0.8, cls: 'tray' },
    { n: 3, h: 7, t: 0.4, cls: 'board' },
    { n: 1, h: 2, t: 0.5, cls: 'panel' },
  ].map(layer => ({ ...layer, ...slab(12, 4, layer.h, layer.t) }));
  const at = (x: number, y: number, h: number) => ({ sx: x - y + 8, sy: (x + y) / 2 + h });
  const quad = (x: number, y: number, w: number, d: number, h: number) => [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)].join(' ');
  const CAPS = [2, 4, 6, 8].map(x => at(x, 1, -1));
  const CHIPS = [[2, 1, 2, 2], [5, 1, 3, 2], [9, 1, 2, 1]].map(([x, y, w, d]) => quad(x, y, w, d, 7));
  const CELLS = [quad(1, 0.5, 7, 1, 12), quad(1, 2, 7, 1, 12)];
  const SPEAKER = at(10, 2.5, 12);
  return <><AlignedStudy slug="synth-catalogue" theme="light">{" "}<main class="stage synth">{" "}<header class="maker">{" "}<p class="brand">Ferrite Works</p>{" "}<p class="issue">Catalogue no. 6, autumn 2026</p>{" "}</header>{" "}<svg class="plan" id="plan" viewBox="0 0 30 16" role="group" aria-label="The Sparrow seen from above: a screen, four orange knobs and thirteen touch keys. Press a key to hear it.">{" "}<rect class="body" x="1" y="1" width="28" height="14" rx="0.6" />{" "}<rect class="screen" x="3" y="3" width="6" height="3" rx="0.2" />{" "}<text class="lcd" id="lcd" x="3.5" y="4.4">SAW</text>{" "}<text class="lcd small" id="lcd2" x="3.5" y="5.5">ready</text>{" "}{[3, 4, 5, 6, 7, 8, 9].map(x => [7, 8].map(y => <circle class="hole" cx={x} cy={y} r="0.18" />))}{" "}<circle class="led" id="led" cx="27" cy="2.5" r="0.25" />{" "}{KNOBS.map(knob => (
        <g class="knob" data-knob={knob.id} tabindex="0" role="slider" aria-label={knob.label} aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" data-own-keys transform={`translate(${knob.x} 4.5)`}>{" "}<circle class="knob-ring" r="1.6" />{" "}<g class="knob-cap"><circle r="1.3" /><line x1="0" y1="-0.3" x2="0" y2="-1.15" /></g>{" "}<text class="knob-label" y="2.6" text-anchor="middle">{knob.label}</text>{" "}</g>
      ))}{" "}{KEYS.map((key, i) => (
        <g class:list={['key', { sharp: key.includes('♯') }]} data-note={i} role="button" tabindex="0" aria-label={`Key ${key}`}>{" "}<rect x={2 + i * 2 + 0.1} y="9.5" width="1.8" height="4.5" rx="0.15" />{" "}<text x={3 + i * 2} y="13.5" text-anchor="middle">{key}</text>{" "}</g>
      ))}{" "}<text class="badge" x="27" y="8.2" text-anchor="end">Sparrow</text>{" "}</svg>{" "}<section class="name">{" "}<h1>Sparrow</h1>{" "}<p>Four voices, one octave of touch keys, a speaker and two AA cells, in a case the size of a paperback. It fits the pocket of a work jacket and plays for fourteen hours.</p>{" "}<p class="price">€ 249</p>{" "}</section>{" "}<svg class="exploded" viewBox="0 0 28 26" aria-label="Exploded view of the Sparrow, six parts numbered">{" "}{LAYERS.map(layer => (
        <g class={`slab ${layer.cls}`}>{" "}<polygon class="side" points={layer.side} />{" "}<polygon class="front" points={layer.front} />{" "}<polygon class="top" points={layer.top} />{" "}{layer.cls === 'board' && CHIPS.map(chip => <polygon class="chip" points={chip} />)}{" "}{layer.cls === 'tray' && CELLS.map(cell => <polygon class="cell" points={cell} />)}{" "}{layer.cls === 'tray' && <ellipse class="speaker" cx={SPEAKER.sx} cy={SPEAKER.sy} rx="1.4" ry="0.7" />}{" "}</g>
      ))}{" "}<g class="axes">{" "}{[[0, 0], [12, 0], [12, 4], [0, 4]].map(([x, y]) => <line x1={x - y + 8} y1={(x + y) / 2 + 2.5} x2={x - y + 8} y2={(x + y) / 2 + 16} />)}{" "}</g>{" "}{CAPS.map(cap => (
        <g class="cap">{" "}<rect x={cap.sx - 0.7} y={cap.sy} width="1.4" height="1" />{" "}<ellipse cx={cap.sx} cy={cap.sy + 1} rx="0.7" ry="0.35" />{" "}<ellipse class="cap-top" cx={cap.sx} cy={cap.sy} rx="0.7" ry="0.35" />{" "}</g>
      ))}{" "}<g class="leaders">{" "}<path d={`M ${CAPS[3].sx + 0.8} ${CAPS[3].sy} L 18 1 H 24`} /><circle cx="25" cy="1" r="0.7" /><text x="25" y="1.3">2</text>{" "}<path d="M 20 8 H 24" /><circle cx="25" cy="8" r="0.7" /><text x="25" y="8.3">1</text>{" "}<path d="M 20 13 H 24" /><circle cx="25" cy="13" r="0.7" /><text x="25" y="13.3">3</text>{" "}<path d={`M ${SPEAKER.sx + 1.4} ${SPEAKER.sy} L 19.5 15.5 H 24`} /><circle cx="25" cy="15.5" r="0.7" /><text x="25" y="15.8">5</text>{" "}<path d="M 20 18.5 H 24" /><circle cx="25" cy="18.5" r="0.7" /><text x="25" y="18.8">4</text>{" "}<path d="M 20 23 H 24" /><circle cx="25" cy="23" r="0.7" /><text x="25" y="23.3">6</text>{" "}</g>{" "}</svg>{" "}<svg class="side-view" viewBox="0 0 30 4" aria-label="Side view: 22 millimetres thick, the knobs standing 6 millimetres proud">{" "}<rect class="body" x="1" y="1.6" width="28" height="2.2" rx="0.5" />{" "}{[13, 17, 21, 25].map(x => <rect class="cap" x={x - 1.3} y="1" width="2.6" height="0.6" rx="0.1" />)}{" "}<rect class="foot" x="3" y="3.8" width="2" height="0.2" /><rect class="foot" x="25" y="3.8" width="2" height="0.2" />{" "}<path class="dim" d="M 1 0.4 H 10 M 20 0.4 H 29 M 1 0 V 0.8 M 29 0 V 0.8" />{" "}<text x="15" y="0.7" text-anchor="middle">280</text>{" "}</svg>{" "}<ol class="parts">{" "}<li><b>1</b>Top panel, 2 mm aluminium, bead-blasted</li>{" "}<li><b>2</b>Knob caps, turned aluminium, orange anodised</li>{" "}<li><b>3</b>Main board: four voices on one chip</li>{" "}<li><b>4</b>Battery tray for two AA cells</li>{" "}<li><b>5</b>Speaker, 28 mm, one watt</li>{" "}<li><b>6</b>Lower shell, recycled ABS, warm grey</li>{" "}</ol>{" "}<dl class="specs">{" "}<div><dt>Voices</dt><dd>4, two oscillators each</dd></div>{" "}<div><dt>Filter</dt><dd>12 dB low-pass, resonant</dd></div>{" "}<div><dt>Keys</dt><dd>13 touch pads, one octave, shifts ±3</dd></div>{" "}<div><dt>Power</dt><dd>2 × AA, about 14 hours; USB-C</dd></div>{" "}<div><dt>Size</dt><dd>280 × 140 × 22 mm, 310 g</dd></div>{" "}</dl>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
