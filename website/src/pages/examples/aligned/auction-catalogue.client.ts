  import { onSquares } from '../../../lib/aligned-study';

  const stage = document.getElementById('ac') as HTMLElement;
  const pages: Record<string, number> = { 112: 46, 113: 48, 114: 51, 115: 52 };

  onSquares(({ across }) => {
    const half = Math.floor(across / 2) + 1;
    stage.style.setProperty('--ds-05', String(half));
    stage.style.setProperty('--ac-left-end', String(half - 2));
    stage.style.setProperty('--ac-right', String(half + 2));
  });

  const buttons = [...document.querySelectorAll<HTMLButtonElement>('.ac-lots button')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const lot = button.dataset.lot!;
    document.querySelectorAll<HTMLElement>('.ac-plate, .ac-lot').forEach(element => { element.hidden = element.dataset.lot !== lot; });
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    document.getElementById('folio-left')!.textContent = String(pages[lot]);
    document.getElementById('folio-right')!.textContent = String(pages[lot] + 1);
  }));
