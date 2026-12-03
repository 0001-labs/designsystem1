  import { onSquares } from '../../../lib/aligned-study';

  const stage = document.getElementById('wl') as HTMLElement;

  onSquares(({ across, down, narrow }) => {
    if (narrow) return;
    const label = across >= 68 ? 22 : 20;
    const chart = 24;
    const notes = Math.max(8, across - 10 - label - chart);
    const high = 28;
    const top = Math.max(2, Math.floor((down - high) / 2) + 1);
    const set = (name: string, value: number) => stage.style.setProperty(name, String(value));
    set('--wl-notes', notes);
    set('--wl-label-at', 3 + notes + 3);
    set('--wl-label', label);
    set('--wl-top', top);
    set('--wl-high', Math.min(high, down - 2));
  });

  const note = document.getElementById('wl-note')!;
  const years = [...document.querySelectorAll<HTMLButtonElement>('.wl-years button')];
  const pour = (button: HTMLButtonElement) => {
    years.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    note.innerHTML = `<b>${button.dataset.year}</b> ${button.dataset.note}`;
  };
  years.forEach((button, index) => {
    button.addEventListener('click', () => pour(button));
    button.addEventListener('pointerenter', () => pour(button));
    button.addEventListener('keydown', event => {
      const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = years[(index + step + years.length) % years.length];
      next.focus();
      pour(next);
    });
  });
