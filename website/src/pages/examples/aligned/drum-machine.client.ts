  import { onSquares } from '../../../lib/aligned-study';

  type Voice = 'bd' | 'sd' | 'cp' | 'ch' | 'oh' | 'cb';
  const VOICES: Voice[] = ['bd', 'sd', 'cp', 'ch', 'oh', 'cb'];
  const PRESETS: Record<string, Record<Voice, string>> = {
    backbeat: { bd: 'x.......x.x.....', sd: '....x.......x...', cp: '............x...', ch: 'x.x.x.x.x.x.x...', oh: '..............x.', cb: '.......x........' },
    floor: { bd: 'x...x...x...x...', sd: '................', cp: '....x.......x...', ch: 'x...x...x...x...', oh: '..x...x...x...x.', cb: '...............x' },
    bossa: { bd: 'x..xx..xx..xx..x', sd: 'x..x..x...x.x...', cp: '................', ch: 'x.xxx.xxx.xxx.xx', oh: '................', cb: '......x.......x.' },
  };
  const root = document.documentElement;
  const pads = [...document.querySelectorAll<HTMLButtonElement>('.dm-pad')];
  const leds = [...document.querySelectorAll<HTMLElement>('.dm-leds span')];
  const pattern: Record<Voice, boolean[]> = Object.fromEntries(VOICES.map(v => [v, Array(16).fill(false)])) as never;
  const status = document.getElementById('status')!;
  const startButton = document.getElementById('start') as HTMLButtonElement;

  onSquares(({ across }) => root.style.setProperty('--dmx', String(Math.max(2, Math.floor((across - 55) / 2) + 1))));

  function paint() {
    pads.forEach(pad => pad.setAttribute('aria-pressed', String(pattern[pad.dataset.voice as Voice][+pad.dataset.step!])));
  }
  function load(name: string) {
    const preset = PRESETS[name];
    VOICES.forEach(v => { pattern[v] = [...preset[v]].map(c => c === 'x'); });
    paint();
    document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === name));
  }
  load('backbeat');
  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(b => b.addEventListener('click', () => load(b.dataset.preset!)));
  document.getElementById('clear')!.addEventListener('click', () => {
    VOICES.forEach(v => pattern[v].fill(false));
    paint();
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.remove('on'));
  });
  pads.forEach(pad => pad.addEventListener('click', () => {
    const v = pad.dataset.voice as Voice;
    const s = +pad.dataset.step!;
    pattern[v][s] = !pattern[v][s];
    paint();
  }));

  document.getElementById('grid')!.addEventListener('keydown', event => {
    const pad = (event.target as HTMLElement).closest<HTMLButtonElement>('.dm-pad');
    if (!pad) return;
    let row = +pad.dataset.row!, step = +pad.dataset.step!;
    if (event.key === 'ArrowRight') step = (step + 1) % 16;
    else if (event.key === 'ArrowLeft') step = (step + 15) % 16;
    else if (event.key === 'ArrowDown') row = Math.min(5, row + 1);
    else if (event.key === 'ArrowUp') row = Math.max(0, row - 1);
    else return;
    event.preventDefault();
    const next = pads[row * 16 + step];
    pad.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });

  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let openHat: GainNode | null = null;
  let running = false;

  const values: Record<string, number> = {};
  const digits = [...document.querySelectorAll('#digits svg')];
  const SEGMENTS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  function showTempo(n: number) {
    const text = String(n).padStart(3, ' ');
    digits.forEach((svg, i) => {
      const lit = text[i] === ' ' ? '' : SEGMENTS[+text[i]];
      svg.querySelectorAll<SVGElement>('[data-seg]').forEach(seg => seg.classList.toggle('on', lit.includes(seg.dataset.seg!)));
    });
  }
  document.querySelectorAll<HTMLElement>('.dm-knob').forEach(knob => {
    const id = knob.id.replace('knob-', '');
    const min = +knob.getAttribute('aria-valuemin')!, max = +knob.getAttribute('aria-valuemax')!;
    const set = (value: number) => {
      const v = Math.round(Math.min(max, Math.max(min, value)));
      values[id] = v;
      knob.setAttribute('aria-valuenow', String(v));
      knob.setAttribute('aria-valuetext', `${v} ${knob.dataset.unit}`);
      knob.style.setProperty('--turn', `${-135 + ((v - min) / (max - min)) * 270}deg`);
      if (id === 'tempo') showTempo(v);
      if (id === 'level' && master) master.gain.value = (v / 100) ** 2;
      if (running && id === 'tempo') status.textContent = `Running at ${v} beats a minute.`;
    };
    set(+knob.getAttribute('aria-valuenow')!);
    knob.addEventListener('keydown', event => {
      const big = event.shiftKey ? 10 : 1;
      const keys: Record<string, number> = { ArrowUp: big, ArrowRight: big, ArrowDown: -big, ArrowLeft: -big, PageUp: 10, PageDown: -10 };
      if (event.key in keys) { set(values[id] + keys[event.key]); event.preventDefault(); }
      if (event.key === 'Home') { set(min); event.preventDefault(); }
      if (event.key === 'End') { set(max); event.preventDefault(); }
    });
    knob.addEventListener('pointerdown', event => {
      knob.setPointerCapture(event.pointerId);
      const y0 = event.clientY, v0 = values[id];
      const move = (e: PointerEvent) => set(v0 + ((y0 - e.clientY) / 160) * (max - min));
      const up = () => { knob.removeEventListener('pointermove', move); knob.removeEventListener('pointerup', up); };
      knob.addEventListener('pointermove', move);
      knob.addEventListener('pointerup', up);
    });
    knob.addEventListener('wheel', event => { event.preventDefault(); set(values[id] - Math.sign(event.deltaY)); }, { passive: false });
  });

  function setup() {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = (values.level / 100) ** 2;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  function env(t: number, peak: number, decay: number) {
    const g = ctx!.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(master!);
    return g;
  }
  function hiss(t: number, decay: number, filterType: BiquadFilterType, freq: number, peak: number, q = 0.7) {
    const src = ctx!.createBufferSource();
    src.buffer = noise;
    const filter = ctx!.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = env(t, peak, decay);
    src.connect(filter).connect(g);
    src.start(t);
    src.stop(t + decay + 0.05);
    return g;
  }
  const PLAY: Record<Voice, (t: number) => void> = {
    bd: t => {
      const o = ctx!.createOscillator();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      o.connect(env(t, 1, 0.5));
      o.start(t); o.stop(t + 0.55);
    },
    sd: t => {
      hiss(t, 0.2, 'highpass', 1200, 0.7);
      const o = ctx!.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(150, t + 0.1);
      o.connect(env(t, 0.5, 0.12));
      o.start(t); o.stop(t + 0.15);
    },
    cp: t => {
      [0, 0.011, 0.022].forEach(d => hiss(t + d, 0.012, 'bandpass', 1150, 0.9, 1.2));
      hiss(t + 0.03, 0.18, 'bandpass', 1150, 0.7, 1.2);
    },
    ch: t => {
      openHat?.gain.cancelScheduledValues(t);
      openHat?.gain.setTargetAtTime(0.0001, t, 0.005);
      hiss(t, 0.05, 'highpass', 7500, 0.4);
    },
    oh: t => { openHat = hiss(t, 0.38, 'highpass', 7000, 0.35); },
    cb: t => {
      const filter = ctx!.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 2400; filter.Q.value = 0.8;
      const g = env(t, 0.35, 0.3);
      filter.connect(g);
      [540, 800].forEach(f => { const o = ctx!.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(filter); o.start(t); o.stop(t + 0.32); });
    },
  };

  let step = 0;
  let nextTime = 0;
  let timer = 0;
  const queue: { step: number; time: number }[] = [];
  function schedule() {
    while (nextTime < ctx!.currentTime + 0.1) {
      const sixteenth = 60 / values.tempo / 4;
      const swing = step % 2 ? (values.swing / 100) * sixteenth * 0.66 : 0;
      const t = nextTime + swing;
      VOICES.forEach(v => { if (pattern[v][step]) PLAY[v](t); });
      queue.push({ step, time: t });
      nextTime += sixteenth;
      step = (step + 1) % 16;
    }
  }
  let shown = -1;
  function light() {
    if (!ctx) return;
    while (queue.length && queue[0].time <= ctx.currentTime) shown = queue.shift()!.step;
    leds.forEach((led, i) => led.classList.toggle('on', running && i === shown));
    root.style.setProperty('--dm-step', running ? String(shown) : '-1');
    pads.forEach(pad => pad.classList.toggle('now', running && +pad.dataset.step! === shown));
    if (running) requestAnimationFrame(light);
  }
  startButton.addEventListener('click', async () => {
    if (!ctx) setup();
    if (running) {
      running = false;
      clearInterval(timer);
      queue.length = 0;
      startButton.setAttribute('aria-pressed', 'false');
      startButton.lastChild!.textContent = 'Start';
      status.textContent = 'Stopped on step ' + (shown + 1) + '.';
      light();
      return;
    }
    await ctx!.resume();
    running = true;
    step = 0;
    nextTime = ctx!.currentTime + 0.06;
    timer = window.setInterval(schedule, 25);
    schedule();
    startButton.setAttribute('aria-pressed', 'true');
    startButton.lastChild!.textContent = 'Stop';
    status.textContent = `Running at ${values.tempo} beats a minute.`;
    requestAnimationFrame(light);
  });
