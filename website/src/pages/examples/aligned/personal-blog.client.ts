  import { onSquares } from '../../../lib/aligned-study';
  const page = document.getElementById('pb-page')!;
  onSquares(({ across, narrow }) => {
    page.style.gridColumn = narrow ? '1 / -1' : `${Math.floor((across - 38) / 2) + 1} / span 38`;
  });
