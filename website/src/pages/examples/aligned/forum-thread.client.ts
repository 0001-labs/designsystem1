  import { onSquares } from '../../../lib/aligned-study';
  const wrap = document.querySelector<HTMLElement>('.pb-wrap')!;
  let unit = 20;
  const round = () => {
    wrap.style.minHeight = '';
    wrap.style.minHeight = `${Math.ceil(wrap.getBoundingClientRect().height / unit - 0.01) * unit}px`;
  };
  onSquares(squares => { unit = squares.unit; round(); });
  new ResizeObserver(() => { if (!wrap.style.minHeight) return; const h = wrap.getBoundingClientRect().height; if (Math.abs(h / unit - Math.round(h / unit)) > 0.01) round(); }).observe(wrap);
