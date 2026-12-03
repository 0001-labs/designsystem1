  import { onSquares } from '../../../lib/aligned-study';

  type P = [number, number];
  const RUNS: Record<string, { grade: string; points: P[]; label: number; name: string }> = {
    meadow: { grade: 'green', name: 'Picture Book Meadow', label: 1, points: [[0.83, 0.6], [0.9, 0.72], [0.84, 0.83], [0.9, 0.94]] },
    cookery: { grade: 'green', name: 'Cookery Traverse', label: 2, points: [[0.56, 0.15], [0.74, 0.3], [0.66, 0.45], [0.78, 0.62], [0.7, 0.8], [0.66, 0.94]] },
    travel: { grade: 'blue', name: 'Travel Bowl', label: 2, points: [[0.55, 0.15], [0.47, 0.34], [0.52, 0.54], [0.45, 0.76], [0.5, 0.94]] },
    history: { grade: 'blue', name: 'History Glade', label: 2, points: [[0.26, 0.32], [0.31, 0.5], [0.24, 0.7], [0.3, 0.94]] },
    crime: { grade: 'black', name: 'Crime Chute', label: 1, points: [[0.56, 0.15], [0.61, 0.38], [0.57, 0.62], [0.6, 0.94]] },
    scifi: { grade: 'black', name: 'Science Fiction Moguls', label: 2, points: [[0.74, 0.3], [0.86, 0.42], [0.8, 0.52]] },
    philosophy: { grade: 'double', name: 'Philosophy Face', label: 1, points: [[0.54, 0.15], [0.39, 0.3], [0.37, 0.52], [0.4, 0.94]] },
    poetry: { grade: 'double', name: 'Poetry Couloir', label: 1, points: [[0.25, 0.32], [0.13, 0.5], [0.16, 0.7], [0.12, 0.94]] },
  };
  const LIFTS: { name: string; from: P; to: P }[] = [
    { name: 'Stairwell Gondola', from: [0.52, 0.96], to: [0.555, 0.15] },
    { name: 'Poetry Chair', from: [0.2, 0.96], to: [0.255, 0.32] },
    { name: 'Pushchair Drag', from: [0.95, 0.96], to: [0.84, 0.6] },
  ];
  const COLOUR: Record<string, string> = { green: '#1f9a4c', blue: '#1660c8', black: '#141414', double: '#141414' };

  const svg = document.getElementById('map') as unknown as SVGSVGElement;
  const runs = document.getElementById('runs')!;

  onSquares(({ across, down, narrow }) => {
    const W = narrow ? across - 2 : across - 33;
    const H = narrow ? 18 : down - 3;
    const snap = ([x, y]: P): P => [Math.round(x * W), Math.round(y * H)];
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.parentElement!.style.setProperty('--map-w', String(W));
    svg.parentElement!.style.setProperty('--map-h', String(H));

    const ridge: P[] = [[0, 0.62], [0.08, 0.5], [0.16, 0.4], [0.255, 0.3], [0.32, 0.34], [0.4, 0.24], [0.48, 0.18], [0.555, 0.12], [0.62, 0.2], [0.7, 0.24], [0.78, 0.3], [0.86, 0.36], [0.93, 0.48], [1, 0.56]];
    const sky = ridge.map(snap);
    const mountain = `M 0 ${H} ` + sky.map(([x, y]) => `L ${x} ${y}`).join(' ') + ` L ${W} ${H} Z`;
    const FACES: P[][] = [
      [[0.555, 0.12], [0.62, 0.2], [0.7, 0.24], [0.66, 0.36], [0.6, 0.5], [0.58, 0.3]],
      [[0.255, 0.3], [0.32, 0.34], [0.31, 0.46], [0.28, 0.58], [0.27, 0.42]],
      [[0.4, 0.24], [0.48, 0.18], [0.45, 0.28], [0.43, 0.4]],
      [[0.78, 0.3], [0.86, 0.36], [0.93, 0.48], [0.9, 0.6], [0.84, 0.5]],
      [[0.08, 0.5], [0.16, 0.4], [0.12, 0.56], [0.06, 0.68]],
    ];
    const shade = FACES.map(face => `<path d="M ${face.map(snap).map(p => p.join(' ')).join(' L ')} Z" fill="#c9d6e3"/>`).join('');
    let stars = '';
    for (let x = 1; x < W; x++) for (let y = 1; y < Math.round(H * 0.6); y++) stars += `M ${x} ${y} h 0.001 `;
    const near = (x: number, y: number) => Object.values(RUNS).concat(LIFTS.map(l => ({ grade: '', name: '', label: 0, points: [l.from, l.to] }))).some(run => {
      const pts = run.points.map(snap);
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
        if (Math.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay))) < 0.8) return true;
      }
      return false;
    });
    let trees = '';
    const line = Math.round(H * 0.74);
    for (let x = 1; x < W - 1; x += 2) {
      for (let y = line + ((x * 7) % 2); y < H - 1; y += 2) {
        if ((x * 13 + y * 5) % 4 === 0 || near(x, y) || Math.abs(x - Math.round(W * 0.52)) < 5 && y > H - 5) continue;
        trees += `<path d="M ${x} ${y - 1} L ${x + 0.5} ${y + 0.2} L ${x - 0.5} ${y + 0.2} Z" />`;
      }
    }

    let pistes = '';
    let labels = '';
    for (const [id, run] of Object.entries(RUNS)) {
      const pts = run.points.map(snap);
      const d = 'M ' + pts.map(p => p.join(' ')).join(' L ');
      const dash = run.grade === 'double' ? ' stroke-dasharray="0.6 0.3"' : '';
      pistes += `<g class="ski-piste" data-run="${id}"><path d="${d}" class="ski-halo"/><path d="${d}" stroke="${COLOUR[run.grade]}"${dash}/></g>`;
      const [a, b] = [pts[run.label - 1], pts[run.label]];
      const mx = Math.round((a[0] + b[0]) / 2), my = Math.round((a[1] + b[1]) / 2);
      const right = mx > W * 0.66;
      labels += `<text class="ski-label" data-run="${id}" x="${right ? mx - 0.7 : mx + 0.7}" y="${my + 0.25}" text-anchor="${right ? 'end' : 'start'}">${run.name}</text>`;
    }

    let lifts = '';
    for (const lift of LIFTS) {
      const [x1, y1] = snap(lift.from), [x2, y2] = snap(lift.to);
      const len = Math.hypot(x2 - x1, y2 - y1);
      const nx = (y1 - y2) / len * 0.35, ny = (x2 - x1) / len * 0.35;
      let towers = '';
      const count = Math.max(2, Math.floor(len / 3));
      for (let t = 1; t < count; t++) {
        const tx = x1 + ((x2 - x1) * t) / count, ty = y1 + ((y2 - y1) * t) / count;
        towers += `M ${tx - nx} ${ty - ny} L ${tx + nx} ${ty + ny} `;
      }
      lifts += `<g class="ski-lift"><path d="M ${x1} ${y1} L ${x2} ${y2} ${towers}"/><rect x="${x1 - 0.5}" y="${y1 - 0.5}" width="1" height="1"/><rect x="${x2 - 0.5}" y="${y2 - 0.5}" width="1" height="1"/></g>`;
    }
    const [px, py] = sky[7];
    const [lx] = snap([0.52, 0.96]);
    svg.innerHTML = `
      <path d="${stars}" stroke="#3c5a8c" stroke-width="0.12" stroke-linecap="round"/>
      <path d="${mountain}" fill="#f4f8fb"/>${shade}
      <g fill="#24543a">${trees}</g>
      <g class="ski-pistes">${pistes}</g>
      <g>${lifts}</g>
      <g>${labels}</g>
      <text class="ski-peak" x="${px}" y="${py - 0.8}" text-anchor="middle">Top Shelf, 2,140 m</text>
      <rect x="${lx - 3}" y="${H - 2}" width="6" height="2" fill="#8a3b22"/>
      <path d="M ${lx - 3.5} ${H - 2} L ${lx} ${H - 3.5} L ${lx + 3.5} ${H - 2} Z" fill="#5c2615"/>
      <text class="ski-lodge" x="${lx}" y="${H - 0.65}" text-anchor="middle">The till</text>`;
  });

  const main = document.querySelector<HTMLElement>('.ski')!;
  const show = (id: string | null) => {
    main.toggleAttribute('data-picking', !!id);
    main.querySelectorAll<Element>('[data-run]').forEach(el => el.classList.toggle('ski-on', el.getAttribute('data-run') === id));
  };
  runs.querySelectorAll<HTMLButtonElement>('.ski-run').forEach(button => {
    const id = button.dataset.run!;
    button.addEventListener('pointerenter', () => show(id));
    button.addEventListener('pointerleave', () => show(null));
    button.addEventListener('focus', () => show(id));
    button.addEventListener('blur', () => show(null));
  });
  svg.addEventListener('pointerover', event => {
    const g = (event.target as Element).closest('[data-run]');
    show(g ? g.getAttribute('data-run') : null);
  });
  svg.addEventListener('pointerleave', () => show(null));
