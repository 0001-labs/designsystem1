  import { onSquares } from '../../../lib/aligned-study';

  /** The letter board, twelve letters a row, as the night man set it out. */
  const BOARD = [
    "TONIGHT'S", 'RATES', '',
    'GEESE   4.00', 'SWANS   9.50', ' PAIRS ONLY', 'CRANES  6.00', 'DUCKS   2.25', 'GOSLING FREE', '',
    'NO HERONS', 'HEATED POND', 'COLOR TV', 'CHECKOUT AT', 'FIRST LIGHT',
  ];
  const BOARD_WIDTH = 12;

  const stage = document.getElementById('motel')!;
  const scene = document.getElementById('motel-scene') as unknown as SVGSVGElement;
  const board = document.getElementById('motel-board')!;
  const lines = document.getElementById('motel-lines')!;
  const vacancy = document.getElementById('motel-vac') as HTMLButtonElement;

  // The board's letters: one per square, a few of them pushed on a little crooked.
  lines.innerHTML = BOARD.map((line, row) => {
    const letters = line.padEnd(BOARD_WIDTH, ' ').split('').map((ch, col) => {
      const wobble = ((row * 7 + col * 13) % 11) - 5;
      const tilt = Math.abs(wobble) > 3 ? ` style="--tilt:${wobble * 0.7}deg"` : '';
      return `<span${tilt}>${ch === ' ' ? '' : ch}</span>`;
    }).join('');
    return `<li aria-label="${line.trim() || 'blank'}">${letters}</li>`;
  }).join('');

  /** A small seeded random, so the stars stay where they were on every resize. */
  function seeded(seed: number) {
    return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  }

  vacancy.addEventListener('click', () => {
    const full = !stage.hasAttribute('data-full');
    stage.toggleAttribute('data-full', full);
    vacancy.setAttribute('aria-pressed', String(full));
    vacancy.textContent = full ? 'Put the NO out' : 'Light the NO';
  });

  onSquares(({ across, down, narrow }) => {
    const wide = across;
    const high = narrow ? 22 : down;
    const ground = high - 4;
    scene.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    scene.style.gridRow = `1 / span ${high}`;

    // The sign: a panel as wide as the room beside the board allows.
    const boardLeft = narrow ? wide : wide - 16;
    const pw = narrow ? 12 : Math.max(16, Math.min(30, boardLeft - 22));
    const px = narrow ? 1 : 3;
    const py = narrow ? 3 : 3;
    const ph = narrow ? 8 : Math.round(pw * 0.42);
    const vf = narrow ? 0.85 : 1.7;
    const pole = px + Math.round(pw * 0.35);
    const vy = py + ph + 1;
    const vx = narrow ? px + 1 : px + 2;
    const vw = narrow ? pw - 2 : pw - 4;
    const cx = px + pw / 2;

    const random = seeded(41);
    const stars: string[] = [];
    for (let i = 0; i < (wide * ground) / 14; i++) {
      const x = Math.floor(random() * wide);
      const y = Math.floor(random() * (ground - 2));
      const r = 0.04 + random() * 0.08;
      stars.push(`<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" opacity="${(0.35 + random() * 0.6).toFixed(2)}" />`);
    }

    // Geese going over, in a V, between the sign and the board.
    const gx = narrow ? 9 : Math.round(px + pw + (boardLeft - px - pw) / 2);
    const gy = narrow ? 1 : 3;
    const geese = [[0, 0], [-1.2, 0.8], [-2.4, 1.6], [-3.6, 2.4], [1.2, 0.8], [2.4, 1.6], [3.4, 2.5]]
      .slice(0, narrow ? 5 : 7)
      .map(([dx, dy]) => `<path d="M ${gx + dx - 0.45} ${gy + dy + 0.18} Q ${gx + dx - 0.2} ${gy + dy - 0.05} ${gx + dx} ${gy + dy + 0.12} Q ${gx + dx + 0.2} ${gy + dy - 0.05} ${gx + dx + 0.45} ${gy + dy + 0.18}" />`).join('');

    // The arrow of bulbs, from the panel to the office, when there is room for both.
    const arrowX = px + pw + 4;
    const roomForArrow = !narrow && arrowX + 8 < boardLeft - 1;
    const head = ground - 9;
    let arrow = '';
    if (roomForArrow) {
      const ay = py + Math.round(ph / 2);
      const bulbs: number[][] = [];
      for (let x = px + pw + 1; x <= arrowX; x++) bulbs.push([x, ay]);
      for (let y = ay + 1; y <= head; y++) bulbs.push([arrowX, y]);
      const headBulbs = [[arrowX - 2, head], [arrowX - 1, head + 1], [arrowX, head + 3], [arrowX + 1, head + 1], [arrowX + 2, head], [arrowX, head + 2]];
      arrow = `
        <path class="arrow-body" d="M ${px + pw} ${ay} H ${arrowX} V ${head}" />
        <path class="arrow-body" d="M ${arrowX - 2.6} ${head - 0.4} H ${arrowX + 2.6} L ${arrowX} ${head + 3.6} Z" stroke-width="0" />
        <g class="bulbs">${[...bulbs, ...headBulbs].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.24" />`).join('')}</g>
        <g class="office">
          <rect class="building" x="${arrowX - 7}" y="${ground - 6}" width="14" height="6" />
          <rect class="eave" x="${arrowX - 8}" y="${ground - 6}" width="16" height="0.5" />
          <rect class="window" x="${arrowX - 6}" y="${ground - 4}" width="5" height="2" />
          <rect class="blind" x="${arrowX - 6}" y="${ground - 4}" width="5" height="0.6" />
          <rect class="door" x="${arrowX + 2}" y="${ground - 4}" width="2" height="4" />
          <text class="neon cyan" x="${arrowX + 3}" y="${ground - 4.6}" font-size="0.9" text-anchor="middle">OFFICE</text>
        </g>`;
    }

    // Parking bays under the board, a stripe every four squares.
    const bays: string[] = [];
    const baysFrom = roomForArrow ? arrowX + 10 : narrow ? wide : px + pw + 4;
    for (let x = baysFrom; x <= wide - 2; x += 4) bays.push(`<rect x="${x}" y="${ground + 1}" width="0.16" height="2" />`);

    const legs = narrow ? '' : `
      <rect class="leg" x="${boardLeft + 3}" y="${3 + BOARD.length + 2}" width="0.4" height="${ground - 5 - BOARD.length}" />
      <rect class="leg" x="${boardLeft + 10.6}" y="${3 + BOARD.length + 2}" width="0.4" height="${ground - 5 - BOARD.length}" />`;

    const burst = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const r1 = 0.6, r2 = i % 2 ? 1.6 : 2.6;
      const bx = px + pw - 2, by = py - 0.5;
      return `M ${(bx + Math.cos(a) * r1).toFixed(2)} ${(by + Math.sin(a) * r1).toFixed(2)} L ${(bx + Math.cos(a) * r2).toFixed(2)} ${(by + Math.sin(a) * r2).toFixed(2)}`;
    }).join(' ');

    scene.innerHTML = `
      <defs>
        <linearGradient id="motel-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0b0f2c" />
          <stop offset="0.7" stop-color="#16244a" />
          <stop offset="1" stop-color="#2c4a63" />
        </linearGradient>
        <filter id="motel-glow" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.18" result="near" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.7" result="far" />
          <feMerge><feMergeNode in="far" /><feMergeNode in="near" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="${wide}" height="${ground}" fill="url(#motel-sky)" />
      <g class="stars">${stars.join('')}</g>
      <g class="geese">${geese}</g>
      <rect class="asphalt" y="${ground}" width="${wide}" height="${high - ground}" />
      <rect class="kerb" y="${ground}" width="${wide}" height="0.3" />
      <g class="bays">${bays.join('')}</g>
      ${legs}
      <rect class="pole" x="${pole}" y="${vy + 3}" width="2" height="${ground - vy - 3}" />
      <rect class="pole" x="${pole}" y="${py + ph}" width="2" height="1" />
      ${arrow}
      <path class="neon yellow" d="${burst}" fill="none" stroke-width="0.16" stroke-linecap="round" />
      <rect class="panel" x="${px}" y="${py}" width="${pw}" height="${ph}" rx="0.5" />
      <rect class="tube cyan" x="${px + 0.8}" y="${py + 0.8}" width="${pw - 1.6}" height="${ph - 1.6}" rx="0.7" />
      <text class="neon pink script" x="${cx}" y="${py + ph * 0.55}" font-size="${(pw * 0.27).toFixed(2)}" text-anchor="middle">Flyway</text>
      <text class="neon cyan block" x="${cx}" y="${py + ph - 1.4}" font-size="${(pw * 0.058).toFixed(2)}" text-anchor="middle" letter-spacing="0.3">MOTOR COURT</text>
      <rect class="vbox" x="${vx}" y="${vy}" width="${vw}" height="3" />
      <text class="no" x="${vx + 1}" y="${vy + 1.5 + vf * 0.36}" font-size="${vf}">NO</text>
      <text class="neon red block vac" x="${vx + vw - 1}" y="${vy + 1.5 + vf * 0.36}" font-size="${vf}" text-anchor="end" letter-spacing="0.12">VACANCY</text>
    `;

    // The button lies over the VACANCY box; the board stands on the right.
    vacancy.style.gridColumn = `${vx + 1} / span ${vw}`;
    vacancy.style.gridRow = `${vy + 1} / span 3`;
    if (!narrow) {
      board.style.gridColumn = `${boardLeft + 1} / span 14`;
      board.style.gridRow = `3 / span ${BOARD.length + 2}`;
    } else {
      board.style.gridColumn = '';
      board.style.gridRow = '';
    }
  });
