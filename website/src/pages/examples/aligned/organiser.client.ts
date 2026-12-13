  import { onSquares } from '../../../lib/aligned-study';

  const $ = (id: string) => document.getElementById(id)!;
  const device = $('device'), screen = $('screen'), said = $('said'), power = $('power');
  const lcd = $('lcd') as HTMLCanvasElement, ink = $('ink') as HTMLCanvasElement;
  const stylus = document.querySelector<HTMLElement>('.org-stylus')!, card = document.querySelector<HTMLElement>('.org-card')!;

  interface Appointment { day: number; start: number; end: number; title: string; note: string }
  const WEEK: Appointment[] = [
    { day: 0, start: 10, end: 12, title: 'Car boot sale', note: 'Sell the fondue set' },
    { day: 1, start: 9, end: 10, title: 'Staff meeting', note: 'Bring floppy' },
    { day: 1, start: 13, end: 14, title: 'Lunch Ines', note: 'She pays' },
    { day: 2, start: 11, end: 12.5, title: 'Defrag disk', note: 'Do not touch' },
    { day: 2, start: 16, end: 17, title: 'Return tapes', note: 'Be kind rewind' },
    { day: 3, start: 14, end: 15, title: 'Dentist', note: 'Bring x-rays' },
    { day: 4, start: 8, end: 9, title: 'Hotsync', note: 'Cradle at desk' },
    { day: 4, start: 10, end: 13, title: 'Y2K audit', note: '417 days left' },
    { day: 5, start: 17, end: 18, title: 'Pager battery', note: 'AAA not AA' },
    { day: 6, start: 9, end: 11, title: 'Tape the match', note: 'VCR at 9:00' },
  ];
  const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let selected = 5, lit = false;

  const bitmap = document.createElement('canvas');
  bitmap.width = bitmap.height = 160;
  const b = bitmap.getContext('2d', { willReadFrequently: true })!;
  const time = (hour: number) => `${hour > 12 ? Math.floor(hour - 12) : Math.floor(hour)}:${hour % 1 ? '30' : '00'}${hour >= 12 ? 'p' : 'a'}`;

  function compose() {
    b.clearRect(0, 0, 160, 160);
    b.fillStyle = '#000';
    b.font = '8px "Inter Arrows", Silkscreen';
    b.textBaseline = 'top';
    const text = (s: string, x: number, y: number, clear = false) => {
      b.globalCompositeOperation = clear ? 'destination-out' : 'source-over';
      b.fillText(s, x, y);
      b.globalCompositeOperation = 'source-over';
    };
    b.fillRect(0, 0, 54, 11);
    b.fillRect(0, 11, 160, 1);
    text('Week', 4, 2, true);
    text('Nov 8-14 98', 64, 2);
    const left = 20, colW = 20, top = 30, hour = 9;
    DAYS.forEach((day, index) => {
      const x = left + index * colW;
      if (index === 4) { b.fillRect(x + 1, 13, colW - 1, 16); text(day, x + 8, 14, true); text(String(8 + index), x + (8 + index > 9 ? 4 : 7), 21, true); }
      else { text(day, x + 8, 14); text(String(8 + index), x + (8 + index > 9 ? 4 : 7), 21); }
    });
    for (let h = 8; h <= 18; h++) {
      const y = top + (h - 8) * hour;
      for (let x = left; x < 160; x += 2) b.fillRect(x, y, 1, 1);
      if (h < 18) text(String(h > 12 ? h - 12 : h), h > 9 && h <= 12 ? 3 : 7, y + 1);
    }
    for (let index = 0; index <= 7; index++) b.fillRect(left + index * colW, 13, 1, top + 10 * hour - 13);
    WEEK.forEach((a, index) => {
      const x = left + a.day * colW + 3, y = top + (a.start - 8) * hour + 1, h = (a.end - a.start) * hour - 1;
      b.fillRect(x, y, colW - 5, h);
      if (index === selected) {
        b.clearRect(x + 1, y + 1, colW - 7, h - 2);
        for (let yy = y + 1; yy < y + h - 1; yy++) for (let xx = x + 1; xx < x + colW - 6; xx++) if ((xx + yy) % 3 === 0) b.fillRect(xx, yy, 1, 1);
      }
    });
    const a = WEEK[selected];
    b.fillRect(0, 122, 160, 1);
    text(`${NAMES[a.day]} ${time(a.start)} ${a.title}`, 2, 125);
    text(a.note, 2, 135);
    b.strokeStyle = '#000';
    b.lineWidth = 1;
    b.beginPath(); b.roundRect(0.5, 147.5, 33, 11, 4); b.stroke();
    text('Go to', 5, 150);
    b.beginPath(); b.roundRect(37.5, 147.5, 24, 11, 4); b.stroke();
    text('Day', 41, 150);
    b.fillRect(65, 147, 30, 13);
    text('Week', 67, 150, true);
    b.beginPath(); b.roundRect(99.5, 147.5, 26, 11, 4); b.stroke();
    text('Mth', 103, 150);
    b.beginPath(); b.moveTo(136, 153); b.lineTo(142, 149); b.lineTo(142, 157); b.closePath(); b.fill();
    b.beginPath(); b.moveTo(158, 153); b.lineTo(152, 149); b.lineTo(152, 157); b.closePath(); b.fill();
  }

  function paint() {
    const size = lcd.width, p = size / 160;
    const c = lcd.getContext('2d')!;
    const data = b.getImageData(0, 0, 160, 160).data;
    const ground = lit ? '#7fd38a' : '#a3ad8f', off = lit ? '#77c982' : '#9ba586', on = lit ? '#0e3a1a' : '#1d2418', shade = lit ? 'rgb(14 58 26 / 0.16)' : 'rgb(29 36 24 / 0.14)';
    c.fillStyle = ground;
    c.fillRect(0, 0, size, size);
    const dot = Math.max(1, p * 0.86);
    c.fillStyle = off;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) c.fillRect(x * p, y * p, dot, dot);
    c.fillStyle = shade;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (data[(y * 160 + x) * 4 + 3] > 110) c.fillRect(x * p + p * 0.35, y * p + p * 0.45, dot, dot);
    c.fillStyle = on;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (data[(y * 160 + x) * 4 + 3] > 110) c.fillRect(x * p, y * p, dot, dot);
  }

  function render() {
    compose();
    paint();
    const a = WEEK[selected];
    said.textContent = `${NAMES[a.day]} ${8 + a.day} November, ${time(a.start)}: ${a.title}. ${a.note}.`;
  }

  screen.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    selected = (selected + (event.key === 'ArrowRight' ? 1 : WEEK.length - 1)) % WEEK.length;
    render();
  });
  screen.addEventListener('pointerdown', event => {
    const box = lcd.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 160, y = ((event.clientY - box.top) / box.height) * 160;
    const day = Math.floor((x - 20) / 20), hour = 8 + (y - 30) / 9;
    const hit = WEEK.findIndex(a => a.day === day && hour >= a.start && hour < a.end);
    if (hit >= 0) { selected = hit; render(); }
  });
  power.addEventListener('click', () => {
    lit = !lit;
    power.setAttribute('aria-pressed', String(lit));
    device.toggleAttribute('data-lit', lit);
    paint();
  });

  const inkContext = ink.getContext('2d')!;
  let strokes: { x: number; y: number; t: number }[][] = [];
  let drawing = false, inkFrame = 0;
  function inkLoop() {
    const now = performance.now();
    strokes = strokes.filter(stroke => stroke.length && now - stroke[stroke.length - 1].t < 1600);
    inkContext.clearRect(0, 0, ink.width, ink.height);
    inkContext.lineCap = inkContext.lineJoin = 'round';
    inkContext.lineWidth = 2.2 * devicePixelRatio;
    for (const stroke of strokes) {
      const age = drawing && stroke === strokes[strokes.length - 1] ? 0 : (now - stroke[stroke.length - 1].t) / 1600;
      inkContext.strokeStyle = `rgb(230 236 240 / ${Math.max(0, 0.85 * (1 - age))})`;
      inkContext.beginPath();
      stroke.forEach((point, index) => (index ? inkContext.lineTo(point.x, point.y) : inkContext.moveTo(point.x, point.y)));
      inkContext.stroke();
    }
    inkFrame = strokes.length || drawing ? requestAnimationFrame(inkLoop) : 0;
  }
  const at = (event: PointerEvent) => { const box = ink.getBoundingClientRect(); return { x: (event.clientX - box.left) * devicePixelRatio, y: (event.clientY - box.top) * devicePixelRatio, t: performance.now() }; };
  ink.addEventListener('pointerdown', event => { drawing = true; ink.setPointerCapture(event.pointerId); strokes.push([at(event)]); if (!inkFrame) inkFrame = requestAnimationFrame(inkLoop); });
  ink.addEventListener('pointermove', event => { if (drawing) strokes[strokes.length - 1].push(at(event)); });
  const lift = () => { drawing = false; };
  ink.addEventListener('pointerup', lift);
  ink.addEventListener('pointercancel', lift);

  const STROKES: [string, string][] = [
    ['A', 'M0.6 2.5 L1.5 0.5 L2.4 2.5'], ['B', 'M0.8 0.5 L0.8 2.5 L0.8 0.6 C2.6 0.4 2.6 1.5 1.1 1.5 C2.8 1.5 2.7 2.6 0.9 2.5'],
    ['C', 'M2.4 0.8 C1.9 0.3 0.6 0.4 0.6 1.5 C0.6 2.6 1.9 2.7 2.4 2.2'], ['D', 'M0.8 0.5 L0.8 2.5 L0.8 0.5 C2.9 0.4 2.9 2.6 0.9 2.5'],
    ['E', 'M2.3 0.6 C0.6 0.4 0.6 1.4 1.6 1.5 C0.5 1.6 0.5 2.6 2.3 2.4'], ['F', 'M2.4 0.5 L0.8 0.5 L0.8 2.5'],
    ['G', 'M2.4 0.8 C1.9 0.3 0.6 0.4 0.6 1.5 C0.6 2.6 2.3 2.7 2.4 1.6 L1.6 1.6'], ['H', 'M0.8 0.4 L0.8 2.5 C0.9 1.3 2.3 1.2 2.3 2 L2.3 2.5'],
    ['I', 'M1.5 0.5 L1.5 2.5'], ['J', 'M2 0.5 L2 2 C2 2.7 0.9 2.7 0.8 2.1'],
    ['K', 'M2.3 0.5 L0.9 1.6 L2.3 2.5'], ['L', 'M0.8 0.5 L0.8 2.5 L2.3 2.5'],
    ['M', 'M0.6 2.5 L0.8 0.5 L1.5 2 L2.2 0.5 L2.4 2.5'], ['N', 'M0.7 2.5 L0.7 0.5 L2.3 2.5 L2.3 0.5'],
    ['O', 'M1.5 0.5 C0.4 0.5 0.4 2.5 1.5 2.5 C2.6 2.5 2.6 0.5 1.5 0.5'], ['P', 'M0.8 2.5 L0.8 0.5 C2.7 0.4 2.7 1.6 0.9 1.5'],
    ['Q', 'M1.5 0.5 C0.4 0.5 0.4 2.5 1.5 2.5 C2.6 2.5 2.6 0.5 1.6 0.5 C2.1 1.2 2.4 2.1 2.6 2.6'], ['R', 'M0.8 2.5 L0.8 0.5 C2.7 0.4 2.7 1.6 0.9 1.5 L2.3 2.5'],
    ['S', 'M2.3 0.7 C1.5 0.2 0.6 0.6 0.8 1.2 C1 1.7 2.3 1.4 2.3 2 C2.3 2.7 1.1 2.7 0.6 2.3'], ['T', 'M0.6 0.6 L2.4 0.6 L2.4 2.5'],
    ['U', 'M0.7 0.5 L0.7 1.8 C0.7 2.7 2.3 2.7 2.3 1.8 L2.3 0.5'], ['V', 'M0.6 0.5 L1.5 2.5 L2.4 0.5'],
    ['W', 'M0.5 0.5 L0.9 2.5 L1.5 1.1 L2.1 2.5 L2.5 0.5'], ['X', 'M0.6 0.5 L2.4 2.5 C2.7 2.6 2.6 0.6 2.4 0.5 L0.6 2.5'],
    ['Y', 'M0.7 0.5 C0.7 1.6 2.3 1.6 2.3 0.5 L2.3 2 C2.3 2.8 1 2.8 0.8 2.3'], ['Z', 'M0.6 0.6 L2.4 0.6 L0.6 2.4 L2.4 2.4'],
    ['space', 'M0.5 1.6 L2.5 1.6'], ['back', 'M2.5 1.6 L0.5 1.6'],
  ];
  $('strokes').innerHTML = STROKES.map(([letter, d]) => {
    const start = d.match(/M([\d.]+) ([\d.]+)/)!;
    return `<figure><svg viewBox="0 0 3 3" aria-hidden="true"><path d="${d}"/><circle cx="${start[1]}" cy="${start[2]}" r="0.16"/></svg><figcaption>${letter}</figcaption></figure>`;
  }).join('');

  onSquares(({ across, down, narrow, unit }) => {
    let L: number;
    if (narrow) {
      L = across - 4;
      device.style.cssText = `grid-column: 1 / -1; grid-row: auto; --l: ${L};`;
      stylus.style.cssText = '';
      card.style.cssText = '';
    } else {
      L = Math.max(14, Math.min(24, down - 20));
      const deviceW = L + 6, deviceH = L + 17;
      const total = deviceW + 3 + 21;
      const left = Math.max(3, Math.floor((across - total) / 2) + 1);
      const top = Math.max(2, Math.floor((down - deviceH) / 2) + 1);
      device.style.cssText = `grid-column: ${left} / span ${deviceW}; grid-row: ${top} / span ${deviceH}; --l: ${L};`;
      stylus.style.cssText = `grid-column: ${left + deviceW + 1} / span 1; grid-row: ${top + 4} / span ${Math.min(deviceH - 6, 30)};`;
      const cardTop = Math.max(2, Math.floor((down - 26) / 2) + 1);
      card.style.cssText = `grid-column: ${left + deviceW + 4} / span 20; grid-row: ${cardTop} / span ${Math.min(26, down - 3)};`;
    }
    const dpr = devicePixelRatio || 1;
    lcd.width = lcd.height = Math.round(L * unit * dpr);
    requestAnimationFrame(() => {
      const box = ink.getBoundingClientRect();
      ink.width = Math.round(box.width * dpr);
      ink.height = Math.round(box.height * dpr);
    });
    document.fonts.load('8px Silkscreen').then(render, render);
  });
