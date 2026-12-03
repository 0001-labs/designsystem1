  import { onSquares } from '../../../lib/aligned-study';

  const sheet = document.getElementById('sheet') as HTMLElement;
  const cells = [...sheet.querySelectorAll<HTMLElement>('.c')];
  const total = Math.max(...cells.map(c => Number(c.dataset.i))) + 1;

  onSquares(({ across, narrow }) => {
    const fit = narrow ? total : Math.max(1, Math.floor((across - 2 - 13) / 3));
    sheet.style.setProperty('--trains', String(Math.min(fit, total)));
    cells.forEach(c => { c.hidden = Number(c.dataset.i) >= fit; });
  });

  sheet.addEventListener('pointerover', event => {
    const c = (event.target as HTMLElement).closest<HTMLElement>('.c');
    const i = c?.dataset.i;
    cells.forEach(x => x.classList.toggle('lit', i !== undefined && x.dataset.i === i));
  });
  sheet.addEventListener('pointerleave', () => cells.forEach(x => x.classList.remove('lit')));
