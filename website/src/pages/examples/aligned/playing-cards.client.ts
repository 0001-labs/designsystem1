  import { onSquares } from '../../../lib/aligned-study';

  const root = document.documentElement;
  onSquares(({ across, narrow }) => {
    const wide = across >= 63;
    root.toggleAttribute('data-pc-compact', !wide && !narrow);
    const width = wide ? 59 : 41;
    const x = Math.max(2, Math.floor((across - width) / 2) + 1);
    root.style.setProperty('--pcx', String(x));
    root.style.setProperty('--pcg', String(x + width - 41));
  });

  const stock = document.getElementById('stock') as HTMLButtonElement;
  const left = document.getElementById('left')!;
  const dealt = [...document.querySelectorAll<HTMLElement>('#waste .pc-card')];
  let next = 3;

  function show() {
    dealt.forEach((card, i) => {
      const at = next - 1 - i;
      card.classList.toggle('pc-gone', i >= next);
      card.style.left = `calc(${Math.max(0, 2 - Math.max(0, at)) * 2} * var(--u))`;
      card.style.zIndex = String(i);
      card.classList.toggle('pc-under', at > 2);
    });
    const remaining = dealt.length - next;
    stock.classList.toggle('pc-empty', remaining === 0);
    left.textContent = remaining ? String(remaining) : 'Turn';
    stock.setAttribute('aria-label', remaining ? `Deal a card from the stock, ${remaining} left` : 'Turn the waste over into the stock');
  }
  stock.addEventListener('click', () => { next = next >= dealt.length ? 0 : next + 1; show(); });
  show();
