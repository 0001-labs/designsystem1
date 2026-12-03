  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const burst = document.getElementById('burst') as unknown as SVGSVGElement;
  const stage = document.querySelector<HTMLElement>('.fl')!;
  let risen = false;
  onSquares(({ across, down, narrow }) => {
    const w = across, h = narrow ? 20 : down;
    const horizon = narrow ? 14 : 14;
    const R = narrow ? 5 : Math.min(12, Math.floor(down / 3.6));
    const cx = narrow ? across - 7 : across - R - 3;
    const cy = horizon;
    burst.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const rays: string[] = [];
    const far = Math.hypot(w, h) * 1.2;
    const N = 28;
    for (let i = 0; i < N; i += 2) {
      const a1 = (i / N) * Math.PI * 2, a2 = ((i + 1) / N) * Math.PI * 2;
      rays.push(`M${cx} ${cy}L${(cx + Math.cos(a1) * far).toFixed(2)} ${(cy + Math.sin(a1) * far).toFixed(2)}L${(cx + Math.cos(a2) * far).toFixed(2)} ${(cy + Math.sin(a2) * far).toFixed(2)}Z`);
    }
    const gaps = narrow ? [1, 3] : [1, 3, 6];
    const cuts = gaps.map(g => `<rect x="${cx - R - 1}" y="${cy - g}" width="${2 * R + 2}" height="1" fill="#000"/>`).join('');
    burst.innerHTML = `
      <defs>
        <clipPath id="fl-frame"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath>
        <mask id="fl-slats" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="${w}" height="${cy}" fill="#fff"/>${cuts}</mask>
      </defs>
      <g clip-path="url(#fl-frame)"><path class="fl-rays" d="${rays.join('')}"/></g>
      <g mask="url(#fl-slats)"><g class="fl-sun"><circle cx="${cx}" cy="${cy}" r="${R}"/><circle class="fl-core" cx="${cx}" cy="${cy}" r="${R - 2}"/></g></g>`;
    if (!narrow) stage.style.setProperty('--tg', String(Math.max(1, Math.floor((down - 3 - 15 - 19) / 4))));
    if (!risen && !reducedMotion()) {
      const unit = burst.getBoundingClientRect().height / h;
      burst.querySelector('.fl-sun')!.animate([{ transform: `translateY(${R * unit}px)` }, { transform: 'translateY(0)' }], { duration: 1800, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
      burst.querySelector('.fl-rays')!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1800, easing: 'ease-out' });
    }
    risen = true;
  });
