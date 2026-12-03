  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const hero = document.getElementById('hero')!;
  let revealed = false;
  onSquares(() => {
    if (revealed) return;
    revealed = true;
    if (reducedMotion()) { hero.classList.add('shown'); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('shown', 'moving')));
  });

  const swatches = [...document.querySelectorAll<HTMLButtonElement>('.swatch')];
  swatches.forEach(swatch => swatch.addEventListener('click', () => {
    swatches.forEach(other => { other.classList.toggle('picked', other === swatch); other.setAttribute('aria-pressed', String(other === swatch)); });
    hero.style.setProperty('--wash', swatch.style.getPropertyValue('--c'));
    hero.classList.toggle('washed', swatch !== swatches[0]);
  }));
