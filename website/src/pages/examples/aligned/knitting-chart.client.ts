  import { onSquares } from '../../../lib/aligned-study';

  const COLOUR: Record<string, string> = { '.': '#fbfaf6', r: '#a8322d', i: '#2d3f6c', p: '#5b3f2f', y: '#d49b2a', m: '#6c7d3b' };
  const SYMBOL: Record<string, string> = { r: '×', i: '•', p: '▴', y: '○', m: '/' };
  const REPEAT = 24;

  const star = (() => {
    const rows: string[] = [];
    for (let dy = -7; dy <= 7; dy++) {
      let row = '';
      for (let dx = -12; dx <= 11; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy), d = ax + ay, m = Math.max(ax, ay);
        let c = '.';
        if (d <= 1) c = 'y';
        else if (d <= 9 && m <= 6 && ax !== ay && ax !== 0 && ay !== 0) c = 'r';
        else if ((ax === 0 && ay >= 2 && ay <= 7) || (ay === 0 && ax >= 2 && ax <= 7)) c = d >= 6 ? 'r' : '.';
        row += c;
      }
      rows.push(row);
    }
    return rows;
  })();
  const BANDS: { name: string; rows: string[] }[] = [
    { name: 'Border, peat', rows: ['p'] },
    { name: 'Crosses, madder', rows: ['.r..', 'rrr.', '.r..'] },
    { name: 'Plain', rows: ['.'] },
    { name: 'Waves, indigo', rows: ['i.......', '.i.....i', '..i...i.', '...i.i..', '....i...'] },
    { name: 'Plain', rows: ['.'] },
    { name: 'Birds, peat with mustard beaks', rows: ['............', '........pp..', '.......p.ppy', '.pp...pppp..', '..pppppppp..', '...pppppp...', '.....p.p....', '............'] },
    { name: 'Plain', rows: ['.'] },
    { name: 'Star, madder and mustard', rows: star },
    { name: 'Plain', rows: ['.'] },
    { name: 'Lice, moss', rows: ['m...', '....', '..m.', '....'] },
    { name: 'Border, peat', rows: ['p'] },
  ];

  const svg = document.getElementById('chart') as unknown as SVGSVGElement;
  const wrap = document.getElementById('wrap') as HTMLElement;
  const magnet = document.getElementById('magnet') as HTMLElement;
  const current = document.getElementById('current') as HTMLElement;
  const out = document.getElementById('round') as HTMLOutputElement;
  const bandLabel = document.getElementById('band') as HTMLElement;
  const left = document.getElementById('numsLeft') as HTMLElement;
  const right = document.getElementById('numsRight') as HTMLElement;
  const bottom = document.getElementById('numsBottom') as HTMLElement;

  let rounds = 0;
  let names: string[] = [];
  let round = 17;
  try { round = Number(localStorage.getItem('knitting-chart-round')) || 17; } catch {}

  const show = () => {
    round = Math.max(1, Math.min(rounds, round));
    out.textContent = String(round);
    bandLabel.textContent = `${names[round - 1] ?? ''}, round ${round} of ${rounds}`;
    const top = rounds - round;
    current.style.top = `calc(${top} * var(--u))`;
    magnet.style.top = `calc(${Math.max(0, top - 2)} * var(--u))`;
    magnet.style.height = `calc(${Math.min(2, top)} * var(--u))`;
    try { localStorage.setItem('knitting-chart-round', String(round)); } catch {}
  };

  onSquares(({ across, down, narrow }) => {
    const wide = narrow ? across - 4 : across - 19;
    rounds = narrow ? 44 : down - 4;
    const root = document.documentElement.style;
    root.setProperty('--sts', String(wide));
    root.setProperty('--rounds', String(rounds));
    root.setProperty('--after', String(rounds + 4));
    root.setProperty('--after2', String(rounds + 5));

    const rows: { row: string; name: string }[] = [];
    let b = 0;
    while (true) {
      const band = BANDS[b % BANDS.length];
      if (rows.length + band.rows.length > rounds) break;
      [...band.rows].reverse().forEach(row => rows.push({ row, name: band.name }));
      b++;
    }
    while (rows.length < rounds) rows.push({ row: rows.length === rounds - 1 ? 'p' : '.', name: rows.length === rounds - 1 ? 'Border, peat' : 'Plain' });
    names = rows.map(r => r.name);

    let cells = '';
    let marks = '';
    for (let y = 0; y < rounds; y++) {
      const { row } = rows[rounds - 1 - y];
      for (let x = 0; x < wide; x++) {
        const stitch = wide - 1 - x;
        const k = row[(row.length - 1 - (stitch % row.length) + row.length) % row.length];
        if (k !== '.') {
          cells += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLOUR[k]}"/>`;
          marks += `<text x="${x + 0.5}" y="${y + 0.72}">${SYMBOL[k]}</text>`;
        }
      }
    }
    let grid = '';
    for (let x = 0; x <= wide; x++) grid += `<path d="M${x} 0V${rounds}" class="${(wide - x) % 10 === 0 ? 'ten' : ''}"/>`;
    for (let y = 0; y <= rounds; y++) grid += `<path d="M0 ${y}H${wide}" class="${(rounds - y) % 10 === 0 ? 'ten' : ''}"/>`;
    const box = Math.min(REPEAT, wide);
    svg.setAttribute('viewBox', `0 0 ${wide} ${rounds}`);
    svg.innerHTML = `<rect width="${wide}" height="${rounds}" fill="${COLOUR['.']}"/>${cells}<g class="marks">${marks}</g><g class="lines">${grid}</g><rect class="repeat" x="${wide - box + 0.06}" y="0.06" width="${box - 0.12}" height="${rounds - 0.12}"/>`;

    left.innerHTML = rows.map((_, i) => `<span>${(rounds - i) % 2 === 0 ? rounds - i : ''}</span>`).join('');
    right.innerHTML = rows.map((_, i) => `<span>${(rounds - i) % 2 === 1 ? rounds - i : ''}</span>`).join('');
    bottom.innerHTML = Array.from({ length: wide }, (_, x) => { const n = wide - x; return `<span>${n % 5 === 0 || n === 1 ? n : ''}</span>`; }).join('');
    show();
  });

  const step = (by: number) => { round += by; show(); };
  document.getElementById('less')!.addEventListener('click', () => step(-1));
  document.getElementById('more')!.addEventListener('click', () => step(1));
  wrap.addEventListener('keydown', event => {
    const by = event.key === 'ArrowUp' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowDown' || event.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    step(by);
  });
  wrap.addEventListener('click', event => {
    const box = wrap.getBoundingClientRect();
    const unit = box.height / rounds;
    round = rounds - Math.floor((event.clientY - box.top) / unit);
    show();
  });
