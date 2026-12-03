/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./hospital-lines.css"], scripts: ["./hospital-lines.client.ts"] });

export default async function HospitalLines(ctx: Ctx<any>) {
  ctx.use(files);
  const WARDS = [
    { id: 'courage', name: 'Courage', rooms: 'C1–C12', line: 'Ask what you came to ask.', colour: '#d43a2f', ink: '#fff' },
    { id: 'relief', name: 'Relief', rooms: 'E1–E9', line: 'Breathe out. It came back clear.', colour: '#2f9a5a', ink: '#fff' },
    { id: 'patience', name: 'Patience', rooms: 'P1, eventually', line: 'This line is longer on purpose.', colour: '#f1c232', ink: '#3a2e00' },
    { id: 'rest', name: 'Rest', rooms: 'R1–R40, beds', line: 'Lie down. Nobody counts.', colour: '#2c66c3', ink: '#fff' },
    { id: 'laughter', name: 'Laughter', rooms: 'L1–L6', line: 'Visitors welcome. Loud ones too.', colour: '#ef7b22', ink: '#fff' },
    { id: 'grief', name: 'Grief', rooms: 'G1–G4', line: 'Open all night. No appointment.', colour: '#7656a3', ink: '#fff' },
    { id: 'out', name: 'Way out', rooms: 'Level 0', line: 'Taxis, the car park and the rest of your day.', colour: '#30353a', ink: '#fff' },
  ];
  return <><AlignedStudy slug="hospital-lines" theme="light">{" "}<main class="stage hl" id="hl">{" "}<section class="hl-floor" id="floor" aria-label="Floor plan of Ward F">{" "}<div class="hl-wall" aria-hidden="true"></div>{" "}<svg class="hl-lines" id="lines" aria-hidden="true">{" "}<defs>{" "}<pattern id="hl-fleck" width="3" height="3" patternUnits="userSpaceOnUse">{" "}<circle cx="0.4" cy="0.7" r="0.05" fill="#b9bdb4" />{" "}<circle cx="1.9" cy="0.3" r="0.04" fill="#c9ccc4" />{" "}<circle cx="2.4" cy="2.2" r="0.06" fill="#aeb3a9" />{" "}<circle cx="1.1" cy="1.9" r="0.035" fill="#9ea398" />{" "}<circle cx="0.2" cy="2.8" r="0.04" fill="#c4c8bf" />{" "}</pattern>{" "}</defs>{" "}<rect class="hl-fleck" id="fleck" fill="url(#hl-fleck)" />{" "}<g id="paths"></g>{" "}</svg>{" "}<div class="hl-here" id="here"><b>You are here</b><span>Main corridor</span></div>{" "}<figure class="hl-wait" id="wait">{" "}<svg viewBox="0 0 6 6" aria-hidden="true">{" "}<g fill="#f1c232">{" "}<path d="M1.55 1.1 c0.55 0 0.85 0.6 0.8 1.5 c-0.05 0.9 -0.25 1.5 -0.75 1.5 c-0.5 0 -0.7 -0.6 -0.7 -1.4 c0 -0.9 0.15 -1.6 0.65 -1.6 z M1.65 4.35 c0.4 0 0.55 0.3 0.5 0.7 c-0.05 0.35 -0.25 0.55 -0.55 0.55 c-0.3 0 -0.45 -0.25 -0.45 -0.6 c0 -0.4 0.15 -0.65 0.5 -0.65 z" />{" "}<path d="M4.45 0.4 c0.55 0 0.85 0.6 0.8 1.5 c-0.05 0.9 -0.25 1.5 -0.75 1.5 c-0.5 0 -0.7 -0.6 -0.7 -1.4 c0 -0.9 0.15 -1.6 0.65 -1.6 z M4.35 3.65 c0.4 0 0.55 0.3 0.5 0.7 c-0.05 0.35 -0.25 0.55 -0.55 0.55 c-0.3 0 -0.45 -0.25 -0.45 -0.6 c0 -0.4 0.15 -0.65 0.5 -0.65 z" />{" "}</g>{" "}</svg>{" "}<figcaption><b>Not sure yet?</b> Stand on the feet. Someone will come and ask which colour you are.</figcaption>{" "}</figure>{" "}{WARDS.map((ward, index) => (
        <article class={`hl-door${ward.id === 'out' ? ' hl-exit' : ''}`} data-ward={ward.id} style={`--c: ${ward.colour}; --k: ${ward.ink}`}>{" "}<h2>{ward.name}</h2>{" "}<p class="hl-rooms">{ward.rooms}</p>{" "}<p class="hl-say">{ward.line}</p>{" "}</article>
      ))}{" "}</section>{" "}<nav class="hl-directory" aria-label="Ward directory">{" "}<h1>Ward F</h1>{" "}<p class="hl-sub">Feelings and related conditions</p>{" "}<ul>{" "}{WARDS.map(ward => (
          <li style={`--c: ${ward.colour}`}>{" "}<button type="button" data-ward={ward.id}><i aria-hidden="true"></i><span>{ward.name}</span><small>{ward.rooms}</small></button>{" "}</li>
        ))}{" "}</ul>{" "}<p class="hl-rule">Follow your colour on the floor. The lines never cross, so nobody walks into the wrong feeling.</p>{" "}</nav>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
