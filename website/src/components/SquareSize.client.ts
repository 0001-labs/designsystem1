import { getSquareSize, setSquareSize, squareSizes } from '../../../ds1/1-root/scaling';
import { onChoice } from '../lib/example-controls';

document.querySelectorAll<HTMLElement>('[data-square-size]').forEach(control => {
  const show = () => control.setAttribute('value', String(getSquareSize()));
  onChoice(control, value => {
    const size = squareSizes.find(size => String(size) === value);
    if (!size) return;
    const { top } = control.getBoundingClientRect();
    setSquareSize(size);
    window.scrollBy({ top: control.getBoundingClientRect().top - top, behavior: 'instant' });
  });
  window.addEventListener('scaling-changed', show);
  show();
});
