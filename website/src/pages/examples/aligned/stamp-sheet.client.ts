  import { onSquares } from '../../../lib/aligned-study';
  onSquares(({ down, narrow }) => {
    const top = narrow ? 0 : Math.max(3, Math.floor((down - 27) / 2));
    document.querySelector<HTMLElement>('.stamps')!.style.setProperty('--top', String(top));
  });
