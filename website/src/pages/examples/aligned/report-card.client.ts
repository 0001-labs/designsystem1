  import { onSquares } from '../../../lib/aligned-study';

  const card = document.getElementById('rc-card')!;
  onSquares(({ across, narrow }) => {
    if (narrow) { card.style.gridColumn = ''; card.style.removeProperty('--rc-page'); return; }
    const page = Math.min(30, Math.floor((across - 6) / 2));
    const start = Math.floor((across - page * 2) / 2) + 1;
    card.style.gridColumn = `${start} / span ${page * 2}`;
    card.style.setProperty('--rc-page', String(page));
  });
