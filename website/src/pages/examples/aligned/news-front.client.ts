  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const root = document.documentElement;
  onSquares(({ across, down }) => {
    const middle = across - 28;
    const seconds = middle >= 42 ? 16 : 13;
    root.style.setProperty('--nfm', String(Math.max(12, middle)));
    root.style.setProperty('--nfs', String(seconds));
    root.style.setProperty('--nfl', String(Math.max(12, middle - seconds - 1)));
    root.style.setProperty('--nfr', String(Math.max(10, down - 9)));
    root.toggleAttribute('data-nf-tight', middle - seconds - 1 < 27 || down < 42);
  });
  if (reducedMotion()) document.getElementById('ticker')!.classList.add('nf-still');
