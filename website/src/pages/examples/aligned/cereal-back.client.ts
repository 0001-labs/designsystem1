  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const mazeBox = document.getElementById('maze')!;
  const svg = document.getElementById('maze-svg') as unknown as SVGSVGElement;
  const status = document.getElementById('maze-status')!;

  type Maze = { cols: number; rows: number; right: boolean[][]; down: boolean[][] };
  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function build(cols: number, rows: number, seed: number): Maze {
    const random = seeded(seed);
    const right = Array.from({ length: rows }, () => Array(cols).fill(true));
    const down = Array.from({ length: rows }, () => Array(cols).fill(true));
    const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
    const stack: [number, number][] = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) {
      const [r, c] = stack[stack.length - 1];
      const next = ([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]] as [number, number][]).filter(([rr, cc]) => rr >= 0 && cc >= 0 && rr < rows && cc < cols && !seen[rr][cc]);
      if (!next.length) { stack.pop(); continue; }
      const [rr, cc] = next[Math.floor(random() * next.length)];
      if (rr === r) right[r][Math.min(c, cc)] = false; else down[Math.min(r, rr)][c] = false;
      seen[rr][cc] = true;
      stack.push([rr, cc]);
    }
    return { cols, rows, right, down };
  }

  let maze: Maze = build(4, 4, 1);
  let at = { r: 0, c: 0 };
  let trail: { r: number; c: number }[] = [];
  let won = false;

  const HEAD = `<g class="cereal-token-head"><rect x="-0.7" y="-0.7" width="1.4" height="1.4" rx="0.25" fill="#f6a623" stroke="#1f3fbf" stroke-width="0.12"/><circle cx="-0.28" cy="-0.1" r="0.22" fill="#fff"/><circle cx="0.28" cy="-0.1" r="0.22" fill="#fff"/><circle cx="-0.22" cy="-0.06" r="0.1" fill="#1f3fbf"/><circle cx="0.34" cy="-0.06" r="0.1" fill="#1f3fbf"/><path d="M-0.3 0.25 Q0 0.5 0.3 0.25" stroke="#1f3fbf" stroke-width="0.08" fill="none"/><path d="M-0.72 -0.42 Q0 -0.68 0.72 -0.42" stroke="#ee2a24" stroke-width="0.18" fill="none"/></g>`;

  function draw() {
    const { cols, rows, right, down } = maze;
    const W = cols * 2, H = rows * 2;
    svg.setAttribute('viewBox', `-0.25 -0.25 ${W + 0.5} ${H + 0.5}`);
    let walls = '';
    walls += `M2 0 H${W} V${H - 2} M${W - 2} ${H} H0 V0 `;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (right[r][c] && c < cols - 1) walls += `M${(c + 1) * 2} ${r * 2} V${(r + 1) * 2} `;
      if (down[r][c] && r < rows - 1) walls += `M${c * 2} ${(r + 1) * 2} H${(c + 1) * 2} `;
    }
    const path = trail.map(p => `${p.c * 2 + 1} ${p.r * 2 + 1}`).join(' L ');
    const bowl = `<g transform="translate(${W - 1} ${H - 1})"><path d="M-0.85 -0.2 H0.85 Q0.8 0.75 0 0.8 Q-0.8 0.75 -0.85 -0.2 Z" fill="#ee2a24"/><ellipse cx="0" cy="-0.2" rx="0.85" ry="0.22" fill="#fff"/><rect x="-0.5" y="-0.42" width="0.3" height="0.3" fill="#f6a623" transform="rotate(12 -0.35 -0.27)"/><rect x="0.1" y="-0.45" width="0.3" height="0.3" fill="#f6a623" transform="rotate(-18 0.25 -0.3)"/></g>`;
    svg.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`
      + `<path d="M ${path}" class="cereal-trail"/>`
      + bowl
      + `<path d="${walls}" class="cereal-walls"/>`
      + `<g class="cereal-me${won ? ' cereal-won' : ''}" transform="translate(${at.c * 2 + 1} ${at.r * 2 + 1})">${HEAD}</g>`;
  }

  function move(dir: string) {
    if (won) return;
    const { r, c } = at;
    const open = dir === 'up' ? r > 0 && !maze.down[r - 1][c]
      : dir === 'down' ? r < maze.rows - 1 && !maze.down[r][c]
      : dir === 'left' ? c > 0 && !maze.right[r][c - 1]
      : c < maze.cols - 1 && !maze.right[r][c];
    if (!open) return;
    at = { r: r + (dir === 'down' ? 1 : dir === 'up' ? -1 : 0), c: c + (dir === 'right' ? 1 : dir === 'left' ? -1 : 0) };
    const previous = trail[trail.length - 2];
    if (previous && previous.r === at.r && previous.c === at.c) trail.pop(); else trail.push({ ...at });
    if (at.r === maze.rows - 1 && at.c === maze.cols - 1) {
      won = true;
      status.textContent = `Home in ${trail.length - 1} steps! Captain Corner is back in his bowl.`;
      if (!reducedMotion()) mazeBox.classList.add('cereal-celebrate');
    }
    draw();
  }

  const KEYS: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  mazeBox.addEventListener('keydown', event => {
    const dir = KEYS[event.key];
    if (!dir) return;
    event.preventDefault();
    move(dir);
  });
  document.querySelectorAll<HTMLButtonElement>('.cereal-pad button').forEach(button => button.addEventListener('click', () => move(button.dataset.dir!)));

  onSquares(({ across, down, narrow }) => {
    document.documentElement.toggleAttribute('data-tall', down >= 43);
    const wide = narrow ? across - 2 : across - 30;
    const high = narrow ? 16 : down - 9;
    const cols = Math.max(4, Math.floor(wide / 2));
    const rows = Math.max(4, Math.floor(high / 2));
    document.documentElement.style.setProperty('--maze-w', String(cols * 2));
    document.documentElement.style.setProperty('--maze-h', String(rows * 2));
    if (cols !== maze.cols || rows !== maze.rows) {
      maze = build(cols, rows, cols * 97 + rows * 13);
      at = { r: 0, c: 0 };
      trail = [{ r: 0, c: 0 }];
      won = false;
      status.textContent = '';
      mazeBox.classList.remove('cereal-celebrate');
    }
    draw();
  });
