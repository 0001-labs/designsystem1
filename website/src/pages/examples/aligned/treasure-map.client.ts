  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const root = document.documentElement;
  const paper = document.getElementById('paper')!;

  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  onSquares(({ across, down, narrow }) => {
    const w = across - 2;
    const h = narrow ? 60 : down - 2;
    seed = 7;
    const pts: string[] = [];
    const edge = (n: number, f: (t: number, j: number) => [number, number]) => {
      for (let i = 0; i < n; i++) pts.push(f(i / n, rand() * 0.66).map((v, k) => `${(v / (k ? h : w) * 100).toFixed(2)}%`).join(' '));
    };
    edge(w * 2, (t, j) => [t * w, j]);
    edge(h * 2, (t, j) => [w - j, t * h]);
    edge(w * 2, (t, j) => [w - t * w, h - j]);
    edge(h * 2, (t, j) => [j, h - t * h]);
    paper.style.clipPath = `polygon(${pts.join(',')})`;
    root.style.setProperty('--tmy', String(Math.max(3, Math.floor((down - 28) / 2) + 1)));
    root.style.setProperty('--tmn', String(Math.min(18, across - 50)));
  });

  if (!reducedMotion()) root.classList.add('tm-walk');

  const legs = [...document.querySelectorAll<HTMLButtonElement>('.tm-legs button')];
  const map = document.querySelector('.tm-map')!;
  const pick = (leg: string | null) => {
    map.toggleAttribute('data-picking', leg !== null);
    map.querySelectorAll<SVGElement>('[data-leg]').forEach(el => el.classList.toggle('on', el.dataset.leg === leg));
    legs.forEach(button => button.classList.toggle('on', button.dataset.leg === leg));
  };
  legs.forEach(button => {
    button.addEventListener('mouseenter', () => pick(button.dataset.leg!));
    button.addEventListener('focus', () => pick(button.dataset.leg!));
    button.addEventListener('mouseleave', () => pick(null));
    button.addEventListener('blur', () => pick(null));
    button.addEventListener('keydown', event => {
      const i = legs.indexOf(button);
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { legs[Math.min(legs.length - 1, i + 1)].focus(); event.preventDefault(); }
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { legs[Math.max(0, i - 1)].focus(); event.preventDefault(); }
    });
  });
