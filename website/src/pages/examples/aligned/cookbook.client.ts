  import { onSquares } from '../../../lib/aligned-study';
  onSquares(({ across }) => {
    const half = Math.floor(across / 2);
    const root = document.documentElement.style;
    root.setProperty('--ds-05', String(half));
    root.setProperty('--rp', String(half + 4));
    root.setProperty('--ing', String(Math.max(10, Math.floor((across - half - 6) * 0.38))));
  });
