/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx, Fragment } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
type Room = { id: string; name: string; x: number; y: number; w: number; h: number; lx?: number };
type Door = { x: number; y: number; along: 'h' | 'v'; sx: 1 | -1; sy: 1 | -1; size?: number };
type Win = { x: number; y: number; len: number; along: 'h' | 'v' };

const files = assets(import.meta.url, { styles: ["./blueprint.css"], scripts: ["./blueprint.client.ts"] });

export default async function Blueprint(ctx: Ctx<any>) {
  ctx.use(files);
  const M = 0.5;
  const ROOMS: Room[] = [
    { id: 'living', name: 'Living room', x: 0, y: 0, w: 16, h: 14 },
    { id: 'kitchen', name: 'Kitchen', x: 16, y: 0, w: 10, h: 10 },
    { id: 'utility', name: 'Utility', x: 16, y: 10, w: 10, h: 4 },
    { id: 'bed1', name: 'Bedroom 1', x: 26, y: 0, w: 10, h: 12 },
    { id: 'bath', name: 'Bath', x: 26, y: 12, w: 10, h: 5 },
    { id: 'hall', name: 'Hall', x: 0, y: 14, w: 26, h: 3 },
    { id: 'study', name: 'Study', x: 0, y: 17, w: 10, h: 7 },
    { id: 'bed2', name: 'Bedroom 2', x: 10, y: 17, w: 12, h: 7, lx: 19 },
    { id: 'bed3', name: 'Bedroom 3', x: 22, y: 17, w: 14, h: 7, lx: 25.5 },
  ];
  const area = (r: Room) => r.w * M * r.h * M;
  const fmt = (n: number) => n.toFixed(1);
  const W = 36;
  const H = 24;
  const DOORS: Door[] = [
    { x: 0, y: 14, along: 'v', sx: 1, sy: 1, size: 3 },
    { x: 12, y: 14, along: 'h', sx: 1, sy: -1 },
    { x: 19, y: 14, along: 'h', sx: 1, sy: -1 },
    { x: 26, y: 15, along: 'v', sx: 1, sy: 1 },
    { x: 4, y: 17, along: 'h', sx: 1, sy: 1 },
    { x: 13, y: 17, along: 'h', sx: 1, sy: 1 },
    { x: 23, y: 17, along: 'h', sx: 1, sy: 1 },
  ];
  function door(d: Door) {
    const s = d.size ?? 2;
    if (d.along === 'h') {
      const x2 = d.x + d.sx * s;
      return '<rect x="' + Math.min(d.x, x2) + '" y="' + (d.y - 0.2) + '" width="' + s + '" height="0.4" class="cut" />'
        + '<line x1="' + d.x + '" y1="' + d.y + '" x2="' + d.x + '" y2="' + (d.y + d.sy * s) + '" class="leaf" />'
        + '<path d="M ' + d.x + ' ' + (d.y + d.sy * s) + ' A ' + s + ' ' + s + ' 0 0 ' + (d.sx * d.sy > 0 ? 0 : 1) + ' ' + x2 + ' ' + d.y + '" class="swing" />';
    }
    const y2 = d.y + d.sy * s;
    return '<rect x="' + (d.x - 0.35) + '" y="' + Math.min(d.y, y2) + '" width="0.7" height="' + s + '" class="cut" />'
      + '<line x1="' + d.x + '" y1="' + d.y + '" x2="' + (d.x + d.sx * s) + '" y2="' + d.y + '" class="leaf" />'
      + '<path d="M ' + (d.x + d.sx * s) + ' ' + d.y + ' A ' + s + ' ' + s + ' 0 0 ' + (d.sx * d.sy > 0 ? 1 : 0) + ' ' + d.x + ' ' + y2 + '" class="swing" />';
  }
  const WINDOWS: Win[] = [
    { x: 3, y: 0, len: 4, along: 'h' }, { x: 9, y: 0, len: 4, along: 'h' }, { x: 19, y: 0, len: 4, along: 'h' }, { x: 29, y: 0, len: 4, along: 'h' },
    { x: 36, y: 3, len: 4, along: 'v' }, { x: 36, y: 13, len: 2, along: 'v' }, { x: 36, y: 19, len: 3, along: 'v' },
    { x: 3, y: 24, len: 3, along: 'h' }, { x: 14, y: 24, len: 4, along: 'h' }, { x: 27, y: 24, len: 4, along: 'h' },
    { x: 0, y: 4, len: 6, along: 'v' }, { x: 0, y: 19, len: 3, along: 'v' },
  ];
  function win(w: Win) {
    const t = 0.6;
    if (w.along === 'h') {
      const y = w.y === 0 ? -t : w.y;
      return '<rect x="' + w.x + '" y="' + y + '" width="' + w.len + '" height="' + t + '" class="cut" />'
        + [0.15, 0.3, 0.45].map(k => '<line x1="' + w.x + '" x2="' + (w.x + w.len) + '" y1="' + (y + k) + '" y2="' + (y + k) + '" class="glass" />').join('');
    }
    const x = w.x === 0 ? -t : w.x;
    return '<rect x="' + x + '" y="' + w.y + '" width="' + t + '" height="' + w.len + '" class="cut" />'
      + [0.15, 0.3, 0.45].map(k => '<line y1="' + w.y + '" y2="' + (w.y + w.len) + '" x1="' + (x + k) + '" x2="' + (x + k) + '" class="glass" />').join('');
  }
  function dims(marks: number[], at: number, along: 'h' | 'v') {
    let out = '';
    const line = (a: number, b: number) => along === 'h'
      ? '<line x1="' + a + '" x2="' + b + '" y1="' + at + '" y2="' + at + '" class="dim" />'
      : '<line y1="' + a + '" y2="' + b + '" x1="' + at + '" x2="' + at + '" class="dim" />';
    out += line(marks[0], marks[marks.length - 1]);
    marks.forEach(m => {
      out += along === 'h'
        ? '<line x1="' + (m - 0.3) + '" x2="' + (m + 0.3) + '" y1="' + (at + 0.3) + '" y2="' + (at - 0.3) + '" class="tick" /><line x1="' + m + '" x2="' + m + '" y1="' + (at - 0.6) + '" y2="' + (at + 0.6) + '" class="dim" />'
        : '<line y1="' + (m + 0.3) + '" y2="' + (m - 0.3) + '" x1="' + (at - 0.3) + '" x2="' + (at + 0.3) + '" class="tick" /><line y1="' + m + '" y2="' + m + '" x1="' + (at - 0.6) + '" x2="' + (at + 0.6) + '" class="dim" />';
    });
    for (let i = 0; i < marks.length - 1; i++) {
      const mid = (marks[i] + marks[i + 1]) / 2;
      const text = ((marks[i + 1] - marks[i]) * M).toFixed(2);
      out += along === 'h'
        ? '<text x="' + mid + '" y="' + (at - 0.35) + '" class="dimtext">' + text + '</text>'
        : '<text x="' + (at - 0.35) + '" y="' + mid + '" class="dimtext" transform="rotate(-90 ' + (at - 0.35) + ' ' + mid + ')">' + text + '</text>';
    }
    return out;
  }
  const FURNITURE = [
    '<rect x="2" y="2" width="8" height="3" rx="0.6" class="furn" /><rect x="2" y="2" width="1.2" height="3" class="furn" /><rect x="8.8" y="2" width="1.2" height="3" class="furn" />',
    '<rect x="4" y="10" width="7" height="2.4" class="furn" />' + [5, 7.5, 10].map(x => '<circle cx="' + x + '" cy="9.3" r="0.55" class="furn" /><circle cx="' + x + '" cy="13.1" r="0.55" class="furn" />').join(''),
    '<rect x="16.6" y="0.6" width="8.8" height="1.4" class="furn" /><rect x="24" y="0.6" width="1.4" height="7" class="furn" /><circle cx="18.5" cy="1.3" r="0.4" class="furn" /><circle cx="20" cy="1.3" r="0.4" class="furn" /><rect x="18.5" y="7" width="3" height="1.6" rx="0.3" class="furn" />',
    '<rect x="28" y="2" width="6" height="8" rx="0.3" class="furn" /><rect x="28.4" y="2.4" width="2.4" height="1.4" rx="0.3" class="furn" /><rect x="31.2" y="2.4" width="2.4" height="1.4" rx="0.3" class="furn" />',
    '<rect x="31" y="12.6" width="4.4" height="2" rx="0.8" class="furn" /><ellipse cx="28.2" cy="16" rx="0.6" ry="0.5" class="furn" /><rect x="29.6" y="15.6" width="1.4" height="0.8" class="furn" />',
    '<rect x="11" y="18.6" width="5" height="4.4" rx="0.3" class="furn" /><rect x="11.4" y="19" width="1.4" height="1.6" rx="0.3" class="furn" /><rect x="11.4" y="21" width="1.4" height="1.6" rx="0.3" class="furn" />',
    '<rect x="29" y="18.6" width="6" height="4.4" rx="0.3" class="furn" /><rect x="33.2" y="19" width="1.4" height="1.6" rx="0.3" class="furn" /><rect x="33.2" y="21" width="1.4" height="1.6" rx="0.3" class="furn" />',
    '<rect x="0.6" y="18" width="2" height="5" class="furn" /><circle cx="3.1" cy="20.5" r="0.6" class="furn" />',
  ].join('');
  const total = ROOMS.reduce((s, r) => s + area(r), 0);
  const PLAN = [
    '<rect x="-4" y="-9" width="44" height="37" class="sheet-hit" />',
    '<rect x="0" y="-6" width="16" height="5.4" class="terrace" />',
    '<text x="8" y="-3" class="label small">Terrace, larch boards</text>',
    ROOMS.map(r => '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" class="room" data-room="' + r.id + '" />').join(''),
    '<rect x="-0.3" y="-0.3" width="' + (W + 0.6) + '" height="' + (H + 0.6) + '" class="outer" />',
    FURNITURE,
    WINDOWS.map(win).join(''),
    DOORS.map(door).join(''),
    ROOMS.map(r => '<text x="' + (r.lx ?? r.x + r.w / 2) + '" y="' + (r.y + r.h / 2 + (r.h > 4 ? 0 : 0.25)) + '" class="label" data-room="' + r.id + '">' + r.name + '</text>'
      + (r.h > 4 ? '<text x="' + (r.lx ?? r.x + r.w / 2) + '" y="' + (r.y + r.h / 2 + 1) + '" class="label small area" data-room="' + r.id + '">' + fmt(area(r)) + ' m²</text>' : '')).join(''),
    dims([0, 16, 26, 36], -7.5, 'h'),
    dims([0, 36], 26.5, 'h'),
    dims([0, 14, 17, 24], -2.5, 'v'),
    dims([0, 12, 17, 24], 38.5, 'v'),
    '<path d="M -1.6 15.5 h 1.2 M -1.2 15 l 0.4 0.5 l -0.4 0.5" class="dim" />',
  ].join('');
  return <><AlignedStudy slug="blueprint" theme="dark" fonts="https://fonts.googleapis.com/css2?family=Architects+Daughter&display=swap">{" "}<main class="stage blueprint">{" "}<svg class="plan" id="plan" viewBox="-4 -9 44 37" role="img" aria-label="Ground floor plan: nine rooms, 216 square metres">{" "}<Fragment set:html={PLAN} />{" "}</svg>{" "}<section class="schedule" aria-labelledby="schedule-title">{" "}<h2 id="schedule-title">Room schedule</h2>{" "}<table>{" "}<tbody>{" "}{ROOMS.map(r => (
            <tr data-room={r.id} tabindex="0">{" "}<td>{r.name}</td>{" "}<td class="size">{r.w * M} × {r.h * M}</td>{" "}<td class="m2">{fmt(area(r))}</td>{" "}</tr>
          ))}{" "}</tbody>{" "}<tfoot><tr><td>Gross internal</td><td></td><td class="m2">{fmt(total)}</td></tr></tfoot>{" "}</table>{" "}<p class="readout" id="readout" aria-live="polite">Point at a room for its area.</p>{" "}</section>{" "}<svg class="north" viewBox="-3 -3 6 6" aria-label="North point">{" "}<circle r="2.4" class="ring" />{" "}<path d="M 0 -2.8 L 0.9 1.2 L 0 0.5 L -0.9 1.2 Z" class="arrow" />{" "}<text y="-1.2" x="0" class="n">N</text>{" "}</svg>{" "}<section class="titleblock" aria-label="Title block">{" "}<div class="project"><span>Project</span><b>House on Pine Row, Lindby</b></div>{" "}<div class="drawing"><span>Drawing</span><b>Ground floor plan</b></div>{" "}<div><span>Scale</span><b>1:100 at A3</b></div>{" "}<div><span>Drawing no.</span><b>A-101 C</b></div>{" "}<div><span>Date</span><b>14.11.2026</b></div>{" "}<div><span>Drawn, checked</span><b>OB, LK</b></div>{" "}<div class="scalebar" aria-label="Scale bar, five metres in half-metre squares">{" "}{Array.from({ length: 10 }, (_, i) => <i class:list={{ on: i % 2 === 0 }}></i>)}{" "}<span class="s0">0</span><span class="s5">5 m</span>{" "}</div>{" "}<div class="office"><b>Ottilie Brandt Architects</b><span>Quayside 9, Lindby</span></div>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
