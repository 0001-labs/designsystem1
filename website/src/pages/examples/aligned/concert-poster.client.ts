  import { onSquares } from '../../../lib/aligned-study';

  const BEATS = [1, 1, 2, 3, 5, 8];
  const rings = document.getElementById('rings') as unknown as SVGSVGElement;

  onSquares(({ across, down, narrow }) => {
    const wide = narrow ? across : Math.min(across - 28, 48);
    const high = narrow ? 14 : down;
    rings.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    rings.style.setProperty('--ring-w', String(wide));
    rings.style.setProperty('--ring-h', String(high));
    const paths: string[] = [];
    let radius = 1;
    let beat = 0;
    const reach = Math.hypot(wide, high);
    while (radius < reach) {
      const inner = radius;
      const outer = radius + 1;
      paths.push(`M ${wide - outer} 0 A ${outer} ${outer} 0 0 0 ${wide} ${outer} L ${wide} ${inner} A ${inner} ${inner} 0 0 1 ${wide - inner} 0 Z`);
      radius = outer + BEATS[beat++ % BEATS.length];
    }
    rings.innerHTML = `<path d="${paths.join(' ')}" />`;
  });
