/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./drum-machine.css"], scripts: ["./drum-machine.client.ts"] });

export default async function DrumMachine(ctx: Ctx<any>) {
  ctx.use(files);
  const VOICES = [
    { id: 'bd', name: 'Bass drum', note: 'sine, falling' },
    { id: 'sd', name: 'Snare', note: 'noise and a tone' },
    { id: 'cp', name: 'Hand clap', note: 'three bursts' },
    { id: 'ch', name: 'Closed hat', note: 'short hiss' },
    { id: 'oh', name: 'Open hat', note: 'long hiss' },
    { id: 'cb', name: 'Cowbell', note: '540 and 800 Hz' },
  ];
  const STEPS = Array.from({ length: 16 }, (_, i) => i);
  const SEG: Record<string, string> = {
    a: '3,1 9,1 10,2 9,3 3,3 2,2', b: '9,3 10,2 11,3 11,9 10,10 9,9', c: '9,13 10,12 11,13 11,19 10,20 9,19',
    d: '3,19 9,19 10,20 9,21 3,21 2,20', e: '1,13 2,12 3,13 3,19 2,20 1,19', f: '1,3 2,2 3,3 3,9 2,10 1,9', g: '3,10 9,10 10,11 9,12 3,12 2,11',
  };
  const knobs = [
    { id: 'tempo', label: 'Tempo', min: 60, max: 180, value: 104, unit: 'beats a minute' },
    { id: 'swing', label: 'Swing', min: 0, max: 60, value: 12, unit: 'percent' },
    { id: 'level', label: 'Level', min: 0, max: 100, value: 70, unit: 'percent' },
  ];
  return <><AlignedStudy slug="drum-machine" theme="dark">{" "}<main class="stage dm">{" "}<div class="dm-body" aria-hidden="true"><span class="dm-cheek"></span><span class="dm-cheek"></span></div>{" "}<div class="dm-band" aria-hidden="true"></div>{" "}<section class="dm-top" aria-label="Controls">{" "}<div class="dm-brand">{" "}<h1>Tamamura</h1>{" "}<p class="dm-model">DR-16 Rhythm Arranger</p>{" "}<p class="dm-tag">Sixteen steps, six voices, no patterns you did not make.</p>{" "}</div>{" "}<div class="dm-presets" role="group" aria-label="Patterns">{" "}<p>Patterns</p>{" "}<button type="button" data-preset="backbeat">Backbeat</button>{" "}<button type="button" data-preset="floor">Four on the floor</button>{" "}<button type="button" data-preset="bossa">Bossa</button>{" "}</div>{" "}<div class="dm-display" aria-hidden="true">{" "}<div class="dm-digits" id="digits">{" "}{[0, 1, 2].map(() => (
            <svg viewBox="-1 0 14 22"><g transform="skewX(-6) translate(1.2 0)">{Object.entries(SEG).map(([k, p]) => <polygon data-seg={k} points={p} />)}</g></svg>
          ))}{" "}</div>{" "}<p>Tempo, beats a minute</p>{" "}</div>{" "}{knobs.map(k => (
        <div class={`dm-knobbox dm-${k.id}`}>{" "}<div class="dm-knob" id={`knob-${k.id}`} role="slider" tabindex="0" data-own-keys aria-label={k.label} aria-valuemin={k.min} aria-valuemax={k.max} aria-valuenow={k.value} aria-valuetext={`${k.value} ${k.unit}`} data-unit={k.unit}>{" "}<span class="dm-ticks"></span><span class="dm-cap"><i></i></span>{" "}</div>{" "}<p>{k.label}</p>{" "}</div>
      ))}{" "}<button type="button" class="dm-start" id="start" aria-pressed="false"><span class="dm-lamp"></span>Start</button>{" "}<button type="button" class="dm-clear" id="clear">Clear</button>{" "}<p class="dm-status" id="status" role="status">Stopped. Sound begins only when you press Start.</p>{" "}</section>{" "}<div class="dm-grille" aria-hidden="true"></div>{" "}<section class="dm-seq" aria-label="Sequencer">{" "}<div class="dm-leds" aria-hidden="true">{STEPS.map(i => <span data-step={i}></span>)}</div>{" "}<div class="dm-grid" id="grid" data-own-keys role="grid" aria-label="Steps; arrow keys move, space sets a step">{" "}{VOICES.map((v, r) => (
          <div class={`dm-row dm-v-${v.id}`} role="row">{" "}<p class="dm-name" role="rowheader"><b>{v.name}</b><span>{v.note}</span></p>{" "}{STEPS.map(i => <button type="button" class="dm-pad" role="gridcell" tabindex={r === 0 && i === 0 ? 0 : -1} aria-pressed="false" aria-label={`${v.name}, step ${i + 1}`} data-voice={v.id} data-step={i} data-row={r}></button>)}{" "}</div>
        ))}{" "}</div>{" "}<div class="dm-nums" aria-hidden="true">{STEPS.map(i => <span>{i + 1}</span>)}</div>{" "}<div class="dm-beats" aria-hidden="true">{[1, 2, 3, 4].map(b => <span>Beat {b}</span>)}</div>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
