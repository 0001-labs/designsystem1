  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  // The roll's range: G2 to C6, forty-two tracks, one square each.
  const LOW = 43, HIGH = 84, TRACKS = HIGH - LOW + 1;
  const LEADER = 30;
  const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const midi = (name: string) => {
    const m = name.match(/^([A-G])(#?)(\d)$/)!;
    return 12 * (Number(m[3]) + 1) + [0, 2, 4, 5, 7, 9, 11]['CDEFGAB'.indexOf(m[1])] + (m[2] ? 1 : 0);
  };
  const black = (p: number) => [1, 3, 6, 8, 10].includes(p % 12);

  interface Note { pitch: number; at: number; len: number }
  // Eight bars of melody, eighth notes, syncopated as a rag is; played twice, the second time doubled.
  const TUNE: [number, string, number][][] = [
    [[0, 'E5', 1], [1, 'G5', 2], [3, 'E5', 1], [4, 'G5', 2], [6, 'A5', 1], [7, 'G5', 1]],
    [[0, 'E5', 2], [2, 'C5', 1], [3, 'D5', 2], [5, 'E5', 1], [6, 'C5', 2]],
    [[0, 'F5', 1], [1, 'A5', 2], [3, 'F5', 1], [4, 'A5', 2], [6, 'C6', 1], [7, 'A5', 1]],
    [[0, 'G5', 2], [2, 'F5', 1], [3, 'E5', 2], [5, 'F5', 1], [6, 'A4', 2]],
    [[0, 'G5', 1], [1, 'C6', 2], [3, 'G5', 1], [4, 'E5', 2], [6, 'G5', 1], [7, 'E5', 1]],
    [[0, 'D5', 2], [2, 'F5', 1], [3, 'B4', 2], [5, 'D5', 1], [6, 'G5', 2]],
    [[0, 'E5', 1], [1, 'D5', 1], [2, 'C5', 1], [3, 'E5', 2], [5, 'G5', 1], [6, 'C6', 2]],
    [[0, 'C6', 3], [3, 'G5', 1], [4, 'E5', 1], [5, 'C5', 3]],
  ];
  const CHORDS: { bass: [string, string]; chord: string[] }[] = [
    { bass: ['C3', 'G2'], chord: ['E3', 'G3', 'C4'] }, { bass: ['C3', 'G2'], chord: ['E3', 'G3', 'C4'] },
    { bass: ['F2', 'C3'], chord: ['F3', 'A3', 'C4'] }, { bass: ['F2', 'C3'], chord: ['F3', 'A3', 'C4'] },
    { bass: ['C3', 'G2'], chord: ['E3', 'G3', 'C4'] }, { bass: ['G2', 'D3'], chord: ['F3', 'G3', 'B3'] },
    { bass: ['C3', 'G2'], chord: ['E3', 'G3', 'C4'] }, { bass: ['C3', 'G2'], chord: ['E3', 'G3', 'C4'] },
  ].map(c => ({ ...c, bass: [c.bass[0], c.bass[1]] as [string, string] }));
  const WORDS = [
    'Down on the squares where the',
    'lines all agree,',
    'every last step is a',
    'whole one for me;',
    'twenty to the left and',
    'twenty to the right,',
    'we rag on the grid till the',
    'dawn comes in white.',
  ];

  const NOTES: Note[] = [];
  for (let pass = 0; pass < 2; pass++) {
    TUNE.forEach((bar, b) => {
      const start = (pass * 8 + b) * 8;
      for (const [at, name, len] of bar) {
        NOTES.push({ pitch: midi(name), at: start + at, len });
        if (pass === 1 && midi(name) - 12 >= LOW + 20) NOTES.push({ pitch: midi(name) - 12, at: start + at, len });
      }
      const c = CHORDS[b];
      NOTES.push({ pitch: midi(c.bass[0]), at: start, len: 1 }, { pitch: midi(c.bass[1]), at: start + 4, len: 1 });
      for (const n of c.chord) NOTES.push({ pitch: midi(n), at: start + 2, len: 1 }, { pitch: midi(n), at: start + 6, len: 1 });
    });
  }
  const LENGTH = 16 * 8;

  const paper = document.getElementById('paper') as unknown as SVGSVGElement;
  const keysEl = document.getElementById('keys')!;
  const tracker = document.getElementById('tracker')!;
  const playButton = document.getElementById('play') as HTMLButtonElement;
  const rewind = document.getElementById('rewind') as HTMLButtonElement;
  const sing = document.getElementById('sing')!;

  let geometry = { margin: 7, right: 2, track: 1, rows: 30, width: 51 };
  let roll: SVGGElement | null = null;
  let advance = 3;
  const keyEls: HTMLElement[] = [];

  /** The roll as drawn in its own coordinates: squares across, the leader's tip at 0, music above it. */
  function drawRoll() {
    const { margin, right, track, rows, width } = geometry;
    const W = width;
    const x = (p: number) => margin + (p - LOW) * track;
    const top = -(LEADER + LENGTH + 30);
    let out = '';
    // Paper, tapering at the leader to a tab.
    out += `<path class="pr-sheet" d="M 0 ${top} H ${W} V -6 L ${W / 2 + 2} -1 V 0 H ${W / 2 - 2} V -1 L 0 -6 Z"/>`;
    out += `<circle cx="${W / 2}" cy="-0.5" r="0.3" class="pr-hole"/>`;
    // The label on the leader.
    // Drawn at its own width of twenty-eight, centred, and made smaller on a narrow roll.
    const k = Math.min(1, (W - 2) / 28);
    out += `<g class="pr-label-print" transform="translate(${W / 2} -18) scale(${k.toFixed(3)}) translate(0 18)"><rect x="-14" y="-27" width="28" height="18" class="pr-frame"/><rect x="-13.6" y="-26.6" width="27.2" height="17.2" class="pr-frame pr-thin"/>
      <text x="0" y="-23.6" class="pr-p-small">Nordisk Notevalse Co., word roll no. 4471</text>
      <text x="0" y="-19.2" class="pr-p-title">The Gridiron</text>
      <text x="0" y="-16.2" class="pr-p-title">Rag</text>
      <text x="0" y="-13.4" class="pr-p-mid">Fox-trot, with words</text>
      <text x="0" y="-11.2" class="pr-p-small">Played by Rosa Lindqvist. Tempo 70</text></g>`;
    out += `<text x="${W / 2}" y="-4" class="pr-p-small">Rewind after playing</text>`;
    // The bar lines and tempo marks, printed faint.
    for (let bar = 0; bar <= 16; bar++) {
      const y = -(LEADER + bar * 8);
      out += `<line x1="${margin - 0.5}" x2="${W - right + 0.5}" y1="${y}" y2="${y}" class="pr-bar"/>`;
      if (bar % 8 === 0 && bar < 16) out += `<text x="${W - right + 0.6}" y="${y - 0.3}" class="pr-p-side">${bar ? 'Chorus' : 'Tempo 70'}</text>`;
    }
    // The red expression line, wandering between soft and loud.
    let d = '';
    for (let t = 0; t <= LENGTH; t += 1) {
      const level = 0.5 + 0.35 * Math.sin(t / 9) + 0.15 * Math.sin(t / 3.1) + (t > 64 ? 0.2 : 0);
      d += `${t ? 'L' : 'M'} ${(margin + level * TRACKS * track * 0.9).toFixed(2)} ${-(LEADER + t)} `;
    }
    out += `<path d="${d}" class="pr-expr"/>`;
    // The words in the margin, one line to a bar, each starting where its bar does.
    if (margin >= 6) for (let bar = 0; bar < 16; bar++) {
      const line = WORDS[bar % 8];
      out += `<text x="0.6" y="${-(LEADER + bar * 8) - 0.35}" class="pr-p-words">${line}</text>`;
    }
    // The holes, punched through.
    for (const n of NOTES) {
      if (n.pitch < LOW || n.pitch > HIGH) continue;
      const w = Math.max(0.2, track * 0.5);
      out += `<rect x="${(x(n.pitch) + (track - w) / 2).toFixed(3)}" y="${-(LEADER + n.at + n.len) + 0.08}" width="${w.toFixed(3)}" height="${n.len - 0.16}" rx="${(w / 2).toFixed(3)}" class="pr-hole"/>`;
    }
    paper.setAttribute('viewBox', `0 0 ${W} ${rows}`);
    paper.innerHTML = `<g id="roll">${out}</g>`;
    roll = paper.querySelector('#roll');
    // The tracker bar's openings and the keys under them.
    tracker.innerHTML = '';
    keysEl.innerHTML = '';
    keyEls.length = 0;
    for (let p = LOW; p <= HIGH; p++) {
      const k = document.createElement('span');
      k.className = black(p) ? 'is-black' : 'is-white';
      if (p % 12 === 0 && track >= 1) k.textContent = `C${p / 12 - 1}`;
      keysEl.appendChild(k);
      keyEls.push(k);
      tracker.appendChild(document.createElement('i'));
    }
    position();
  }

  function position() {
    roll?.setAttribute('transform', `translate(0 ${(geometry.rows + advance).toFixed(3)})`);
    const now = advance - LEADER;
    const on = new Set(NOTES.filter(n => n.at <= now && now < n.at + n.len).map(n => n.pitch));
    keyEls.forEach((k, i) => k.classList.toggle('is-on', on.has(LOW + i)));
    const bar = Math.floor(now / 8);
    const words = bar < 0 ? 'The words come in with the first bar.' : bar < 16 ? WORDS[bar % 8] : 'Rewind the roll.';
    if (sing.textContent !== words) { sing.textContent = words; sing.classList.toggle('is-waiting', bar < 0 || bar >= 16); }
  }

  // Sound: a plucked triangle for every hole as it opens over the bar.
  let audio: AudioContext | null = null;
  function sound(pitch: number, len: number, speed: number) {
    if (!audio) return;
    const t = audio.currentTime;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(pitch < 55 ? 0.12 : 0.08, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.25, (len / speed) * 1.6));
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 2);
  }

  let frame = 0;
  function run(to: number, speed: number, audible: boolean) {
    cancelAnimationFrame(frame);
    let last = performance.now();
    const step = () => {
      const now = performance.now();
      const before = advance;
      advance = Math.min(to, advance + ((now - last) / 1000) * speed);
      last = now;
      if (audible) for (const n of NOTES) { const at = n.at + LEADER; if (at > before && at <= advance) sound(n.pitch, n.len, speed); }
      position();
      if (advance < to) frame = requestAnimationFrame(step);
      else stop();
    };
    frame = requestAnimationFrame(step);
  }
  function stop() {
    cancelAnimationFrame(frame);
    playButton.setAttribute('aria-pressed', 'false');
    playButton.textContent = 'Play';
  }

  playButton.addEventListener('click', () => {
    if (playButton.getAttribute('aria-pressed') === 'true') { stop(); return; }
    audio ??= new AudioContext();
    audio.resume();
    if (advance >= LEADER + LENGTH) advance = LEADER - 4;
    playButton.setAttribute('aria-pressed', 'true');
    playButton.textContent = 'Stop';
    // Seventy on the dial: about three and a half eighths a second.
    run(LEADER + LENGTH + 2, 3.6, true);
  });
  rewind.addEventListener('click', () => { stop(); advance = 3; position(); });

  // The tempo dial, ten squares of marks.
  document.getElementById('scale')!.innerHTML = [0, 20, 40, 60, 80, 100].map(n => `<span${n === 60 ? ' class="is-near"' : ''}>${n}</span>`).join('') + '<i class="pr-pointer"></i>';

  onSquares(({ across, down, narrow }) => {
    const stage = document.getElementById('pr')!;
    let margin: number, right: number, track: number, rows: number, left: number;
    if (narrow) {
      track = (across - 2) / TRACKS; margin = 0; right = 0; rows = 22; left = 0;
    } else {
      track = 1; right = 2;
      margin = across >= 66 ? 7 : 3;
      rows = down - 6;
      left = 2;
    }
    const width = margin + TRACKS * track + right;
    geometry = { margin, right, track, rows, width };
    stage.style.setProperty('--paper-left', String(left + 1));
    stage.style.setProperty('--paper-w', String(Math.round(width)));
    stage.style.setProperty('--rows', String(rows));
    stage.style.setProperty('--margin', String(margin));
    stage.style.setProperty('--track', narrow ? `calc(var(--u) * ${track.toFixed(4)})` : 'var(--u)');
    stage.style.setProperty('--fall-left', String(left + 1 + Math.round(width) + 2));
    drawRoll();
  });

  // Once, on arrival: the leader goes over the bar and the first bars come down to meet it.
  if (!reducedMotion()) setTimeout(() => run(LEADER + 6, 1.6, false), 600);
  else { advance = 3; position(); }
