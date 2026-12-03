  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const book = document.getElementById('book') as HTMLElement;
  const spreads = [...book.querySelectorAll<HTMLElement>('.spread')];
  const turn = document.getElementById('turn') as HTMLButtonElement;
  let at = 0;
  let busy = false;

  onSquares(({ unit, narrow }) => {
    const box = book.querySelector('.spread:not([hidden]) .left')!.getBoundingClientRect();
    const w = Math.round(box.width / unit) || 30;
    const h = Math.round(box.height / unit) || 36;
    book.querySelectorAll<SVGSVGElement>('.art').forEach(svg => {
      svg.setAttribute('viewBox', narrow ? '0 -36 30 36' : `${-Math.floor((w - 30) / 2)} ${-h} ${w} ${h}`);
    });
  });

  turn.addEventListener('click', () => {
    if (busy) return;
    const next = (at + 1) % spreads.length;
    const show = () => {
      spreads[at].hidden = true;
      spreads[next].hidden = false;
      at = next;
      book.dataset.spread = String(at);
    };
    if (reducedMotion() || document.documentElement.hasAttribute('data-narrow')) { show(); return; }
    busy = true;
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    const front = spreads[at].querySelector('.right')!.cloneNode(true) as HTMLElement;
    const back = spreads[next].querySelector('.left')!.cloneNode(true) as HTMLElement;
    front.classList.add('face', 'front');
    back.classList.add('face', 'back');
    leaf.append(front, back);
    book.append(leaf);
    spreads[next].hidden = false;
    spreads[next].classList.add('under');
    const animation = leaf.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }],
      { duration: 900, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)' },
    );
    animation.onfinish = () => {
      spreads[next].classList.remove('under');
      spreads[next].hidden = true;
      show();
      leaf.remove();
      busy = false;
    };
  });
