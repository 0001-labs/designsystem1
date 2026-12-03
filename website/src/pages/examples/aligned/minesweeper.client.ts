  import { onSquares } from '../../../lib/aligned-study';

  const DEADLY = [
    ['Death cap', 'Amanita phalloides'], ['Destroying angel', 'Amanita virosa'], ['Panther cap', 'Amanita pantherina'],
    ['Funeral bell', 'Galerina marginata'], ['Deadly webcap', 'Cortinarius rubellus'], ['Fool’s funnel', 'Clitocybe rivulosa'],
  ];
  const field = document.getElementById('sw-field')!;
  const status = document.getElementById('sw-status')!;
  const left = document.getElementById('sw-left')!;
  const time = document.getElementById('sw-time')!;
  const basket = document.getElementById('sw-basket')!;
  const total = document.getElementById('sw-total')!;
  const ref = document.getElementById('sw-ref')!;
  const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('.sw-mode button')];

  type Patch = { deadly: boolean; open: boolean; staked: boolean; near: number; bun: boolean; button: HTMLButtonElement; r: number; c: number };
  let cols = 16, rows = 14, mines = 38;
  let patches: Patch[] = [];
  let laid = false, over = false, buns = 0, started = 0, ticker = 0, mode: 'pick' | 'stake' = 'pick', focus = 0;
  const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

  const at = (r: number, c: number) => (r >= 0 && c >= 0 && r < rows && c < cols ? patches[r * cols + c] : undefined);
  const around = (p: Patch) => {
    const out: Patch[] = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) { const q = at(p.r + dr, p.c + dc); if (q) out.push(q); }
    return out;
  };
  const clock = () => { const s = started ? Math.floor((Date.now() - started) / 1000) : 0; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const bunWords = (n: number) => (n === 0 ? 'no penny buns yet' : n === 1 ? 'one penny bun' : `${words[n] ?? n} penny buns`);

  function label(p: Patch) {
    const where = `Row ${p.r + 1}, patch ${p.c + 1}`;
    if (p.staked && !p.open) return `${where}, staked as deadly`;
    if (!p.open) return `${where}, under leaves`;
    if (p.deadly) return `${where}, a deadly cap`;
    return `${where}, ${p.near ? `${words[p.near]} deadly beside it` : 'nothing deadly beside it'}${p.bun ? ', a penny bun' : ''}`;
  }
  function paint(p: Patch) {
    const b = p.button;
    b.dataset.state = p.open ? (p.deadly ? 'deadly' : 'open') : p.staked ? 'staked' : 'leaves';
    b.dataset.near = String(p.open && !p.deadly ? p.near : '');
    b.toggleAttribute('data-bun', p.open && p.bun);
    b.textContent = p.open && !p.deadly && p.near ? String(p.near) : '';
    b.setAttribute('aria-label', label(p));
  }
  function count() {
    const staked = patches.filter(p => p.staked && !p.open).length;
    left.textContent = String(Math.max(0, mines - staked));
    basket.textContent = bunWords(buns);
  }

  function build() {
    clearInterval(ticker);
    laid = false; over = false; buns = 0; started = 0; focus = 0;
    time.textContent = '0:00';
    field.style.setProperty('--cols', String(cols));
    field.removeAttribute('data-over');
    field.innerHTML = '';
    patches = [];
    for (let r = 0; r < rows; r++) {
      const row = document.createElement('div');
      row.setAttribute('role', 'row');
      row.className = 'sw-row';
      for (let c = 0; c < cols; c++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('role', 'gridcell');
        button.tabIndex = r === 0 && c === 0 ? 0 : -1;
        button.style.setProperty('--leaf', `var(--leaf-${Math.floor(Math.random() * 4)})`);
        button.style.setProperty('--turn', `${Math.floor(Math.random() * 4) * 90}deg`);
        button.style.setProperty('--flip', Math.random() < 0.5 ? '-1' : '1');
        button.style.setProperty('--b', (0.8 + Math.random() * 0.4).toFixed(2));
        const p: Patch = { deadly: false, open: false, staked: false, near: 0, bun: false, button, r, c };
        patches.push(p);
        row.append(button);
        paint(p);
      }
      field.append(row);
    }
    total.textContent = String(mines);
    ref.textContent = `Grid ref. SK 3086 8412, ${cols} paces by ${rows}`;
    status.textContent = 'The first patch you turn is always safe.';
    count();
  }

  function lay(first: Patch) {
    const keep = new Set([first, ...around(first)]);
    const free = patches.filter(p => !keep.has(p));
    for (let k = 0; k < mines && free.length; k++) free.splice(Math.floor(Math.random() * free.length), 1)[0].deadly = true;
    for (const p of patches) {
      p.near = around(p).filter(q => q.deadly).length;
      p.bun = !p.deadly && p.near === 0 && Math.random() < 0.1;
    }
    laid = true;
    started = Date.now();
    ticker = window.setInterval(() => { time.textContent = clock(); }, 1000);
  }

  function turn(p: Patch) {
    if (over || p.open || p.staked) return;
    if (!laid) lay(p);
    if (p.deadly) return lose(p);
    const queue = [p];
    while (queue.length) {
      const q = queue.pop()!;
      if (q.open || q.staked) continue;
      q.open = true;
      if (q.bun) buns++;
      paint(q);
      if (q.near === 0) queue.push(...around(q).filter(n => !n.open && !n.deadly));
    }
    count();
    if (patches.every(q => q.deadly || q.open)) win();
    else if (p.bun) status.textContent = 'A penny bun under that one. Into the basket.';
    else status.textContent = p.near ? `${words[p.near][0].toUpperCase()}${words[p.near].slice(1)} deadly ${p.near === 1 ? 'cap grows' : 'caps grow'} beside that patch.` : 'Nothing deadly near. The leaves part on their own.';
  }
  function stake(p: Patch) {
    if (over || p.open) return;
    p.staked = !p.staked;
    paint(p);
    count();
    status.textContent = p.staked ? 'A hazel stake with a red rag, so nobody picks it.' : 'Stake pulled up.';
  }
  function finish() { over = true; clearInterval(ticker); field.setAttribute('data-over', ''); }
  function lose(p: Patch) {
    finish();
    const [name, latin] = DEADLY[(p.r * 3 + p.c) % DEADLY.length];
    for (const q of patches) if (q.deadly) { q.open = true; paint(q); }
    p.button.dataset.picked = '';
    status.innerHTML = `That was a ${name}, <i>${latin}</i>. The foray is over after ${clock()}.`;
  }
  function win() {
    finish();
    for (const q of patches) if (q.deadly) { q.staked = true; paint(q); }
    count();
    status.textContent = `The whole floor turned in ${clock()}, and not one deadly cap picked. Home with ${bunWords(buns)}.`;
    field.setAttribute('data-won', '');
  }

  field.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest('button');
    const p = patches.find(q => q.button === button);
    if (!p) return;
    move(patches.indexOf(p), false);
    mode === 'stake' ? stake(p) : turn(p);
  });
  field.addEventListener('contextmenu', event => {
    const button = (event.target as HTMLElement).closest('button');
    const p = patches.find(q => q.button === button);
    if (!p) return;
    event.preventDefault();
    stake(p);
  });
  function move(index: number, focusIt = true) {
    patches[focus]?.button.setAttribute('tabindex', '-1');
    focus = index;
    patches[focus].button.setAttribute('tabindex', '0');
    if (focusIt) patches[focus].button.focus();
  }
  field.addEventListener('keydown', event => {
    const p = patches[focus];
    const steps: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (steps[event.key]) {
      event.preventDefault();
      const [dr, dc] = steps[event.key];
      const q = at(p.r + dr, p.c + dc);
      if (q) move(patches.indexOf(q));
    } else if (event.key === 's' || event.key === 'S' || event.key === 'f' || event.key === 'F') { event.preventDefault(); stake(p); }
  });
  modeButtons.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.mode as 'pick' | 'stake';
    modeButtons.forEach(b => b.setAttribute('aria-checked', String(b === button)));
    field.dataset.mode = mode;
  }));
  document.getElementById('sw-again')!.addEventListener('click', build);

  let shape = '';
  onSquares(({ across, down, narrow }) => {
    const nextCols = narrow ? Math.floor((across - 2) / 2) : Math.max(8, Math.min(18, Math.floor((across - 27) / 2)));
    const nextRows = narrow ? 9 : Math.max(8, Math.min(14, Math.floor((down - 6) / 2)));
    if (!narrow) {
      const start = 24 + Math.max(0, Math.floor((across - 3 - 24 - nextCols * 2) / 2));
      const top = 2 + Math.max(0, Math.floor((down - 4 - nextRows * 2) / 2));
      field.style.gridColumn = `${start} / span ${nextCols * 2}`;
      field.style.gridRow = `${top} / span ${nextRows * 2}`;
      ref.style.gridColumn = `${start} / span ${nextCols * 2}`;
      ref.style.gridRow = `${top + nextRows * 2} / span 1`;
    } else {
      field.style.gridColumn = ''; field.style.gridRow = ''; ref.style.gridColumn = ''; ref.style.gridRow = '';
    }
    const next = `${nextCols}x${nextRows}`;
    if (next === shape) return;
    shape = next;
    cols = nextCols; rows = nextRows;
    mines = Math.round(cols * rows * 0.15);
    build();
  });
