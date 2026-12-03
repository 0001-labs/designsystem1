  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const COLS = 6, ROWS = 3, COVERED = 2;
  const $ = (id: string) => document.getElementById(id)!;
  const table = $('table'), bar = $('bar'), sleeve = $('sleeve'), count = $('count'), rewrap = $('rewrap') as HTMLButtonElement;
  const WORDS = ['No pieces', 'One piece', 'Two pieces', 'Three pieces', 'Four pieces', 'Five pieces', 'Six pieces', 'Seven pieces', 'Eight pieces', 'Nine pieces', 'Ten pieces', 'Eleven pieces', 'Twelve pieces', 'Thirteen pieces', 'Fourteen pieces', 'Fifteen pieces', 'Sixteen pieces', 'Seventeen pieces', 'Eighteen pieces'];

  let slid = false;
  const eaten = new Set<number>();

  const covered = (index: number) => !slid && index % COLS >= COLS - COVERED;

  const pieces: HTMLButtonElement[] = [];
  for (let index = 0; index < COLS * ROWS; index++) {
    const piece = document.createElement('button');
    piece.type = 'button';
    piece.className = 'cb-piece';
    const r = (k: number) => `${Math.round(12 + ((Math.sin(index * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1 * 76)}%`;
    piece.style.cssText = `--c1: ${r(1)} ${r(2)}; --c2: ${r(3)} ${r(4)}; --c3: ${r(5)} ${r(6)}; --c4: ${r(7)} ${r(8)}`;
    piece.innerHTML = '<span class="cb-mark" aria-hidden="true">V</span>';
    piece.addEventListener('click', () => breakOff(index));
    bar.append(piece);
    pieces.push(piece);
  }

  function tell() {
    const left = COLS * ROWS - eaten.size;
    const kcal = eaten.size * 31;
    if (!eaten.size) count.textContent = 'Eighteen pieces, 100 g. Break one off.';
    else if (!left) count.textContent = 'Il n’en reste plus. 557 kcal, every one of them worth it.';
    else count.textContent = `${WORDS[left]} left. You have eaten ${eaten.size === 1 ? 'one' : WORDS[eaten.size].split(' ')[0].toLowerCase()}, ${kcal} kcal.`;
    rewrap.hidden = eaten.size === 0;
  }

  function refresh() {
    pieces.forEach((piece, index) => {
      const gone = eaten.has(index);
      piece.disabled = gone || covered(index);
      piece.setAttribute('aria-label', gone ? 'Eaten' : covered(index) ? 'Still in the wrapper' : 'Break off this piece');
    });
  }

  function breakOff(index: number) {
    if (eaten.has(index) || covered(index)) return;
    eaten.add(index);
    const piece = pieces[index];
    piece.classList.add(reducedMotion() ? 'gone' : 'breaking');
    if (!reducedMotion()) setTimeout(() => piece.classList.replace('breaking', 'gone'), 420);
    const open = pieces.every((_, i) => eaten.has(i) || covered(i));
    if (!slid && open) { slid = true; table.classList.add('slid'); }
    refresh();
    tell();
    const next = pieces.find((p, i) => !eaten.has(i) && !covered(i));
    if (document.activeElement === piece || document.activeElement === document.body) next?.focus();
  }

  rewrap.addEventListener('click', () => {
    eaten.clear();
    slid = false;
    table.classList.remove('slid');
    pieces.forEach(piece => piece.classList.remove('gone', 'breaking'));
    refresh();
    tell();
  });

  onSquares(({ across, down, narrow }) => {
    const stage = document.querySelector<HTMLElement>('.cb')!;
    const piece = narrow ? Math.floor((across - 4) / ROWS) : Math.max(3, Math.min(8, Math.floor((across - 30) / COLS), Math.floor((down - 14) / ROWS)));
    const cols = narrow ? ROWS : COLS, rows = narrow ? COLS : ROWS;
    const wide = cols * piece + 2, high = rows * piece + 2;
    stage.style.setProperty('--p', String(piece));
    table.style.gridTemplateColumns = `repeat(${wide}, var(--u))`;
    table.style.gridTemplateRows = `repeat(${high}, var(--u))`;
    bar.style.gridTemplateColumns = `repeat(${cols}, calc(${piece} * var(--u)))`;
    bar.style.gridTemplateRows = `repeat(${rows}, calc(${piece} * var(--u)))`;
    bar.style.gridAutoFlow = narrow ? 'column' : 'row';
    const sleeveAt = 2 + (cols - (narrow ? 0 : COVERED)) * piece;
    if (narrow) {
      sleeve.style.gridColumn = `1 / -1`;
      sleeve.style.gridRow = `${2 + (rows - COVERED) * piece} / -1`;
    } else {
      sleeve.style.gridColumn = `${sleeveAt} / -1`;
      sleeve.style.gridRow = `1 / -1`;
    }
    stage.style.setProperty('--slide', String(COVERED * piece + 1));
    if (narrow) {
      table.style.gridColumn = '';
      table.style.gridRow = '';
    } else {
      table.style.gridColumn = `3 / span ${wide}`;
      const top = 8 + Math.max(0, Math.floor((down - 3 - 8 - high) / 2));
      table.style.gridRow = `${top} / span ${high}`;
      stage.style.setProperty('--right', String(3 + wide + 2));
      const back = document.querySelector<HTMLElement>('.cb-back')!, house = document.querySelector<HTMLElement>('.cb-house')!, story = document.querySelector<HTMLElement>('.cb-story')!;
      for (const el of [back, story]) el.style.gridColumn = `${3 + wide + 3} / -2`;
      house.style.gridColumn = `3 / span ${wide}`;
      document.querySelector<HTMLElement>('.cb-count')!.style.gridColumn = `3 / span ${wide}`;
      document.querySelector<HTMLElement>('.cb-count')!.style.gridRow = `${top + high + 1} / span 1`;
    }
    refresh();
  });
  tell();
