  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const GLYPH: Record<string, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const OUTLINE: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' };
  const START: Record<string, string> = { b8: 'K', h6: 'Q', c2: 'R', f6: 'N', a6: 'k', g3: 'p' };
  const VS = '︎';

  const board = document.getElementById('board')!;
  const solution = document.getElementById('solution')!;
  const reveal = document.getElementById('reveal') as HTMLButtonElement;
  const reset = document.getElementById('reset') as HTMLButtonElement;
  let pieces = new Map<string, HTMLElement>();
  let playing = 0;

  const fileOf = (sq: string) => sq.charCodeAt(0) - 97;
  const rankOf = (sq: string) => Number(sq[1]) - 1;
  const put = (el: HTMLElement, sq: string) => {
    el.style.left = `calc(${fileOf(sq)} * var(--cell))`;
    el.style.top = `calc(${7 - rankOf(sq)} * var(--cell))`;
  };

  function setUp() {
    board.querySelectorAll('.cp-piece, .cp-mark').forEach(el => el.remove());
    pieces = new Map();
    for (const [sq, code] of Object.entries(START)) {
      const white = code === code.toUpperCase();
      const kind = code.toUpperCase();
      const el = document.createElement('span');
      el.className = `cp-piece ${white ? 'is-white' : 'is-black'}`;
      el.innerHTML = white ? `<i>${GLYPH[kind]}${VS}</i><b>${OUTLINE[kind]}${VS}</b>` : `<b>${GLYPH[kind]}${VS}</b>`;
      put(el, sq);
      board.appendChild(el);
      pieces.set(sq, el);
    }
  }

  function mark(sq: string) {
    const el = document.createElement('span');
    el.className = 'cp-mark';
    put(el, sq);
    board.appendChild(el);
  }

  async function play(moves: string[]) {
    const run = ++playing;
    setUp();
    reset.hidden = false;
    const beat = reducedMotion() ? 0 : 520;
    for (const move of moves) {
      if (beat) await new Promise(r => setTimeout(r, beat));
      if (run !== playing) return;
      const from = move.slice(0, 2), to = move.slice(2, 4);
      board.querySelectorAll('.cp-mark').forEach(el => el.remove());
      pieces.get(to)?.remove();
      const el = pieces.get(from)!;
      pieces.delete(from);
      put(el, to);
      pieces.set(to, el);
      mark(from); mark(to);
    }
  }

  reveal.addEventListener('click', () => {
    const turned = solution.dataset.turned === 'true';
    solution.dataset.turned = String(!turned);
    reveal.textContent = turned ? 'Turn the solution the right way up' : 'Turn it back over';
    solution.querySelectorAll<HTMLButtonElement>('button').forEach(b => (b.disabled = turned));
  });
  solution.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-moves]');
    if (!button) return;
    solution.querySelectorAll('[aria-pressed]').forEach(b => b.removeAttribute('aria-pressed'));
    button.setAttribute('aria-pressed', 'true');
    play(button.dataset.moves!.split(' '));
  });
  reset.addEventListener('click', () => {
    playing++;
    setUp();
    reset.hidden = true;
    solution.querySelectorAll('[aria-pressed]').forEach(b => b.removeAttribute('aria-pressed'));
  });

  onSquares(({ across, down, narrow }) => {
    const stage = document.getElementById('cp')!;
    if (narrow) {
      stage.style.setProperty('--cell', 'calc(1.5 * var(--u))');
      return;
    }
    const n = Math.max(2, Math.min(5, Math.floor((down - 8) / 8), Math.floor((across - 26) / 8)));
    const top = Math.max(4, Math.floor((down - 8 * n) / 2));
    stage.style.setProperty('--cell', `calc(${n} * var(--u))`);
    stage.style.setProperty('--n8', String(8 * n));
    const left = 5;
    const text = left + 8 * n + 4;
    const set = (el: Element | null, col: string, row: string) => { const s = (el as HTMLElement).style; s.gridColumn = col; s.gridRow = row; };
    set(document.getElementById('diagram'), `${left} / span ${8 * n}`, `${top} / span ${8 * n}`);
    set(document.querySelector('.cp-head'), `${text} / -3`, `${top} / span 13`);
    set(document.querySelector('.cp-note'), `${text} / -3`, `${top + 14} / span 5`);
    set(document.getElementById('solution'), `${text} / -3`, `${top + 8 * n - 10} / span 10`);
    set(document.querySelector('.cp-actions'), `${text} / -3`, `${top + 8 * n + 1} / span 1`);
  });

  setUp();
