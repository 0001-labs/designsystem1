  import { onSquares } from '../../../lib/aligned-study';

  const rhythm = document.getElementById('rhythm') as unknown as SVGSVGElement;
  onSquares(({ across, down, narrow }) => {
    const root = document.documentElement.style;
    const field = narrow ? across - 2 : Math.max(8, Math.min(Math.floor((across - 4 - 16 - 6) / 3), down - 19));
    root.setProperty('--f', String(field));
    [0, 1, 2].forEach(i => root.setProperty(`--c${i + 1}`, String(2 + i * (field + 2))));
    root.setProperty('--rn', String(8 + field));
    root.setProperty('--rl', String(10 + field));
    root.setProperty('--rr', String(16 + field));
    const wide = 3 * field + 4;
    const high = Math.max(0, down - 3 - (17 + field));
    const rows = narrow ? 3 : Math.floor((high + 1) / 3);
    const cols = Math.floor((wide + 1) / 3);
    const w = narrow ? across - 2 : wide;
    const n = narrow ? Math.floor((w + 1) / 3) : cols;
    root.setProperty('--rw', String(w));
    rhythm.setAttribute('viewBox', `0 0 ${w} ${Math.max(1, rows * 3 - 1)}`);
    rhythm.style.height = `calc(${Math.max(0, rows * 3 - 1)} * var(--u))`;
    const FORMS = ['square', 'circle', 'triangle'];
    const FILL = ['var(--red)', 'var(--blue)', 'var(--ds-yellow)'];
    let out = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
      const k = (c + r) % 3;
      const kind = r % 2 ? FORMS[(3 - (c % 3)) % 3] : FORMS[c % 3];
      const x = c * 3, y = r * 3;
      const fill = r % 2 ? 'none' : FILL[k];
      const stroke = r % 2 ? 'stroke="#000" stroke-width="0.12"' : '';
      if (kind === 'square') out += `<rect x="${x + 0.1}" y="${y + 0.1}" width="1.8" height="1.8" fill="${fill}" ${stroke}/>`;
      else if (kind === 'circle') out += `<circle cx="${x + 1}" cy="${y + 1}" r="0.94" fill="${fill}" ${stroke}/>`;
      else out += `<path d="M${x + 0.06} ${y + 1.9}H${x + 1.94}L${x + 1} ${y + 1.9 - 1.63}Z" fill="${fill}" ${stroke}/>`;
    }
    rhythm.innerHTML = out;
  });

  const ORDER = ['red', 'yellow', 'blue'];
  const WORDS: Record<string, string> = { red: 'rot', yellow: 'gelb', blue: 'blau' };
  const MASTER: Record<string, string> = { square: 'red', triangle: 'yellow', circle: 'blue' };
  const COUNT = ['none', 'one', 'two', 'three'];
  const fields = [...document.querySelectorAll<HTMLButtonElement>('.field')];
  const verdict = document.getElementById('verdict') as HTMLElement;

  const show = () => {
    let agree = 0;
    fields.forEach(field => {
      const form = field.dataset.form!;
      const colour = field.dataset.colour!;
      if (MASTER[form] === colour) agree++;
      document.querySelectorAll(`[data-row="${form}"] td`).forEach(td => td.classList.toggle('picked', (td as HTMLElement).dataset.colour === colour));
      const name = field.closest('.form')?.querySelector('h2')?.textContent ?? form;
      field.setAttribute('aria-label', `${name}: ${WORDS[colour]}. press to change its colour`);
    });
    verdict.textContent = agree === 3
      ? 'you agree with the master on three of three forms.'
      : `you agree with the master on ${COUNT[agree]} of three forms. ${agree === 0 ? 'a new eye; defend it on saturday.' : 'write down why.'}`;
  };
  fields.forEach(field => field.addEventListener('click', () => {
    field.dataset.colour = ORDER[(ORDER.indexOf(field.dataset.colour!) + 1) % ORDER.length];
    show();
  }));
  show();
