  import { onSquares } from '../../../lib/aligned-study';

  onSquares(({ down, narrow }) => {
    const free = down - 6 - 7;
    const sign = narrow ? 3 : Math.max(5, Math.min(8, Math.floor((free + 1) / 4) - 1));
    document.documentElement.style.setProperty('--sign', String(sign));
  });
