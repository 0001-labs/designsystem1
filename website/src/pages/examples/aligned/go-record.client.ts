  import { onSquares } from '../../../lib/aligned-study';

  const MOVES: [number, number][] = [
    [16, 4], [4, 16], [16, 16], [4, 4], [17, 10], [14, 17], [12, 17], [17, 17], [17, 16], [16, 17],
    [15, 16], [18, 16], [18, 15], [14, 3], [11, 3], [17, 3], [16, 3], [17, 4], [17, 5], [18, 5],
    [18, 6], [15, 3], [3, 14], [3, 10], [3, 17], [4, 17], [3, 16], [4, 15], [10, 10], [10, 4],
    [12, 5], [7, 4], [17, 13], [9, 16], [14, 10], [6, 12], [8, 8], [14, 7], [12, 8], [15, 8],
    [16, 7],
  ];
  const LETTERS = 'ABCDEFGHJKLMNOPQRST';
  const name = ([x, y]: [number, number]) => `${LETTERS[x - 1]}${20 - y}`;

  const board = document.getElementById('board') as HTMLElement;
  const svg = document.getElementById('boardSvg') as unknown as SVGSVGElement;
  const readout = document.getElementById('readout') as HTMLOutputElement;
  const items = [...document.querySelectorAll<HTMLLIElement>('#comments li')];
  const root = document.documentElement;

  let n = MOVES.length;
  let pitch = 2;
  let margin = 1;

  const stone = (cx: number, cy: number, r: number, colour: 'b' | 'w', label: string, last: boolean, size: number) => {
    const fill = colour === 'b' ? 'url(#grB)' : 'url(#grW)';
    const ink = last ? (colour === 'b' ? '#f3c96f' : '#9a2e14') : colour === 'b' ? '#f4efe4' : '#1d1a17';
    const fs = label.length > 1 ? size * 0.42 : size * 0.5;
    return `<circle cx="${cx + r * 0.08}" cy="${cy + r * 0.12}" r="${r}" fill="rgba(60,30,0,.35)"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${colour === 'w' ? ' stroke="#8f8676" stroke-width="0.02"' : ''}/>`
      + (label ? `<text x="${cx}" y="${cy}" fill="${ink}" font-size="${fs}"${last ? ' font-weight="700"' : ''}>${label}</text>` : '');
  };

  const defs = `<defs>
    <radialGradient id="grB" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".35" stop-color="#222"/><stop offset="1" stop-color="#050505"/></radialGradient>
    <radialGradient id="grW" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1eee6"/><stop offset="1" stop-color="#cfc8b9"/></radialGradient>
  </defs>`;

  const draw = () => {
    const span = 18 * pitch + 2 * margin;
    const at = (i: number) => margin + (i - 1) * pitch;
    let s = defs;
    let lines = '';
    for (let i = 1; i <= 19; i++) {
      lines += `M ${at(1)} ${at(i)} H ${at(19)} M ${at(i)} ${at(1)} V ${at(19)} `;
    }
    s += `<path d="${lines}" stroke="#3a2610" stroke-width="${pitch >= 2 ? 0.05 : 0.045 * Math.max(pitch, 1)}" fill="none"/>`;
    s += `<rect x="${at(1)}" y="${at(1)}" width="${18 * pitch}" height="${18 * pitch}" fill="none" stroke="#3a2610" stroke-width="${pitch >= 2 ? 0.1 : 0.08}"/>`;
    for (const x of [4, 10, 16]) for (const y of [4, 10, 16]) s += `<circle cx="${at(x)}" cy="${at(y)}" r="${0.09 * Math.max(pitch, 1)}" fill="#3a2610"/>`;
    const lf = Math.min(margin * 0.55, 0.5);
    let labels = '';
    for (let i = 1; i <= 19; i++) {
      labels += `<text x="${at(i)}" y="${margin / 2}">${LETTERS[i - 1]}</text><text x="${at(i)}" y="${span - margin / 2}">${LETTERS[i - 1]}</text>`;
      labels += `<text x="${margin / 2}" y="${at(i)}">${20 - i}</text><text x="${span - margin / 2}" y="${at(i)}">${20 - i}</text>`;
    }
    s += `<g class="gr-coords" font-size="${lf}">${labels}</g>`;
    let stones = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = MOVES[i];
      stones += stone(at(x), at(y), pitch * 0.48, i % 2 ? 'w' : 'b', String(i + 1), i === n - 1, pitch);
    }
    s += `<g class="gr-stones">${stones}</g>`;
    svg.innerHTML = s;
    svg.setAttribute('viewBox', `0 0 ${span} ${span}`);

    if (n === 0) readout.textContent = 'Empty board';
    else readout.innerHTML = `<span class="gr-long">Move </span><b>${n}</b><span class="gr-long"> of ${MOVES.length},</span> ${n % 2 ? 'Black' : 'White'}<span class="gr-long"> at</span> ${name(MOVES[n - 1])}`;
    let current = 0;
    items.forEach(li => { const m = Number(li.dataset.move); if (m <= n) current = Math.max(current, m); });
    items.forEach(li => {
      const m = Number(li.dataset.move);
      li.hidden = m > n;
      li.toggleAttribute('data-current', m === current);
    });
    document.querySelector('.d1')?.toggleAttribute('data-lit', current === 7);
    document.querySelector('.d2')?.toggleAttribute('data-lit', current === 38);
  };

  const go = (to: number) => { n = Math.max(0, Math.min(MOVES.length, to)); draw(); };
  document.getElementById('first')!.addEventListener('click', () => go(0));
  document.getElementById('back')!.addEventListener('click', () => go(n - 1));
  document.getElementById('next')!.addEventListener('click', () => go(n + 1));
  document.getElementById('last')!.addEventListener('click', () => go(MOVES.length));
  document.querySelectorAll<HTMLButtonElement>('.gr-jump').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.move))));
  board.addEventListener('keydown', e => {
    const to = { ArrowLeft: n - 1, ArrowRight: n + 1, Home: 0, End: MOVES.length }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });

  const diagram = (el: SVGSVGElement, edges: { right?: boolean; bottom?: boolean; top?: boolean }, given: [number, number, 'b' | 'w'][], numbered: [number, number, 'b' | 'w'][]) => {
    let s = defs.replace(/grB/g, el.id + 'B').replace(/grW/g, el.id + 'W');
    let d = '';
    for (let i = 1; i <= 8; i++) d += `M ${i - 0.5} 0.5 V 6.5 `;
    for (let j = 1; j <= 6; j++) d += `M 0 ${j - 0.5} H 9 `;
    s += `<clipPath id="${el.id}c"><rect x="${edges.right ? -1 : -1}" y="${edges.top ? 0.5 : -1}" width="${edges.right ? 9 : 11}" height="${edges.bottom ? (edges.top ? 6 : 7.5) : 9}"/></clipPath>`;
    s += `<g clip-path="url(#${el.id}c)"><path d="${d}" stroke="#3a2610" stroke-width="0.05"/></g>`;
    if (edges.right) s += `<path d="M 8.5 ${edges.top ? 0.5 : 0} V ${edges.bottom ? 6.5 : 7}" stroke="#3a2610" stroke-width="0.1"/>`;
    if (edges.bottom) s += `<path d="M 0 6.5 H ${edges.right ? 8.5 : 9}" stroke="#3a2610" stroke-width="0.1"/>`;
    for (const [x, y, c] of given) s += stone(x - 0.5, y - 0.5, 0.48, c, '', false, 1).replace(/url\(#gr/g, `url(#${el.id}`);
    numbered.forEach(([x, y, c], i) => { s += stone(x - 0.5, y - 0.5, 0.48, c, String(i + 1), false, 1).replace(/url\(#gr/g, `url(#${el.id}`); });
    el.innerHTML = s;
  };
  diagram(document.getElementById('dia1') as unknown as SVGSVGElement, { right: true, bottom: true },
    [[6, 4, 'b'], [4, 5, 'w'], [7, 1, 'b']],
    [[5, 2, 'b'], [1, 5, 'w']]);
  diagram(document.getElementById('dia2') as unknown as SVGSVGElement, { right: true },
    [[6, 1, 'b'], [4, 4, 'w'], [5, 4, 'w'], [6, 3, 'b'], [2, 5, 'b'], [7, 6, 'b']],
    [[5, 3, 'b'], [5, 2, 'w'], [4, 3, 'b'], [6, 2, 'w']]);

  onSquares(({ across, down, narrow }) => {
    if (narrow) { pitch = 0.5; margin = 1.5; }
    else if (down >= 40 && across >= 62) { pitch = 2; margin = 1; }
    else { pitch = 1; margin = 1; }
    const span = 18 * pitch + 2 * margin;
    const top = narrow ? 1 : Math.max(1, Math.floor((down - span - 1) / 2) + 1);
    root.style.setProperty('--gr-span', String(span));
    root.style.setProperty('--gr-top', String(top));
    root.style.setProperty('--gr-col', String(span + 4));
    draw();
  });
