  import { onSquares } from '../../../lib/aligned-study';

  const mast = document.getElementById('mast') as HTMLElement;
  const fit = () => {
    const word = document.getElementById('mastWord') as HTMLElement;
    mast.style.fontSize = '100px';
    const wide = mast.getBoundingClientRect().width;
    const natural = word.getBoundingClientRect().width;
    mast.style.fontSize = `${Math.floor((100 * wide) / natural)}px`;
  };

  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
  const R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
  const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const digits = '9771234214006'.split('').map(Number);
  let bits = '101';
  digits.slice(1, 7).forEach((d, i) => { bits += PARITY[digits[0]][i] === 'L' ? L[d] : G[d]; });
  bits += '01010';
  digits.slice(7).forEach(d => { bits += R[d]; });
  bits += '101';
  const guards = new Set([0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94]);
  const svg = document.getElementById('barcode') as unknown as SVGSVGElement;
  svg.setAttribute('viewBox', `0 0 ${bits.length} 40`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.innerHTML = [...bits].map((b, i) => (b === '1' ? `<rect x="${i}" y="0" width="1" height="${guards.has(i) ? 40 : 35}"/>` : '')).join('');

  onSquares(() => requestAnimationFrame(fit));
  document.fonts?.ready.then(fit);
