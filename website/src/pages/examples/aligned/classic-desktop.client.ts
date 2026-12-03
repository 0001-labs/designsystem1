  import { onSquares } from '../../../lib/aligned-study';

  const desk = document.getElementById('desk')!;
  const outline = document.getElementById('outline')!;
  const windows = [...desk.querySelectorAll<HTMLElement>('.win')];
  let squares = { unit: 20, across: 72, down: 45, narrow: false };
  let top = 10;

  function home(name: string, across: number, high: number) {
    const spots: Record<string, [number, number]> = {
      letters: [3, 3],
      note: [Math.min(22, across - 26), Math.min(14, high - 20)],
      puzzle: [across - 17, 3],
      clock: [across - 19, 16],
      scrap: [across - 24, Math.max(21, high - 16)],
    };
    return spots[name];
  }

  const size = (win: HTMLElement) => [Number(win.style.getPropertyValue('--w')), Number(win.style.getPropertyValue('--h'))];
  const deskHigh = () => squares.down - 1;

  function place(win: HTMLElement, x: number, y: number) {
    const [w, h] = size(win);
    const cx = Math.max(0, Math.min(squares.across - w, Math.round(x)));
    const cy = Math.max(0, Math.min(deskHigh() - h, Math.round(y)));
    win.style.setProperty('--x', String(cx));
    win.style.setProperty('--y', String(cy));
  }

  function raise(win: HTMLElement) {
    windows.forEach(other => other.classList.toggle('active', other === win));
    win.style.zIndex = String(++top);
  }

  function cleanUp() {
    windows.forEach(win => {
      win.hidden = false;
      const [x, y] = home(win.dataset.name!, squares.across, deskHigh());
      place(win, x, y);
    });
    raise(windows[1]);
  }

  function placeIcons() {
    desk.querySelectorAll<HTMLElement>(':scope > .icon').forEach(icon => {
      const x = Number(icon.dataset.iconX);
      const y = Number(icon.dataset.iconY);
      icon.style.setProperty('--x', String(x < 0 ? squares.across + x : x));
      icon.style.setProperty('--y', String(y < 0 ? deskHigh() + y : y));
    });
  }

  let laidOut = false;
  onSquares(next => {
    squares = next;
    placeIcons();
    if (!laidOut) { cleanUp(); laidOut = true; }
    else windows.forEach(win => place(win, Number(win.style.getPropertyValue('--x')), Number(win.style.getPropertyValue('--y'))));
  });

  windows.forEach(win => {
    const bar = win.querySelector<HTMLElement>('.bar')!;
    win.addEventListener('pointerdown', () => raise(win));
    bar.addEventListener('pointerdown', event => {
      if (squares.narrow || (event.target as HTMLElement).closest('.close') || event.button !== 0) return;
      event.preventDefault();
      bar.focus({ preventScroll: true });
      const [w, h] = size(win);
      const startX = Number(win.style.getPropertyValue('--x'));
      const startY = Number(win.style.getPropertyValue('--y'));
      const fromX = event.clientX;
      const fromY = event.clientY;
      let x = startX;
      let y = startY;
      outline.hidden = false;
      outline.style.setProperty('--w', String(w));
      outline.style.setProperty('--h', String(h));
      const show = () => { outline.style.setProperty('--x', String(x)); outline.style.setProperty('--y', String(y)); };
      show();
      bar.setPointerCapture(event.pointerId);
      const move = (e: PointerEvent) => {
        x = Math.max(0, Math.min(squares.across - w, startX + Math.round((e.clientX - fromX) / squares.unit)));
        y = Math.max(0, Math.min(deskHigh() - h, startY + Math.round((e.clientY - fromY) / squares.unit)));
        show();
      };
      const up = () => {
        outline.hidden = true;
        place(win, x, y);
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });
    bar.addEventListener('keydown', event => {
      const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const step = steps[event.key];
      if (!step || squares.narrow) return;
      event.preventDefault();
      raise(win);
      place(win, Number(win.style.getPropertyValue('--x')) + step[0], Number(win.style.getPropertyValue('--y')) + step[1]);
    });
    bar.addEventListener('focus', () => raise(win));
    win.querySelector('.close')!.addEventListener('click', () => { win.hidden = true; });
  });

  desk.querySelectorAll<HTMLElement>('.icon').forEach(icon => icon.addEventListener('click', () => {
    desk.querySelectorAll('.icon.selected').forEach(other => other.classList.remove('selected'));
    icon.classList.add('selected');
  }));

  const menus = [...document.querySelectorAll<HTMLElement>('.menu')];
  const closeMenus = () => menus.forEach(menu => {
    menu.querySelector('.menu-title')!.setAttribute('aria-expanded', 'false');
    (menu.querySelector('.menu-items') as HTMLElement).hidden = true;
  });
  menus.forEach(menu => {
    const title = menu.querySelector<HTMLButtonElement>('.menu-title')!;
    const list = menu.querySelector<HTMLElement>('.menu-items')!;
    title.addEventListener('click', event => {
      event.stopPropagation();
      const open = list.hidden;
      closeMenus();
      list.hidden = !open;
      title.setAttribute('aria-expanded', String(open));
    });
    list.addEventListener('click', event => {
      const command = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-command]')?.dataset.command;
      if (command === 'Clean Up') cleanUp();
      if (command === 'Shuffle Puzzle') shuffle();
      closeMenus();
    });
  });
  document.addEventListener('click', closeMenus);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenus(); });

  const puzzle = document.getElementById('puzzle')!;
  let cells = [...Array.from({ length: 15 }, (_, i) => i + 1), 0];
  const neighbours = (i: number) => [i - 4, i + 4, i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1].filter(n => n >= 0 && n < 16);
  function drawPuzzle() {
    puzzle.innerHTML = cells.map((n, i) => n
      ? `<button type="button" class="tile" data-at="${i}" aria-label="Tile ${n}">${n}</button>`
      : `<i class="gap" aria-hidden="true"></i>`).join('');
  }
  function shuffle() {
    let gap = cells.indexOf(0);
    let last = -1;
    for (let i = 0; i < 160; i++) {
      const options = neighbours(gap).filter(n => n !== last);
      const pick = options[Math.floor(Math.random() * options.length)];
      [cells[gap], cells[pick]] = [cells[pick], cells[gap]];
      last = gap;
      gap = pick;
    }
    drawPuzzle();
  }
  puzzle.addEventListener('click', event => {
    const tile = (event.target as HTMLElement).closest<HTMLElement>('.tile');
    if (!tile) return;
    const at = Number(tile.dataset.at);
    const gap = cells.indexOf(0);
    if (!neighbours(gap).includes(at)) return;
    [cells[gap], cells[at]] = [cells[at], cells[gap]];
    drawPuzzle();
    puzzle.querySelector<HTMLElement>(`[data-at="${gap}"]`)?.focus();
    if (cells.every((n, i) => n === (i === 15 ? 0 : i + 1))) puzzle.classList.add('solved');
    else puzzle.classList.remove('solved');
  });
  shuffle();

  const clock = document.getElementById('clock')!;
  const menuClock = document.getElementById('menu-clock')!;
  const tick = () => {
    const now = new Date();
    const h = now.getHours() % 12 || 12;
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const half = now.getHours() < 12 ? 'AM' : 'PM';
    clock.textContent = `${h}:${m}:${s} ${half}`;
    menuClock.textContent = `${h}:${m} ${half}`;
  };
  tick();
  setInterval(tick, 1000);
