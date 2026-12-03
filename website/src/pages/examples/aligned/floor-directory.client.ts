  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const list = document.getElementById('list') as HTMLOListElement;
  const car = document.getElementById('car') as HTMLElement;
  const rows = [...list.querySelectorAll<HTMLLIElement>('.floor')];
  const home = rows.findIndex(row => row.classList.contains('here'));
  if (reducedMotion()) car.style.transition = 'none';

  const ride = (index: number) => {
    car.style.setProperty('--at', String(index));
    car.classList.toggle('away', index !== home);
  };
  rows.forEach((row, index) => {
    row.addEventListener('pointerenter', () => ride(index));
    row.addEventListener('focus', () => ride(index));
  });
  list.addEventListener('pointerleave', () => { if (!list.contains(document.activeElement)) ride(home); });
  list.addEventListener('focusout', event => { if (!list.contains(event.relatedTarget as Node)) ride(home); });
  list.addEventListener('keydown', event => {
    const at = rows.indexOf(document.activeElement as HTMLLIElement);
    if (at < 0) return;
    const step = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    rows[Math.max(0, Math.min(rows.length - 1, at + step))].focus();
  });
  onSquares(() => ride(home));
