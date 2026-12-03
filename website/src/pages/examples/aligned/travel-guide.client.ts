  import { onSquares } from '../../../lib/aligned-study';

  const map = document.getElementById('map') as unknown as SVGSVGElement;
  const entries = [...document.querySelectorAll<HTMLElement>('.tg-entry')];
  const stage = document.querySelector<HTMLElement>('.tg')!;

  const SIGHTS: [number, number, number][] = [[1, 0.8, 0.56], [2, 0.5, 0.72], [3, 0.36, 0.42], [4, 0.66, 0.88], [5, 0.84, 0.3], [6, 0.19, 0.12]];

  function cloud(cx: number, cy: number, w: number, kind: number) {
    if (kind === 1) return `<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${w * 0.22}" /><ellipse cx="${cx}" cy="${cy - w * 0.28}" rx="${w * 0.8}" ry="${w * 0.16}" />`;
    if (kind === 5) return `<path d="M ${cx - w * 1.4} ${cy + w * 0.4} Q ${cx} ${cy - w * 0.5} ${cx + w * 1.4} ${cy + w * 0.4} Z" class="dark" />`;
    if (kind === 6) {
      const top = cy - w, s = w / 8;
      return `<path d="M ${cx - 1.4 * s} ${cy} C ${cx - 2.2 * s} ${cy - 0.8 * s} ${cx - 1.6 * s} ${cy - 1.8 * s} ${cx - 1 * s} ${cy - 2 * s} C ${cx - 1.2 * s} ${cy - 4 * s} ${cx - 0.9 * s} ${top + 2.4 * s} ${cx - 0.6 * s} ${top + 1.2 * s} C ${cx - 1.6 * s} ${top + 0.9 * s} ${cx - 2.6 * s} ${top + 0.5 * s} ${cx - 3 * s} ${top} L ${cx + 4 * s} ${top} C ${cx + 3 * s} ${top + 0.6 * s} ${cx + 1.6 * s} ${top + 1 * s} ${cx + 0.8 * s} ${top + 1.3 * s} C ${cx + 1.1 * s} ${top + 2.6 * s} ${cx + 1.3 * s} ${cy - 4 * s} ${cx + 1.2 * s} ${cy - 2 * s} C ${cx + 1.9 * s} ${cy - 1.8 * s} ${cx + 2.3 * s} ${cy - 0.7 * s} ${cx + 1.5 * s} ${cy} Z" />`;
    }
    let out = '';
    const count = kind === 2 ? 5 : kind === 3 ? 3 : 4;
    for (let i = 0; i < count; i++) {
      const x = cx - w + (i * 2 * w) / (count - 1);
      const r = kind === 3 ? w * 0.28 : w * 0.22;
      out += kind === 3 ? `<rect x="${x - r}" y="${cy - r * (2 + i % 2)}" width="${r * 2}" height="${r * (2 + i % 2)}" rx="${r}" />` : `<circle cx="${x}" cy="${cy}" r="${r}" />`;
    }
    return kind === 4 ? `<rect x="${cx - w * 1.3}" y="${cy - w * 0.12}" width="${w * 2.6}" height="${w * 0.24}" rx="${w * 0.12}" class="grey" />` : out;
  }

  function drawMap(width: number, height: number) {
    map.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const ground = height - 1.5;
    const sky = ground - 0.5;
    let out = `<rect width="${width}" height="${ground}" class="sky" />`;
    let labels = '';
    for (const km of [2, 4, 6, 8]) {
      const y = ground - (km / 9) * sky;
      out += `<path d="M 0 ${y} H ${width}" class="${km === 2 || km === 6 ? 'floor' : 'contour'}" />`;
      labels += `<text x="${width - 0.25}" y="${y - 0.2}" class="alt" text-anchor="end">${km} km</text>`;
    }
    out += `<path d="M 0 ${ground} L ${width * 0.55} ${ground} L ${width * 0.72} ${ground - 1.6} L ${width * 0.8} ${ground - 1.2} L ${width} ${ground - 0.4} V ${height} H 0 Z" class="land" />`;
    out += `<path d="M ${width * 0.3} ${ground} Q ${width * 0.55} ${ground - 0.1} ${width * 0.72} ${ground - 1.6}" class="path" />`;
    out += `<rect x="${width * 0.3 - 0.25}" y="${ground - 0.5}" width="0.5" height="0.5" class="station" /><text x="${width * 0.3}" y="${ground + 1}" class="place" text-anchor="middle">Station</text>`;
    out += `<text x="${width * 0.72}" y="${ground - 1.9}" class="place" text-anchor="middle">Hesketh Fell</text>`;
    out += '<g class="clouds">';
    const w = width / 11;
    for (const [n, fx, fy] of SIGHTS) out += `<g class="cl" data-n="${n}">${cloud(fx * width, ground - fy * sky, n === 6 ? sky * 0.84 : w, n)}</g>`;
    out += '</g>';
    for (const [n, fx, fy] of SIGHTS) {
      const x = n === 6 ? fx * width + w * 1.2 : fx * width + w * 1.55, y = n === 6 ? ground - sky * 0.88 : ground - fy * sky - w * 0.5;
      out += `<g class="pin" data-n="${n}"><circle cx="${x}" cy="${y}" r="0.5" /><text x="${x}" y="${y + 0.2}" text-anchor="middle">${n}</text></g>`;
    }
    map.innerHTML = out + labels;
  }

  function light(n: string | null) {
    entries.forEach(entry => entry.classList.toggle('lit', entry.dataset.n === n));
    map.querySelectorAll<SVGGElement>('.pin, .cl').forEach(pin => pin.classList.toggle('lit', pin.dataset.n === n));
  }
  entries.forEach(entry => {
    entry.addEventListener('pointerenter', () => light(entry.dataset.n!));
    entry.addEventListener('focus', () => light(entry.dataset.n!));
    entry.addEventListener('pointerleave', () => light(null));
    entry.addEventListener('blur', () => light(null));
  });
  map.addEventListener('pointermove', event => {
    const pin = (event.target as Element).closest?.('.pin, .cl') as SVGGElement | null;
    light(pin?.dataset.n ?? null);
  });
  map.addEventListener('pointerleave', () => light(null));

  onSquares(({ across, narrow }) => {
    const page = narrow ? across - 2 : Math.floor((across - 2) / 2);
    const col = narrow ? across - 4 : Math.floor((page - 5 - 2) / 2);
    stage.style.setProperty('--tg-page', String(page));
    stage.style.setProperty('--tg-col', String(col));
    const left = document.querySelector<HTMLElement>('.tg-left')!, right = document.querySelector<HTMLElement>('.tg-right')!;
    left.style.gridColumn = narrow ? '' : `2 / span ${page}`;
    right.style.gridColumn = narrow ? '' : `${2 + page} / span ${page}`;
    drawMap(col, narrow ? 10 : 11);
  });
