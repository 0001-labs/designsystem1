  import { onSquares } from '../../../lib/aligned-study';

  const stage = document.getElementById('sw')!;
  const net = document.getElementById('sw-net') as unknown as SVGSVGElement;
  const NS = 'http://www.w3.org/2000/svg';

  function sprig(x: number, foot: number, tall: number, sway: number, seed: number): string {
    const top = foot - tall;
    const out: string[] = [];
    out.push(`<path d="M ${x} ${foot} Q ${x + sway * 0.4} ${foot - tall * 0.5} ${x + sway} ${top}" class="stem"/>`);
    for (let i = 0; i < 3; i++) {
      const y = foot - 0.6 - i * 0.9;
      out.push(`<ellipse class="leaf" cx="${x - 0.55}" cy="${y}" rx="0.12" ry="0.9" transform="rotate(-24 ${x} ${y + 0.8})"/>`);
      out.push(`<ellipse class="leaf" cx="${x + 0.55}" cy="${y - 0.4}" rx="0.12" ry="0.9" transform="rotate(24 ${x} ${y + 0.4})"/>`);
    }
    const whorls = Math.max(5, Math.round(tall * 0.6));
    for (let i = 0; i < whorls; i++) {
      const t = i / (whorls - 1);
      const along = 0.42 + 0.58 * t;
      const cy = foot - tall * along;
      const cx = x + sway * along * along;
      const size = 1 - 0.55 * t;
      const gap = i < 3 ? 0.35 : 0;
      for (const side of [-1, 1, 0]) {
        const fx = cx + side * 0.28 * size;
        const fy = cy + gap + (side === 0 ? -0.18 : 0);
        out.push(`<ellipse class="${(i + seed + side) % 2 ? 'floret' : 'floret-deep'}" cx="${fx}" cy="${fy}" rx="${0.2 * size}" ry="${0.32 * size}" transform="rotate(${side * 28} ${fx} ${fy})"/>`);
      }
    }
    return out.join('');
  }

  function medal(el: HTMLElement, index: number) {
    const id = `sw-ring-${index}`;
    el.innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-label="${el.dataset.ring?.replace(' · ', ', ')}, ${el.dataset.city} ${el.dataset.year}">
      <defs><path id="${id}" d="M 50 50 m -36 0 a 36 36 0 1 1 72 0 a 36 36 0 1 1 -72 0"/></defs>
      <circle cx="50" cy="50" r="49" class="m-rim"/>
      <circle cx="50" cy="50" r="45" class="m-face"/>
      ${Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return `<circle cx="${50 + 46.6 * Math.cos(a)}" cy="${50 + 46.6 * Math.sin(a)}" r="1.1" class="m-bead"/>`; }).join('')}
      <circle cx="50" cy="50" r="29" class="m-inner"/>
      <text class="m-ring"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${el.dataset.ring}</textPath></text>
      ${Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.62 + i * 0.07); return `<ellipse cx="${50 + 23 * Math.cos(a)}" cy="${50 + 23 * Math.sin(a)}" rx="1.6" ry="3.6" class="m-leaf" transform="rotate(${(a * 180) / Math.PI} ${50 + 23 * Math.cos(a)} ${50 + 23 * Math.sin(a)})"/><ellipse cx="${50 - 23 * Math.cos(a)}" cy="${50 + 23 * Math.sin(a)}" rx="1.6" ry="3.6" class="m-leaf" transform="rotate(${180 - (a * 180) / Math.PI} ${50 - 23 * Math.cos(a)} ${50 + 23 * Math.sin(a)})"/>`; }).join('')}
      <text x="50" y="47" class="m-city">${el.dataset.city}</text>
      <text x="50" y="61" class="m-year">${el.dataset.year}</text>
    </svg>`;
  }
  document.querySelectorAll<HTMLElement>('.sw-medal').forEach(medal);

  onSquares(({ across: A, down: D, narrow }) => {
    const W = narrow ? 12 : Math.min(40, A - 24) & ~1;
    const H = narrow ? 30 : Math.min(21, D - 16);
    const T = narrow ? 3 : Math.min(5, Math.floor((D - H) / 2) - 3);
    const rows = narrow ? H + 2 * T + 6 : D;
    const c1 = Math.floor((A - W) / 2);
    const r1 = Math.floor((rows - H) / 2);
    const c2 = c1 + W;
    const r2 = r1 + H;
    stage.style.setProperty('--fc1', String(c1 + 1));
    stage.style.setProperty('--fc2', String(c2 + 1));
    stage.style.setProperty('--fr1', String(r1 + 1));
    stage.style.setProperty('--fr2', String(r2 + 1));
    stage.style.setProperty('--st1', String(r1 - T + 1));
    stage.style.setProperty('--sb2', String(r2 + T + 1));
    stage.style.setProperty('--net-rows', String(rows));
    stage.style.setProperty('--face-w', String(W));
    stage.style.setProperty('--face-h', String(H));

    const out: string[] = [];
    out.push(`<defs>
      <pattern id="sw-paper" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" class="paper-deep"/>
        <g transform="translate(1 3.4) scale(0.32)">${sprig(0, 0, 6, 0.5, 0)}</g>
        <g transform="translate(3 1.4) scale(0.32)">${sprig(0, 0, 6, -0.5, 1)}</g>
        <circle cx="3" cy="3.5" r="0.08" class="dot"/><circle cx="1" cy="1.5" r="0.08" class="dot"/>
      </pattern>
    </defs>`);
    out.push(`<rect width="${A}" height="${rows}" fill="url(#sw-paper)"/>`);
    out.push(`<rect class="side" x="${c1}" y="${r1 - T}" width="${W}" height="${T}"/>`);
    out.push(`<rect class="side" x="${c1}" y="${r2}" width="${W}" height="${T}"/>`);
    if (!narrow) {
      out.push(`<rect class="end" x="${c1 - T}" y="${r1}" width="${T}" height="${H}"/>`);
      out.push(`<rect class="end" x="${c2}" y="${r1}" width="${T}" height="${H}"/>`);
      out.push(sprig(c1 - T / 2 - 0.6, r2 - 0.5, H - 2, -0.6, 0) + sprig(c1 - T / 2 + 0.9, r2 - 0.5, H - 3.5, 0.8, 1));
      out.push(sprig(c2 + T / 2 - 0.9, r2 - 0.5, H - 3.5, -0.8, 1) + sprig(c2 + T / 2 + 0.6, r2 - 0.5, H - 2, 0.6, 0));
    }
    out.push(`<rect class="face" x="${c1}" y="${r1}" width="${W}" height="${H}"/>`);
    out.push(`<rect class="rule" x="${c1 + 1}" y="${r1 + 1}" width="${W - 2}" height="${H - 2}"/>`);
    out.push(`<rect class="rule-thin" x="${c1 + 1.3}" y="${r1 + 1.3}" width="${W - 2.6}" height="${H - 2.6}"/>`);
    const folds: string[] = [`M ${c1} 0 V ${rows}`, `M ${c2} 0 V ${rows}`, `M 0 ${r1} H ${A}`, `M 0 ${r2} H ${A}`, `M 0 ${r1 - T} H ${A}`, `M 0 ${r2 + T} H ${A}`];
    if (!narrow) {
      folds.push(`M ${c1 - T} ${r1 - T} V ${r2 + T}`, `M ${c2 + T} ${r1 - T} V ${r2 + T}`);
      for (const [x, dir] of [[c1, -1], [c2, 1]] as const) {
        folds.push(`M ${x} ${r1} L ${x + dir * T} ${r1 - T}`, `M ${x} ${r2} L ${x + dir * T} ${r2 + T}`);
        folds.push(`M ${x + dir * T} ${r1} L ${x + dir * 2 * T} ${r1 - T}`, `M ${x + dir * T} ${r2} L ${x + dir * 2 * T} ${r2 + T}`);
      }
    }
    out.push(`<path class="fold" d="${folds.join(' ')}"/>`);
    const mark = (x: number, y: number) => `<g class="register" transform="translate(${x} ${y})"><circle r="0.5"/><path d="M -0.9 0 H 0.9 M 0 -0.9 V 0.9"/></g>`;
    out.push(mark(2, 2), mark(A - 2, 2), mark(2, rows - 2));
    net.setAttribute('viewBox', `0 0 ${A} ${rows}`);
    net.innerHTML = out.join('');
  });
