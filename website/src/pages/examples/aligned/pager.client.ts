  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  type Message = { time: string; text: string; plain?: string; note?: string };
  const MESSAGES = (window as unknown as { __pagerMessages: Message[] }).__pagerMessages;

  const FONT: Record<string, number[]> = {
    ' ': [0, 0, 0, 0, 0], A: [0x7e, 0x11, 0x11, 0x11, 0x7e], B: [0x7f, 0x49, 0x49, 0x49, 0x36], C: [0x3e, 0x41, 0x41, 0x41, 0x22], D: [0x7f, 0x41, 0x41, 0x22, 0x1c],
    E: [0x7f, 0x49, 0x49, 0x49, 0x41], F: [0x7f, 0x09, 0x09, 0x09, 0x01], G: [0x3e, 0x41, 0x49, 0x49, 0x7a], H: [0x7f, 0x08, 0x08, 0x08, 0x7f], I: [0x00, 0x41, 0x7f, 0x41, 0x00],
    J: [0x20, 0x40, 0x41, 0x3f, 0x01], K: [0x7f, 0x08, 0x14, 0x22, 0x41], L: [0x7f, 0x40, 0x40, 0x40, 0x40], M: [0x7f, 0x02, 0x0c, 0x02, 0x7f], N: [0x7f, 0x04, 0x08, 0x10, 0x7f],
    O: [0x3e, 0x41, 0x41, 0x41, 0x3e], P: [0x7f, 0x09, 0x09, 0x09, 0x06], Q: [0x3e, 0x41, 0x51, 0x21, 0x5e], R: [0x7f, 0x09, 0x19, 0x29, 0x46], S: [0x46, 0x49, 0x49, 0x49, 0x31],
    T: [0x01, 0x01, 0x7f, 0x01, 0x01], U: [0x3f, 0x40, 0x40, 0x40, 0x3f], V: [0x1f, 0x20, 0x40, 0x20, 0x1f], W: [0x3f, 0x40, 0x38, 0x40, 0x3f], X: [0x63, 0x14, 0x08, 0x14, 0x63],
    Y: [0x07, 0x08, 0x70, 0x08, 0x07], Z: [0x61, 0x51, 0x49, 0x45, 0x43],
    0: [0x3e, 0x51, 0x49, 0x45, 0x3e], 1: [0x00, 0x42, 0x7f, 0x40, 0x00], 2: [0x42, 0x61, 0x51, 0x49, 0x46], 3: [0x21, 0x41, 0x45, 0x4b, 0x31], 4: [0x18, 0x14, 0x12, 0x7f, 0x10],
    5: [0x27, 0x45, 0x45, 0x45, 0x39], 6: [0x3c, 0x4a, 0x49, 0x49, 0x30], 7: [0x01, 0x71, 0x09, 0x05, 0x03], 8: [0x36, 0x49, 0x49, 0x49, 0x36], 9: [0x06, 0x49, 0x49, 0x29, 0x1e],
    '.': [0x00, 0x60, 0x60, 0x00, 0x00], ',': [0x00, 0x50, 0x30, 0x00, 0x00], ':': [0x00, 0x36, 0x36, 0x00, 0x00], '-': [0x08, 0x08, 0x08, 0x08, 0x08], '/': [0x20, 0x10, 0x08, 0x04, 0x02],
    '!': [0x00, 0x00, 0x5f, 0x00, 0x00], '?': [0x02, 0x01, 0x51, 0x09, 0x06], "'": [0x00, 0x05, 0x03, 0x00, 0x00], '>': [0x00, 0x41, 0x22, 0x14, 0x08], '<': [0x08, 0x14, 0x22, 0x41, 0x00],
    '\u0001': [0x7f, 0x43, 0x45, 0x43, 0x7f], '\u0002': [0x30, 0x3e, 0x7f, 0x3e, 0x30], '\u0003': [0x7e, 0x7e, 0x7e, 0x42, 0x7e],
  };

  const $ = (id: string) => document.getElementById(id)!;
  const lcd = $('lcd') as unknown as SVGSVGElement;
  const pcb = $('pcb') as unknown as SVGSVGElement;
  const device = $('device');
  const led = $('led');
  const said = $('lcd-text');
  const log = $('log');
  const how = $('how');

  let size = { cols: 20, rows: 4, w: 32, h: 12, m: 4 };
  let current = MESSAGES.length - 1;
  let opened = false;

  function wrap(text: string, cols: number) {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      let rest = word;
      while (rest.length > cols) { if (line) { lines.push(line); line = ''; } lines.push(rest.slice(0, cols)); rest = rest.slice(cols); }
      if (!line) line = rest; else if (line.length + 1 + rest.length <= cols) line += ' ' + rest; else { lines.push(line); line = rest; }
    }
    if (line) lines.push(line);
    return lines;
  }

  function paint(lines: string[], big?: { text: string; row: number }) {
    const W = size.w * 4, H = size.h * 4;
    lcd.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let on = '';
    lines.forEach((line, row) => {
      [...line.toUpperCase()].forEach((char, col) => {
        const glyph = FONT[char] ?? FONT['?'];
        const x0 = size.m + col * 6, y0 = size.m + row * 8;
        glyph.forEach((bits, cx) => { for (let cy = 0; cy < 7; cy++) if (bits & (1 << cy)) on += `M${x0 + cx + 0.08} ${y0 + cy + 0.08}h0.84v0.84h-0.84z`; });
      });
    });
    if (big) {
      [...big.text].forEach((char, col) => {
        const glyph = FONT[char];
        const x0 = size.m + col * 12, y0 = size.m + big.row * 8;
        glyph.forEach((bits, cx) => { for (let cy = 0; cy < 7; cy++) if (bits & (1 << cy)) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) on += `M${x0 + cx * 2 + dx + 0.08} ${y0 + cy * 2 + dy + 0.08}h0.84v0.84h-0.84z`; });
      });
    }
    lcd.innerHTML = `<rect width="${W}" height="${H}" fill="url(#ghost)"/><path d="${on}" class="pager-on"/>`
      + `<defs><pattern id="ghost" width="1" height="1" patternUnits="userSpaceOnUse"><rect x="0.08" y="0.08" width="0.84" height="0.84" fill="#000" opacity="0.045"/></pattern></defs>`
      + `<rect x="${size.m}" y="${size.m + 7.5}" width="${size.cols * 6 - 1}" height="0.5" class="pager-on" opacity="0.6"/>`;
  }

  function show(index: number) {
    current = (index + MESSAGES.length) % MESSAGES.length;
    const message = MESSAGES[current];
    const n = String(current + 1).padStart(2, '0');
    const total = String(MESSAGES.length).padStart(2, '0');
    const options: [string, string][] = [[`\u0001${n}/${total}`, `${message.time} \u0003`], [`\u0001${n}/${total}`, message.time], [`\u0001${current + 1}`, message.time], ['', message.time]];
    const [status, right] = options.find(([l, r]) => l.length + r.length + (l ? 1 : 0) <= size.cols) ?? options[3];
    const head = status + ' '.repeat(Math.max(status ? 1 : 0, size.cols - status.length - right.length)) + right;
    if (/^[0-9]+$/.test(message.text) && message.text.length * 2 <= size.cols) {
      paint([head.slice(0, size.cols)], { text: message.text, row: 2 });
    } else {
      const body = wrap(message.text, size.cols);
      const room = size.rows;
      const shown = body.length > room ? [...body.slice(0, room - 1), body[room - 1].slice(0, size.cols - 1) + '>'] : body;
      paint([head.slice(0, size.cols), ...shown]);
    }
    said.textContent = `Message ${current + 1} of ${MESSAGES.length}, ${message.time}: ${message.text}`;
    log.querySelectorAll('button').forEach((button, k) => button.setAttribute('aria-current', String(k === current)));
  }

  function board(w: number, h: number) {
    const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const random = seeded(w * 7 + h);
    let traces = '';
    for (let k = 0; k < w * 0.8; k++) {
      let x = Math.floor(random() * w), y = Math.floor(random() * h);
      traces += `M${x + 0.5} ${y + 0.5}`;
      for (let s = 0; s < 4; s++) {
        if (random() < 0.5) x = Math.max(0, Math.min(w - 1, x + Math.round((random() - 0.5) * 8))); else y = Math.max(0, Math.min(h - 1, y + Math.round((random() - 0.5) * 6)));
        traces += ` L${x + 0.5} ${y + 0.5}`;
      }
    }
    let parts = `<rect width="${w}" height="${h}" fill="#1f5a3c"/><path d="${traces}" fill="none" stroke="#c9a54a" stroke-width="0.12" opacity="0.7"/>`;
    const chip = (x: number, y: number, cw: number, ch: number) => {
      let legs = '';
      for (let i = 0.5; i < cw; i += 0.5) legs += `M${x + i} ${y - 0.25} v0.25 M${x + i} ${y + ch} v0.25 `;
      return `<path d="${legs}" stroke="#d8d8d0" stroke-width="0.12"/><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#16181a"/>`;
    };
    parts += chip(w - 9, h - 6, 4, 2) + chip(w - 14, h - 5, 3, 2) + chip(3, h - 5, 5, 2);
    parts += `<rect x="${w - 4}" y="2" width="2" height="1" rx="0.5" fill="#c0c3c6"/>`;
    parts += `<circle cx="${w - 4}" cy="${h - 3}" r="1.6" fill="#b8bcc0" stroke="#7d8287" stroke-width="0.12"/><text x="${w - 4}" y="${h - 2.75}" class="pager-cell">CR2032</text>`;
    parts += `<rect x="2" y="2" width="1" height="2" fill="#2c2c2c"/><circle cx="2.5" cy="${h - 2}" r="0.7" fill="#1a1a1a"/>`;
    return parts;
  }

  onSquares(({ across, down, narrow }) => {
    const deviceW = narrow ? across : Math.min(48, across - 30);
    const m = narrow ? 2 : 4;
    const lcdW = narrow ? deviceW - 1 : deviceW - 8;
    const cols = Math.floor((lcdW - m / 2) / 1.5);
    const rows = narrow ? 7 : 6;
    const lcdH = (2 * m + 8 * (rows + 1)) / 4;
    size = { cols, rows, w: cols * 1.5 + m / 2, h: lcdH, m };
    const deviceH = lcdH + 11;
    const root = document.documentElement;
    root.style.setProperty('--dev-w', String(deviceW));
    root.style.setProperty('--dev-h', String(deviceH));
    root.style.setProperty('--lcd-w', String(size.w));
    root.style.setProperty('--lcd-h', String(lcdH));
    if (!narrow) {
      const top = Math.max(2, Math.floor((down - deviceH) / 2));
      device.style.gridColumn = `3 / span ${deviceW}`;
      device.style.gridRow = `${top} / span ${deviceH}`;
      how.style.gridColumn = `3 / span ${deviceW}`;
      how.style.gridRow = `${top + deviceH + 1} / span 1`;
    } else {
      device.style.gridColumn = device.style.gridRow = how.style.gridColumn = how.style.gridRow = '';
    }
    pcb.setAttribute('viewBox', `0 0 ${deviceW} ${deviceH}`);
    pcb.innerHTML = board(deviceW, deviceH);
    if (opened) show(current);
  });

  const step = (by: number) => { opened = true; show(current + by); };
  $('key-prev').addEventListener('click', () => step(-1));
  $('key-next').addEventListener('click', () => step(1));
  $('key-read').addEventListener('click', () => { opened = true; show(current); device.classList.remove('pager-new'); });
  device.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); step(1); }
  });
  log.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-index]');
    if (button) { opened = true; device.classList.remove('pager-new'); show(Number(button.dataset.index)); }
  });

  if (reducedMotion()) { opened = true; show(current); }
  else {
    device.classList.add('pager-new');
    paint(['', ...wrap('  NEW PAGE', size.cols), '', '']);
    window.setTimeout(() => { if (!opened) { opened = true; show(current); } }, 1800);
    window.setTimeout(() => device.classList.remove('pager-new'), 2400);
  }
  void led;
