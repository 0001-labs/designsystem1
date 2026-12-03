  import { onSquares } from '../../../lib/aligned-study';
  const root = document.documentElement.style;
  onSquares(({ across }) => {
    const colw = Math.floor((across - 4) / 3);
    root.setProperty('--tx-colw', String(colw));
    root.setProperty('--tx-two', String(colw * 2 + 1));
  });
