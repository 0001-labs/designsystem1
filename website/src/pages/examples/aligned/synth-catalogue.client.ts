  const plan = document.getElementById('plan')!;
  const lcd = document.getElementById('lcd')!;
  const lcd2 = document.getElementById('lcd2')!;
  const led = document.getElementById('led')!;
  const WAVES: OscillatorType[] = ['sawtooth', 'square', 'triangle', 'sine'];
  const WAVE_NAMES = ['SAW', 'SQR', 'TRI', 'SIN'];
  const values: Record<string, number> = { wave: 0, cutoff: 60, decay: 40, volume: 60 };
  let audio: AudioContext | null = null;

  function setKnob(id: string, value: number) {
    const knob = plan.querySelector<SVGGElement>(`[data-knob="${id}"]`)!;
    const v = id === 'wave' ? ((Math.round(value) % 4) + 4) % 4 : Math.max(0, Math.min(100, value));
    values[id] = v;
    const angle = id === 'wave' ? -135 + v * 90 : -135 + v * 2.7;
    knob.querySelector('.knob-cap')!.setAttribute('transform', `rotate(${angle})`);
    knob.setAttribute('aria-valuenow', String(Math.round(id === 'wave' ? v * 33 : v)));
    knob.setAttribute('aria-valuetext', id === 'wave' ? WAVE_NAMES[v] : `${Math.round(v)}`);
    lcd.textContent = id === 'wave' ? WAVE_NAMES[v] : id.toUpperCase().slice(0, 3);
    lcd2.textContent = id === 'wave' ? 'wave' : `${Math.round(v)} / 100`;
  }
  Object.entries(values).forEach(([id, v]) => setKnob(id, v));
  lcd.textContent = 'SAW';
  lcd2.textContent = 'ready';

  plan.querySelectorAll<SVGGElement>('.knob').forEach(knob => {
    const id = knob.dataset.knob!;
    knob.addEventListener('pointerdown', event => {
      event.preventDefault();
      knob.focus();
      if (id === 'wave') { setKnob(id, values.wave + 1); return; }
      const from = event.clientY;
      const start = values[id];
      knob.setPointerCapture(event.pointerId);
      const move = (e: PointerEvent) => setKnob(id, start + (from - e.clientY) / 2);
      const up = () => { knob.removeEventListener('pointermove', move); knob.removeEventListener('pointerup', up); };
      knob.addEventListener('pointermove', move);
      knob.addEventListener('pointerup', up);
    });
    knob.addEventListener('keydown', event => {
      const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      setKnob(id, values[id] + step * (id === 'wave' ? 1 : 5));
    });
  });

  function play(note: number) {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    osc.type = WAVES[values.wave];
    osc.frequency.value = 261.63 * Math.pow(2, note / 12);
    filter.type = 'lowpass';
    filter.frequency.value = 200 * Math.pow(2, values.cutoff / 14);
    filter.Q.value = 6;
    const decay = 0.15 + (values.decay / 100) * 1.8;
    const level = (values.volume / 100) * 0.25;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(filter).connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + decay + 0.05);
    const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C'];
    lcd.textContent = `${names[note]}${note === 12 ? 5 : 4}`;
    lcd2.textContent = `${Math.round(osc.frequency.value)} Hz`;
    led.classList.add('on');
    setTimeout(() => led.classList.remove('on'), 160);
  }
  plan.querySelectorAll<SVGGElement>('.key').forEach(key => {
    const note = Number(key.dataset.note);
    key.addEventListener('pointerdown', () => { key.classList.add('down'); play(note); });
    ['pointerup', 'pointerleave'].forEach(type => key.addEventListener(type, () => key.classList.remove('down')));
    key.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); play(note); } });
  });
