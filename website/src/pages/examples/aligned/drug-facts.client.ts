  import { onSquares } from '../../../lib/aligned-study';

  const moon = document.getElementById('moon') as unknown as SVGSVGElement;
  const barcode = document.getElementById('barcode') as unknown as SVGSVGElement;
  onSquares(({ unit }) => {
    const band = moon.parentElement!;
    const wide = Math.max(4, Math.round(band.clientWidth / unit));
    const high = Math.max(5, Math.round(band.clientHeight / unit));
    moon.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    const r = Math.max(2, Math.floor(high / 3));
    const cx = wide - r - 2;
    const cy = Math.round(high / 2);
    const stars: string[] = [];
    for (let x = 1; x < wide; x++) {
      for (let y = 1; y < high; y++) {
        const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        if (hash > 0.045 || Math.hypot(x - cx, y - cy) < r + 1.5 || (x < 7 && y > high - 4)) continue;
        stars.push(`M ${x - 0.3} ${y} H ${x + 0.3} M ${x} ${y - 0.3} V ${y + 0.3}`);
      }
    }
    moon.innerHTML = `
      <defs><mask id="crescent"><rect width="${wide}" height="${high}" fill="#fff"/><circle cx="${cx - Math.round(r / 2)}" cy="${cy - Math.round(r / 2)}" r="${r}" fill="#000"/></mask></defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd400" mask="url(#crescent)"/>
      <path d="${stars.join(' ')}" stroke="#fff" stroke-width="0.12" stroke-linecap="round"/>`;
  });

  const digits = '041260772153';
  const PATTERN = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'];
  const widths = [1, 1, 1, ...digits.slice(0, 6).split('').flatMap(d => PATTERN[+d].split('').map(Number)), 1, 1, 1, 1, 1, ...digits.slice(6).split('').flatMap(d => PATTERN[+d].split('').map(Number)), 1, 1, 1];
  let x = 0;
  const bars: string[] = [];
  widths.forEach((w, i) => {
    const guard = i < 3 || (i >= 27 && i < 32) || i >= widths.length - 3;
    if (i % 2 === 0) bars.push(`<rect x="${x / 8}" y="0" width="${w / 8}" height="${guard ? 3 : 2.5}"/>`);
    x += w;
  });
  const span = Math.ceil(x / 8);
  barcode.setAttribute('viewBox', `0 0 ${span} 3`);
  barcode.parentElement!.style.setProperty('--bars', String(span));
  barcode.innerHTML = bars.join('');
