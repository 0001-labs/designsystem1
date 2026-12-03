  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const LADDERS: [number, number][] = [[4, 25], [13, 46], [33, 49], [42, 63], [50, 69], [62, 81], [74, 92]];
  const SNAKES: [number, number][] = [[27, 5], [40, 3], [43, 18], [54, 31], [66, 45], [76, 58], [89, 53], [99, 41]];
  const DEEDS: Record<number, string> = { 4: 'Watered the office plant', 13: 'Refilled the printer', 33: 'Remembered every name', 42: 'Fixed the wifi by unplugging it', 50: 'Brought in a lemon drizzle', 62: 'Clear desk on a Friday', 74: 'Answered within the hour' };
  const SINS: Record<number, string> = { 27: 'Replied all', 40: 'Microwaved fish', 43: 'Took the last coffee, made none', 54: 'Talked for ten minutes on mute', 66: 'Booked a meeting at 16.55', 76: 'Left the stapler empty', 89: 'Called it a quick sync', 99: 'Deployed on a Friday' };
  const jumps = new Map<number, number>([...LADDERS, ...SNAKES]);

  const centre = (n: number) => {
    const fromFoot = Math.floor((n - 1) / 10);
    const along = (n - 1) % 10;
    return { x: (fromFoot % 2 === 0 ? along : 9 - along) + 0.5, y: 9 - fromFoot + 0.5 };
  };

  const ladders = LADDERS.map(([a, b]) => {
    const p = centre(a), q = centre(b);
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const nx = (-(q.y - p.y) / len) * 0.17, ny = ((q.x - p.x) / len) * 0.17;
    const rungs: string[] = [];
    for (let t = 0.3 / len; t < 1; t += 0.3 / len) {
      const x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t;
      rungs.push(`M${(x - nx).toFixed(3)} ${(y - ny).toFixed(3)}L${(x + nx).toFixed(3)} ${(y + ny).toFixed(3)}`);
    }
    return `<g class="ladder"><path class="rungs" d="${rungs.join('')}"/><path class="rail" d="M${p.x - nx} ${p.y - ny}L${q.x - nx} ${q.y - ny}M${p.x + nx} ${p.y + ny}L${q.x + nx} ${q.y + ny}"/></g>`;
  }).join('');

  const SKINS = [['#7a3db8', '#f6b81f'], ['#151515', '#e8423a'], ['#1f8a4c', '#c6e86b'], ['#d9481f', '#ffd9a0'], ['#2f5fd6', '#9fd7ff'], ['#a3195b', '#ffb3d1'], ['#4b6b1f', '#e9e27a'], ['#111d6b', '#ff8b2e']];
  const snakes = SNAKES.map(([a, b], i) => {
    const h = centre(a), t = centre(b);
    const dx = t.x - h.x, dy = t.y - h.y;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const waves = Math.max(1.5, Math.round(len / 1.6) + 0.5);
    const pts: string[] = [];
    const steps = 60;
    for (let k = 0; k <= steps; k++) {
      const s = k / steps;
      const amp = 0.32 * Math.sin(Math.PI * Math.min(1, s * 1.4));
      const w = Math.sin(s * waves * Math.PI * 2) * amp;
      pts.push(`${(h.x + dx * s + nx * w).toFixed(3)} ${(h.y + dy * s + ny * w).toFixed(3)}`);
    }
    const [skin, belly] = SKINS[i % SKINS.length];
    const ux = dx / len, uy = dy / len;
    const tongue = `M${h.x - ux * 0.18} ${h.y - uy * 0.18}l${-ux * 0.22 + nx * 0.07} ${-uy * 0.22 + ny * 0.07}M${h.x - ux * 0.18} ${h.y - uy * 0.18}l${-ux * 0.22 - nx * 0.07} ${-uy * 0.22 - ny * 0.07}`;
    return `<g class="snake" style="--skin:${skin};--belly:${belly}">
      <polyline class="body" points="${pts.join(' ')}"/>
      <polyline class="spots" points="${pts.join(' ')}"/>
      <path class="tongue" d="${tongue}"/>
      <ellipse class="head" cx="${h.x}" cy="${h.y}" rx="0.24" ry="0.2" transform="rotate(${(Math.atan2(uy, ux) * 180) / Math.PI} ${h.x} ${h.y})"/>
      <circle class="eye" cx="${h.x + nx * 0.09 + ux * 0.04}" cy="${h.y + ny * 0.09 + uy * 0.04}" r="0.045"/>
      <circle class="eye" cx="${h.x - nx * 0.09 + ux * 0.04}" cy="${h.y - ny * 0.09 + uy * 0.04}" r="0.045"/>
    </g>`;
  }).join('');
  document.getElementById('ladders')!.innerHTML = ladders;
  document.getElementById('snakes')!.innerHTML = snakes;

  const stage = document.querySelector<HTMLElement>('.sl')!;
  const board = document.getElementById('board')!;
  const panel = document.getElementById('panel')!;
  onSquares(({ across, down, narrow }) => {
    if (narrow) {
      const cell = Math.max(1, Math.min(4, Math.floor((across - 2) / 10)));
      const from = Math.floor((across - cell * 10) / 2) + 1;
      board.style.cssText = `--cell:${cell};grid-column:${from} / span ${cell * 10};grid-row:auto / span ${cell * 10}`;
      panel.style.cssText = '';
      return;
    }
    const cell = Math.max(2, Math.min(4, Math.floor((down - 4) / 10), Math.floor((across - 30) / 10)));
    const size = cell * 10;
    const top = Math.max(2, Math.floor((down - size) / 2) + 1);
    board.style.cssText = `--cell:${cell};grid-column:4 / span ${size};grid-row:${top} / span ${size}`;
    panel.style.cssText = `grid-column:${size + 8} / -4;grid-row:${top} / span ${size}`;
    stage.style.setProperty('--rows', String(size));
  });

  const pawns = { you: document.getElementById('pawn-you')!, gary: document.getElementById('pawn-gary')! };
  const where = { you: 0, gary: 0 };
  const label = { you: document.getElementById('at-you')!, gary: document.getElementById('at-gary')! };
  const die = document.getElementById('die') as HTMLButtonElement;
  const face = document.getElementById('face')!;
  const news = document.getElementById('news')!;
  const quick = reducedMotion();
  const wait = (ms: number) => new Promise(r => setTimeout(r, quick ? 0 : ms));

  const put = (who: 'you' | 'gary', n: number) => {
    const el = pawns[who];
    if (n === 0) { el.style.setProperty('--x', '-0.32'); el.style.setProperty('--y', who === 'you' ? '9.25' : '9.75'); return; }
    const c = centre(n);
    const shared = where.you === where.gary && where.you > 0;
    const nudge = shared ? (who === 'you' ? -0.16 : 0.16) : 0;
    el.style.setProperty('--x', String(c.x + nudge));
    el.style.setProperty('--y', String(c.y + (who === 'you' ? -0.05 : 0.08)));
  };
  const show = () => { put('you', where.you); put('gary', where.gary); };
  show();

  const lines = { you: '', gary: '' };
  const say = (who: 'you' | 'gary', text: string) => {
    lines[who] = text;
    if (who === 'you') lines.gary = '';
    news.textContent = [lines.you, lines.gary].filter(Boolean).join(' ');
  };

  const move = async (who: 'you' | 'gary', roll: number) => {
    const name = who === 'you' ? 'You' : 'Gary';
    let target = where[who] + roll;
    if (target > 100) { say(who, `${name} rolled ${roll} and needed exactly ${100 - where[who]}. Stays on ${where[who]}.`); return false; }
    pawns[who].classList.add('sl-walking');
    while (where[who] < target) { where[who]++; show(); await wait(170); }
    pawns[who].classList.remove('sl-walking');
    const jump = jumps.get(target);
    if (jump) {
      await wait(250);
      pawns[who].classList.add(jump > target ? 'sl-climb' : 'sl-slide');
      where[who] = jump; show();
      say(who, jump > target
        ? `${name} ${DEEDS[target].charAt(0).toLowerCase() + DEEDS[target].slice(1)}. Up the ladder from ${target} to ${jump}.`
        : `${name}: ${SINS[target].charAt(0).toLowerCase() + SINS[target].slice(1)}. Down the snake from ${target} to ${jump}.`);
      await wait(700);
      pawns[who].classList.remove('sl-climb', 'sl-slide');
    } else {
      say(who, `${name} rolled ${roll}. ${who === 'you' ? 'You are' : 'Gary is'} on ${target}.`);
    }
    label[who].textContent = String(where[who]);
    if (where[who] === 100) {
      say(who, who === 'you' ? 'You reached 100 and leave at three. Gary will cover the phones.' : 'Gary reached 100 first and has already put his coat on. Roll to play again.');
      return true;
    }
    return false;
  };

  const roll = () => 1 + Math.floor(Math.random() * 6);
  const showFace = async (n: number) => {
    if (!quick) for (let k = 0; k < 6; k++) { face.dataset.n = String(roll()); await wait(50); }
    face.dataset.n = String(n);
  };

  let busy = false;
  let over = false;
  die.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    die.setAttribute('aria-disabled', 'true');
    if (over) {
      where.you = 0; where.gary = 0; over = false; show();
      label.you.textContent = 'Start'; label.gary.textContent = 'Start';
    }
    const mine = roll();
    await showFace(mine);
    over = await move('you', mine);
    if (!over) {
      await wait(700);
      const his = roll();
      await showFace(his);
      over = await move('gary', his);
    }
    if (over) die.querySelector('.sl-roll')!.textContent = 'Again';
    else die.querySelector('.sl-roll')!.textContent = 'Roll';
    die.removeAttribute('aria-disabled');
    busy = false;
  });
