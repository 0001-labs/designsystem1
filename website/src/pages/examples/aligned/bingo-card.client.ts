  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const LETTERS = ['B', 'I', 'N', 'G', 'O'];
  const letterOf = (n: number) => LETTERS[Math.floor((n - 1) / 15)];
  const BEFORE = [40, 3, 18, 71, 55, 2, 60, 35, 22, 64, 12, 47];
  const NEXT = [58, 29, 6, 41, 74, 63];

  const CALLS: Record<number, string> = {
    1: "Kelly's eye", 2: 'One little duck', 3: 'Cup of tea', 4: 'Knock at the door', 5: 'Man alive', 7: 'Lucky seven',
    8: 'Garden gate', 9: "Doctor's orders", 10: 'Cock and hen', 11: 'Legs eleven', 12: 'One dozen', 13: 'Unlucky for some',
    16: 'Sweet sixteen', 17: 'Dancing queen', 21: 'Key of the door', 22: 'Two little ducks', 23: 'Thee and me',
    26: 'Pick and mix', 27: 'Gateway to heaven', 30: 'Dirty Gertie', 31: 'Get up and run', 32: 'Buckle my shoe',
    36: 'Three dozen', 39: 'Thirty-nine steps', 44: 'Droopy drawers', 45: 'Halfway there', 48: 'Four dozen',
    52: 'Deck of cards', 55: 'Snakes alive', 59: 'Brighton line', 62: 'Tickety-boo', 66: 'Clickety click',
    71: 'Bang on the drum', 72: 'Six dozen', 73: 'Queen bee', 74: 'Hit the floor', 75: 'Strive and strive',
  };
  const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy'];
  const words = (n: number) => n < 10 ? ONES[n] : n < 20 ? TEENS[n - 10] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  const say = (n: number) => {
    const name = words(n);
    if (CALLS[n]) return `${CALLS[n]}, ${name}`;
    if (n < 10) return `On its own, number ${name}`;
    if (n % 11 === 0 || n % 10 === 0 || n < 20) return `${name[0].toUpperCase()}${name.slice(1)}`;
    return `${ONES[Math.floor(n / 10)][0].toUpperCase()}${ONES[Math.floor(n / 10)].slice(1)} and ${ONES[n % 10]}, ${name}`;
  };

  const $ = <T extends Element>(id: string) => document.getElementById(id) as unknown as T;
  const stage = $<HTMLElement>('bingo');
  const board = $<SVGSVGElement>('board');
  const strike = $<SVGSVGElement>('strike');
  const ball = $<HTMLElement>('ball');
  const go = $<HTMLButtonElement>('go');
  const win = $<HTMLElement>('win');
  const hint = $<HTMLElement>('hint');
  const cells = [...document.querySelectorAll<HTMLElement>('.bg-cell')];

  let called: number[] = [];
  let queue: number[] = [];
  let won = false;
  let cell = 2;

  function shuffled(): number[] {
    const rest = Array.from({ length: 75 }, (_, i) => i + 1).filter(n => !BEFORE.includes(n) && !NEXT.includes(n));
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    return [...NEXT, ...rest];
  }

  function reset() {
    called = [...BEFORE];
    queue = shuffled();
    won = false;
    win.hidden = true;
    strike.innerHTML = '';
    go.disabled = false;
    cells.forEach(el => {
      const n = Number(el.dataset.n);
      const on = !el.dataset.n || called.includes(n);
      el.classList.toggle('is-dabbed', on);
      el.setAttribute('aria-pressed', String(on));
    });
    show(called[called.length - 1], false);
    hint.textContent = 'Dab the numbers you have. A line across, down or corner to corner wins.';
    drawBoard();
  }

  function show(n: number, animate: boolean) {
    $<HTMLElement>('ball-letter').textContent = letterOf(n);
    $<HTMLElement>('ball-n').textContent = String(n);
    $<HTMLElement>('said').textContent = say(n);
    $<HTMLElement>('count').textContent = `Call ${called.length} of 75`;
    ball.dataset.letter = letterOf(n);
    if (animate && !reducedMotion()) {
      ball.animate([
        { transform: 'translateY(-60%) rotate(-200deg)', opacity: 0 },
        { transform: 'translateY(6%) rotate(8deg)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ], { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }
  }

  function drawBoard() {
    const narrow = document.documentElement.hasAttribute('data-narrow');
    const w = narrow ? 2 : cell;
    const h = narrow ? 1 : cell;
    const cols = narrow ? 5 : 16;
    const rows = narrow ? 16 : 5;
    const vw = cols * w;
    const vh = rows * h;
    board.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    board.style.setProperty('--board-w', String(vw));
    board.style.setProperty('--board-h', String(vh));
    let out = '';
    LETTERS.forEach((letter, i) => {
      const x = narrow ? i * w : 0;
      const y = narrow ? 0 : i * h;
      out += `<text class="bg-b-letter" x="${x + w / 2}" y="${y + h / 2}">${letter}</text>`;
      for (let k = 0; k < 15; k++) {
        const n = i * 15 + k + 1;
        const bx = narrow ? x : (k + 1) * w;
        const by = narrow ? (k + 1) * h : y;
        const on = called.includes(n);
        const last = n === called[called.length - 1];
        const r = Math.min(w, h) / 2 - 0.08;
        out += `<g class="bg-bulb${on ? ' is-on' : ''}${last ? ' is-last' : ''}"><circle cx="${bx + w / 2}" cy="${by + h / 2}" r="${r}" /><text x="${bx + w / 2}" y="${by + h / 2}">${n}</text></g>`;
      }
    });
    board.innerHTML = out;
    board.setAttribute('aria-label', `Numbers called so far: ${[...called].sort((a, b) => a - b).join(', ')}`);
  }

  const LINES: [number, number][][] = [];
  for (let i = 0; i < 5; i++) {
    LINES.push([0, 1, 2, 3, 4].map(j => [i, j]));
    LINES.push([0, 1, 2, 3, 4].map(j => [j, i]));
  }
  LINES.push([0, 1, 2, 3, 4].map(j => [j, j]));
  LINES.push([0, 1, 2, 3, 4].map(j => [j, 4 - j]));
  const at = (r: number, c: number) => cells.find(el => el.dataset.r === String(r) && el.dataset.c === String(c))!;

  function check() {
    const line = LINES.find(line => line.every(([r, c]) => at(r, c).classList.contains('is-dabbed')));
    if (!line || won) return;
    won = true;
    go.disabled = true;
    const [r0, c0] = line[0];
    const [r1, c1] = line[4];
    strike.setAttribute('viewBox', '0 0 5 5');
    strike.innerHTML = `<line x1="${c0 + 0.5}" y1="${r0 + 0.5}" x2="${c1 + 0.5}" y2="${r1 + 0.5}" pathLength="1" />`;
    win.hidden = false;
    hint.textContent = 'House! Hold your card up.';
    if (!reducedMotion()) strike.querySelector('line')!.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 400, easing: 'ease-out' });
    $<HTMLButtonElement>('again').focus();
  }

  function waiting() {
    const owed = cells.filter(el => el.dataset.n && called.includes(Number(el.dataset.n)) && !el.classList.contains('is-dabbed'));
    hint.textContent = owed.length
      ? `You have ${owed.map(el => el.dataset.n).join(' and ')}. Dab ${owed.length > 1 ? 'them' : 'it'}.`
      : 'Nothing for you that time. Eyes down.';
  }

  go.addEventListener('click', () => {
    const n = queue.shift();
    if (!n) return;
    called.push(n);
    show(n, true);
    drawBoard();
    waiting();
  });

  cells.forEach(el => {
    if (!el.dataset.n) return;
    el.addEventListener('click', () => {
      if (won) return;
      const n = Number(el.dataset.n);
      if (!called.includes(n)) {
        hint.textContent = `${letterOf(n)} ${n} hasn't been called yet. Steady.`;
        if (!reducedMotion()) el.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 180, iterations: 2 });
        return;
      }
      const on = !el.classList.contains('is-dabbed');
      el.classList.toggle('is-dabbed', on);
      el.setAttribute('aria-pressed', String(on));
      if (on) { waiting(); check(); }
    });
  });

  $<HTMLButtonElement>('again').addEventListener('click', () => { reset(); go.focus(); });

  onSquares(({ across, down, narrow }) => {
    let c = narrow ? 2 : Math.max(2, Math.min(5, Math.floor((down - 11) / 5)));
    while (!narrow && c > 2 && across - 8 - (5 * c + 2) < 32) c--;
    const cardW = 5 * c + 2;
    const right = across - (3 + cardW + 3) - 2;
    cell = right >= 32 ? 2 : 1;
    stage.style.setProperty('--c', String(c));
    stage.style.setProperty('--card-w', String(cardW));
    stage.style.setProperty('--card-h', String(3 + 5 * c + 3));
    stage.style.setProperty('--right', String(3 + cardW + 3 + 1));
    drawBoard();
  });

  reset();
