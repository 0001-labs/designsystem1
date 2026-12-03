  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const root = document.documentElement;
  const record = document.getElementById('record') as HTMLElement;

  onSquares(({ across, down, narrow }) => {
    const side = narrow ? across - 2 : Math.min(down - 4, across - 34);
    root.style.setProperty('--s', String(side));
    root.style.setProperty('--top', String(narrow ? 2 : Math.max(2, Math.floor((down - side) / 2) + 1)));
  });

  if (!reducedMotion()) {
    record.animate(
      [{ transform: 'translateX(0) rotate(-40deg)' }, { transform: 'translateX(var(--out)) rotate(0deg)' }],
      { duration: 1400, delay: 300, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'both' },
    );
  } else {
    record.style.transform = 'translateX(var(--out))';
  }
