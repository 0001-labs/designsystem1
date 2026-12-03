  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const paper = document.getElementById('paper')!;
  const stage = document.querySelector<HTMLElement>('.till')!;
  let printed = false;
  onSquares(({ across, unit, narrow }) => {
    const wide = narrow ? across - 2 : 18;
    stage.style.setProperty('--paper-from', String(Math.floor((across - wide) / 2) + 1));
    stage.style.setProperty('--paper-wide', String(wide));
    paper.style.height = 'auto';
    const rows = Math.ceil(paper.getBoundingClientRect().height / unit);
    paper.style.height = `${rows * unit}px`;
    paper.style.gridRow = `1 / span ${rows}`;
    if (printed) return;
    printed = true;
    if (reducedMotion()) return;
    paper.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: rows * 55, easing: `steps(${rows})`, fill: 'backwards' });
  });
