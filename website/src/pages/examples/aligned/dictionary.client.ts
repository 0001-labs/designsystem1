  import { onSquares } from '../../../lib/aligned-study';

  const text = document.getElementById('text')!;
  const back = document.querySelector<HTMLElement>('.dict-back')!;
  const cols = document.getElementById('cols')!;
  const last = document.getElementById('guide-last')!;

  onSquares(({ across, down, unit, narrow }) => {
    const root = document.documentElement;
    root.style.setProperty('--dict-gap', `calc(${Math.max(0, Math.min(2, Math.floor((down - 3 - 26) / 12)))} * var(--u))`);
    if (narrow) {
      root.style.removeProperty('--dict-col');
      root.style.removeProperty('--dict-span');
      text.style.gridColumn = back.style.gridColumn = '';
      last.textContent = 'squeak';
      return;
    }
    const area = across - 9;
    const column = Math.floor((area - 4) / 3);
    const span = column * 3 + 4;
    root.style.setProperty('--dict-col', `${column}`);
    text.style.gridColumn = back.style.gridColumn = `3 / span ${span}`;
    requestAnimationFrame(() => {
      const box = cols.getBoundingClientRect();
      let head = 'squab';
      cols.querySelectorAll<HTMLElement>('[data-head]').forEach(entry => {
        const first = entry.getClientRects()[0];
        if (first && first.right <= box.right + 1 && first.bottom <= box.bottom + 1) head = entry.dataset.head!;
      });
      last.textContent = head;
    });
    void unit;
  });
