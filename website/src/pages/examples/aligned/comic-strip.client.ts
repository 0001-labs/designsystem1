  import { onSquares } from '../../../lib/aligned-study';

  const INK = '#111';
  type Box = { w: number; h: number };

  // A blackbird (or, with `sparrow`, a house sparrow) about four squares long at size 1, facing right.
  function bird(x: number, y: number, s: number, opts: { open?: boolean; flip?: boolean; sparrow?: boolean; sweat?: boolean } = {}) {
    const body = opts.sparrow ? '#b07a3f' : '#161616';
    const head = opts.sparrow ? '#8a8f96' : '#161616';
    const beak = opts.sparrow ? '#3a2a1a' : '#ffb000';
    const beakPath = opts.open
      ? `<path d="M2 -1.25 L3.2 -1.6 L2.1 -0.95 Z M2 -0.85 L3 -0.2 L2 -0.6 Z" fill="${beak}" stroke="${INK}" stroke-width="0.08" stroke-linejoin="round"/>`
      : `<path d="M2.05 -1.15 L2.95 -0.9 L2.05 -0.7 Z" fill="${beak}" stroke="${INK}" stroke-width="0.08" stroke-linejoin="round"/>`;
    return `<g transform="translate(${x} ${y}) scale(${opts.flip ? -s : s} ${s})">
      <path d="M-1.2 0 L-3 1 L-2.6 1.4 L-0.8 0.6 Z" fill="${body}" stroke="${INK}" stroke-width="0.1" stroke-linejoin="round"/>
      <path d="M0.1 0.9 V1.9 M-0.4 0.9 V1.9 M-0.2 1.9 H0.5 M-0.7 1.9 H0" stroke="${INK}" stroke-width="0.12" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="1.7" ry="1.15" transform="rotate(-14)" fill="${body}" stroke="${INK}" stroke-width="0.1"/>
      <path d="M-1.1 -0.3 Q -0.2 0.5 0.9 -0.1" fill="none" stroke="${opts.sparrow ? '#5a3a1a' : '#4a5c8a'}" stroke-width="0.14" stroke-linecap="round"/>
      <circle cx="1.35" cy="-0.95" r="0.85" fill="${head}" stroke="${INK}" stroke-width="0.1"/>
      ${opts.sparrow ? '<path d="M1.6 -0.55 Q 1.9 -0.2 1.5 0.05 Q 1.2 -0.2 1.6 -0.55 Z" fill="#111"/><path d="M0.6 -1.1 Q 1.3 -1.9 2.1 -1.2" fill="#7a4a22"/>' : ''}
      <path d="M0.9 -1.55 Q 1.4 -1.9 1.95 -1.5" fill="none" stroke="${opts.sparrow ? '#cfd3d8' : '#5a6f9e'}" stroke-width="0.12" stroke-linecap="round"/>
      ${beakPath}
      <circle cx="1.6" cy="-1.1" r="0.24" fill="${opts.sparrow ? '#fff' : '#ffb000'}" stroke="${INK}" stroke-width="0.06"/>
      <circle cx="1.65" cy="-1.1" r="0.12" fill="${INK}"/>
      ${opts.sweat ? '<path d="M0.6 -2.2 Q 0.35 -1.8 0.6 -1.65 Q 0.85 -1.8 0.6 -2.2 Z" fill="#7fd3ff" stroke="#111" stroke-width="0.06"/>' : ''}
    </g>`;
  }

  // A terrace of houses along the panel's foot, each a whole number of squares; windows one square.
  function terrace(box: Box, lit: boolean, from = 0) {
    const widths = [6, 5, 7, 5, 6, 8, 5, 6, 7, 5, 6];
    const heights = [7, 9, 8, 10, 7, 9, 8, 10, 7, 9, 8];
    let x = -1, i = from, out = '';
    const chimneys: { x: number; y: number }[] = [];
    while (x < box.w) {
      const w = widths[i % widths.length];
      const h = Math.min(heights[i % heights.length], box.h - 4);
      const top = box.h - h;
      out += `<path d="M${x} ${box.h} V${top + 2} L${x + w / 2} ${top} L${x + w} ${top + 2} V${box.h} Z" fill="${i % 2 ? '#24307a' : '#1b2563'}" stroke="${INK}" stroke-width="0.12"/>`;
      if (i % 3 === 1) { out += `<rect x="${x + w - 2}" y="${top - 1}" width="1" height="2" fill="#7a2a2a" stroke="${INK}" stroke-width="0.1"/>`; chimneys.push({ x: x + w - 1.5, y: top - 1 }); }
      for (let wy = top + 3; wy < box.h - 1; wy += 2) {
        for (let wx = x + 1; wx < x + w - 1; wx += 2) {
          const on = lit && (Math.sin(wx * 3.1 + wy * 1.7) > -0.85);
          out += `<rect x="${wx}" y="${wy}" width="1" height="1" fill="${on ? '#ffe600' : '#0e1540'}" stroke="${INK}" stroke-width="0.08"/>`;
        }
      }
      x += w;
      i++;
    }
    return { svg: out, chimneys };
  }

  function burst(cx: number, cy: number, r: number, rays = 24, colour = '#ffe600') {
    let d = '';
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2, b = ((i + 0.5) / rays) * Math.PI * 2;
      d += `M${cx} ${cy} L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} L${cx + Math.cos(b) * r} ${cy + Math.sin(b) * r} Z `;
    }
    return `<path d="${d}" fill="${colour}"/>`;
  }

  const notes = (pts: [number, number, number][]) => pts.map(([x, y, s]) => `<text x="${x}" y="${y}" font-size="${s}" fill="${INK}" font-family="'Inter Arrows', Bangers, sans-serif">♪</text>`).join('');

  const SCENES: Record<string, (box: Box) => string> = {
    '1': box => {
      const t = terrace(box, false, 2);
      const c = t.chimneys[0] ?? { x: box.w - 4, y: box.h - 9 };
      return `<circle cx="${Math.round(box.w * 0.62)}" cy="${box.h - 6}" r="4" fill="#ffe600" stroke="${INK}" stroke-width="0.12"/>${t.svg}${bird(c.x, c.y - 0.95, 0.5)}`;
    },
    '2': box => {
      const s = Math.max(1.6, Math.min(box.h / 5.2, box.w / 7.5));
      return `<rect x="${Math.round(box.w * 0.25)}" y="${box.h - 2}" width="${box.w}" height="2" fill="#7a2a2a" stroke="${INK}" stroke-width="0.12"/>
        <path d="M${Math.round(box.w * 0.25)} ${box.h - 1} H${box.w}" stroke="${INK}" stroke-width="0.08"/>
        ${bird(box.w * 0.6 - 0.6 * s, box.h - 2 - 1.9 * s, s)}`;
    },
    '3': box => {
      const s = Math.max(1.4, Math.min(box.h / 6, box.w / 7));
      const cx = box.w * 0.45, cy = box.h * 0.62;
      return `${burst(cx + 2 * s, cy - s, Math.hypot(box.w, box.h))}
        ${bird(cx, cy, s, { open: true })}
        ${notes([[box.w - 4, box.h * 0.55, 3], [box.w - 6, box.h * 0.8, 2], [2, box.h - 2, 2.5]])}`;
    },
    '4': box => terrace(box, true, 0).svg,
    '5': box => {
      const s = Math.max(1, Math.min(box.h / 9, box.w / 11));
      const roof = box.h - 3;
      return `<rect x="0" y="${roof}" width="${box.w}" height="3" fill="#24307a" stroke="${INK}" stroke-width="0.12"/>
        <rect x="${Math.round(box.w * 0.3)}" y="${roof - 3}" width="${Math.max(6, Math.round(box.w * 0.4))}" height="3" fill="#7a2a2a" stroke="${INK}" stroke-width="0.12"/>
        ${bird(box.w * 0.3 + s, roof - 3 - 1.9 * s, s, { sweat: true })}
        ${bird(box.w * 0.82, roof - 1.9 * s * 0.55, s * 0.55, { flip: true, sparrow: true })}`;
    },
  };

  // Balloons: an oval (or, for a shout, a jagged star) and a tail to the speaker, drawn behind the
  // words. Stroke first, then fill, so the tail and the oval share one outline.
  function drawBalloon(el: HTMLElement, unit: number) {
    const w = Math.round(el.offsetWidth / unit), h = Math.round(el.offsetHeight / unit);
    const [tx, ty] = (el.dataset.tail ?? `${w / 2},${h + 2}`).split(',').map(Number);
    const shout = el.classList.contains('shout');
    let shape: string;
    if (shout) {
      const points: string[] = [];
      const n = 22;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const k = i % 2 ? 0.86 : 1.04;
        points.push(`${w / 2 + Math.cos(a) * (w / 2) * k},${h / 2 + Math.sin(a) * (h / 2) * k}`);
      }
      shape = `<polygon points="${points.join(' ')}"/>`;
    } else shape = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}"/>`;
    const tail = `<path d="M${Math.max(1, Math.min(w - 1, tx)) - 0.8} ${h / 2} L${tx} ${ty} L${Math.max(1, Math.min(w - 1, tx)) + 0.8} ${h / 2} Z"/>`;
    let svg = el.querySelector<SVGSVGElement>(':scope > svg');
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.prepend(svg); }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<g stroke="${INK}" stroke-width="0.24" fill="${INK}">${tail}${shape}</g><g fill="#fff">${tail}${shape}</g>`;
  }

  const panels = [...document.querySelectorAll<HTMLElement>('.panel')];

  onSquares(({ unit, across, down, narrow }) => {
    const W = across - 2;
    const top = 6;
    let boxes: { col: number; row: number; w: number; h: number }[];
    if (narrow) {
      const highs = [13, 15, 15, 15, 18];
      let row = top;
      boxes = panels.map((_, i) => { const box = { col: 2, row, w: W, h: highs[i] }; row += highs[i] + 1; return box; });
    } else {
      const H = down - top;
      const h1 = Math.floor((H - 1) / 2), h2 = H - 1 - h1;
      const a = Math.floor((W - 2) * 0.3), b = Math.floor((W - 2) * 0.33), c = W - 2 - a - b;
      const d = Math.floor((W - 1) * 0.64), e = W - 1 - d;
      boxes = [
        { col: 2, row: top, w: a, h: h1 },
        { col: 2 + a + 1, row: top, w: b, h: h1 },
        { col: 2 + a + b + 2, row: top, w: c, h: h1 },
        { col: 2, row: top + h1 + 1, w: d, h: h2 },
        { col: 2 + d + 1, row: top + h1 + 1, w: e, h: h2 },
      ];
    }
    panels.forEach((panel, i) => {
      const box = boxes[i];
      panel.style.gridColumn = `${box.col} / span ${box.w}`;
      panel.style.gridRow = `${box.row} / span ${box.h}`;
      panel.style.height = `${box.h * unit}px`;
      panel.style.setProperty('--pw', String(box.w));
      panel.style.setProperty('--ph', String(box.h));
      const scene = panel.querySelector<SVGSVGElement>('.scene')!;
      scene.setAttribute('viewBox', `0 0 ${box.w} ${box.h}`);
      scene.innerHTML = SCENES[scene.dataset.scene!]({ w: box.w, h: box.h });
    });
    document.querySelectorAll<HTMLElement>('.balloon').forEach(el => drawBalloon(el, unit));
  });
