  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const scene = document.getElementById('scene') as unknown as SVGSVGElement;
  const roadNarrow = document.getElementById('road-narrow') as unknown as SVGSVGElement;
  const stage = document.getElementById('gantry')!;
  const place = (id: string, column: number, row: number, wide: number, high: number) => {
    const node = document.getElementById(id)!;
    node.style.gridColumn = `${column} / span ${wide}`;
    node.style.gridRow = `${row} / span ${high}`;
  };
  const clear = (...ids: string[]) => ids.forEach(id => { const node = document.getElementById(id)!; node.style.gridColumn = ''; node.style.gridRow = ''; });

  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const SPINES = ['#5b2a2a', '#2c3a52', '#6b5a2a', '#28453a', '#4a3a55', '#7a6a50', '#3a2f2a', '#59433a', '#2f4a52'];

  function shelves(x0: number, x1: number, y0: number, y1: number, seed: number) {
    const random = seeded(seed);
    let out = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#1c1410"/>`;
    for (let board = y0 + 4; board <= y1; board += 4) {
      let x = x0;
      while (x < x1) {
        const gap = random() < 0.07;
        const wide = random() < 0.18 ? 2 : 1;
        if (!gap && x + wide <= x1) {
          const high = random() < 0.55 ? 3 : 2;
          const colour = SPINES[Math.floor(random() * SPINES.length)];
          out += `<rect x="${x}" y="${board - high}" width="${wide}" height="${high}" fill="${colour}"/>`;
          if (random() < 0.6) out += `<rect x="${x + 0.2}" y="${board - high + 0.5}" width="${wide - 0.4}" height="0.1" fill="#b89a5a" opacity="0.55"/><rect x="${x + 0.2}" y="${board - 0.6}" width="${wide - 0.4}" height="0.1" fill="#b89a5a" opacity="0.55"/>`;
          out += `<rect x="${x + wide - 0.06}" y="${board - high}" width="0.06" height="${high}" fill="#000" opacity="0.5"/>`;
        }
        x += wide;
      }
      out += `<rect x="${x0}" y="${board - 0.25}" width="${x1 - x0}" height="0.25" fill="#3d2a1e"/>`;
    }
    return out;
  }

  function verge(x0: number, x1: number, y0: number, y1: number, seed: number, flip: boolean) {
    const random = seeded(seed);
    let out = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#1c1410"/>`;
    for (let y = y0; y < y1; y++) {
      const length = Math.min(x1 - x0, 2 + Math.floor(random() * 3));
      const colour = SPINES[Math.floor(random() * SPINES.length)];
      const x = flip ? x1 - length : x0;
      out += `<rect x="${x}" y="${y}" width="${length}" height="1" fill="${colour}"/><rect x="${x}" y="${y + 0.94}" width="${length}" height="0.06" fill="#000" opacity="0.5"/>`;
    }
    return out;
  }

  function road(x0: number, lane: number, y0: number, y1: number) {
    const x1 = x0 + lane * 3;
    let out = `<rect x="${x0 - 1}" y="${y0}" width="${lane * 3 + 2}" height="${y1 - y0}" fill="#2a2a2c"/>`;
    const random = seeded(y1 * 31 + x0);
    for (let y = y0; y < y1; y++) for (let x = x0 - 1; x < x1 + 1; x++) if (random() < 0.12) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="#fff" opacity="0.025"/>`;
    out += `<rect x="${x0 - 0.38}" y="${y0}" width="0.25" height="${y1 - y0}" fill="#e3b437"/>`;
    out += `<rect x="${x1 + 0.13}" y="${y0}" width="0.25" height="${y1 - y0}" fill="#e9e7df"/>`;
    for (let y = y0 + 1; y < y1; y += 6) out += `<rect x="${x0 + lane - 0.125}" y="${y}" width="0.25" height="${Math.min(2, y1 - y)}" fill="#e9e7df"/>`;
    for (let y = y0 + 1; y < y1; y += 2) out += `<rect x="${x0 + lane * 2 - 0.25}" y="${y}" width="0.5" height="${Math.min(1, y1 - y)}" fill="#e9e7df"/>`;
    const room = y1 - y0;
    const arrowAt = y0 + Math.max(4, room - 9);
    const straight = (cx: number, y: number) => `<path d="M${cx - 0.2} ${y + 5} V${y + 1.6} H${cx - 0.6} L${cx} ${y} L${cx + 0.6} ${y + 1.6} H${cx + 0.2} V${y + 5} Z" fill="#e9e7df"/>`;
    out += straight(x0 + lane / 2, arrowAt) + straight(x0 + lane * 1.5, arrowAt);
    const cx = x0 + lane * 2.5;
    out += `<path d="M${cx - 0.2} ${arrowAt + 5} V${arrowAt + 2.2} Q${cx - 0.2} ${arrowAt + 1.3} ${cx + 0.5} ${arrowAt + 0.9} L${cx + 0.3} ${arrowAt + 0.4} L${cx + 1.5} ${arrowAt + 0.5} L${cx + 0.8} ${arrowAt + 1.6} L${cx + 0.7} ${arrowAt + 1.2} Q${cx + 0.2} ${arrowAt + 1.5} ${cx + 0.2} ${arrowAt + 2.3} V${arrowAt + 5} Z" fill="#e9e7df"/>`;
    const wordAt = arrowAt - 6;
    if (wordAt > y0 + 1) out += `<text x="${cx}" y="${wordAt + 4}" class="gantry-paint" transform="translate(${cx} ${wordAt + 4}) scale(1 3) translate(${-cx} ${-(wordAt + 4)})">EXIT</text>`;
    if (wordAt - 5 > y0 + 1) out += `<text x="${cx}" y="${wordAt - 1}" class="gantry-paint" transform="translate(${cx} ${wordAt - 1}) scale(1 3) translate(${-cx} ${-(wordAt - 1)})">ONLY</text>`;
    return out;
  }

  function truss(x0: number, x1: number, y: number) {
    let out = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="0.25" fill="#8d949a"/><rect x="${x0}" y="${y + 1.75}" width="${x1 - x0}" height="0.25" fill="#8d949a"/>`;
    let path = '';
    for (let x = x0; x < x1; x++) path += `M${x} ${y + 0.12} L${x + 1} ${y + 1.88} M${x + 1} ${y + 0.12} L${x} ${y + 1.88} `;
    out += `<path d="${path}" stroke="#6c737a" stroke-width="0.08" fill="none"/>`;
    return out;
  }

  onSquares(({ across, down, narrow }) => {
    const signs = ['sign-a', 'sign-b', 'sign-c', 'distance', 'limit', 'services'];
    if (narrow) {
      clear(...signs);
      document.getElementById('services')!.hidden = false;
      document.getElementById('limit')!.hidden = false;
      const W = across;
      scene.setAttribute('viewBox', `0 0 ${W} 6`);
      scene.innerHTML = shelves(0, W, 0, 4, 7) + truss(0, W, 4);
      const lane = Math.floor((W - 2) / 3);
      const x0 = Math.floor((W - lane * 3) / 2);
      roadNarrow.setAttribute('viewBox', `0 0 ${W} 18`);
      roadNarrow.innerHTML = `<rect width="${W}" height="18" fill="#1c1410"/>` + road(x0, lane, 0, 18);
      return;
    }

    const left = 16;
    const lane = Math.floor((across - left - 2) / 3);
    const x0 = left;
    const x1 = x0 + lane * 3;
    const top = 4;
    const signTop = top + 2;
    const signHigh = 11;
    const roadTop = signTop + signHigh + 1;

    scene.setAttribute('viewBox', `0 0 ${across} ${down}`);
    let out = shelves(0, across, 0, roadTop, 3);
    out += verge(0, x0 - 1, roadTop, down, 11, false);
    out += `<rect x="1" y="${roadTop}" width="${x0 - 3}" height="${down - roadTop}" fill="#4a1d24"/>`;
    let lozenges = '';
    for (let y = roadTop + 1; y < down; y += 2) for (let x = 2; x < x0 - 2; x += 2) lozenges += `M${x} ${y - 0.5} L${x + 0.5} ${y} L${x} ${y + 0.5} L${x - 0.5} ${y} Z `;
    out += `<path d="${lozenges}" fill="#5c2730"/>`;
    out += verge(x1 + 1, across, roadTop, down, 13, true);
    out += road(x0, lane, roadTop, down);
    out += `<rect x="${x0 - 2}" y="${top - 1}" width="1" height="${down - top + 1}" fill="#767d84"/><rect x="${x1 + 1}" y="${top - 1}" width="1" height="${down - top + 1}" fill="#767d84"/>`;
    out += `<rect x="${x0 - 2.25}" y="${top - 1}" width="0.25" height="${down - top + 1}" fill="#4d5359"/><rect x="${x1 + 2}" y="${top - 1}" width="0.25" height="${down - top + 1}" fill="#4d5359"/>`;
    out += truss(x0 - 2, x1 + 2, top);
    for (let k = 0; k < 3; k++) {
      const a = x0 + k * lane + 2, b = x0 + (k + 1) * lane - 3;
      const hangTop = k === 2 ? top + 2 : top + 2;
      out += `<rect x="${a}" y="${hangTop}" width="0.25" height="1" fill="#8d949a"/><rect x="${b}" y="${hangTop}" width="0.25" height="1" fill="#8d949a"/>`;
    }
    const distanceRow = roadTop + 1;
    const limitRow = distanceRow + 8;
    const servicesRow = limitRow + 9;
    out += `<rect x="6.5" y="${distanceRow + 5}" width="0.5" height="2" fill="#767d84"/>`;
    out += `<rect x="4" y="${limitRow + 7}" width="0.5" height="${Math.max(0, Math.min(2, down - limitRow - 7))}" fill="#767d84"/>`;
    out += `<rect x="11" y="${limitRow + 7}" width="0.5" height="${Math.max(0, Math.min(2, down - limitRow - 7))}" fill="#767d84"/>`;
    scene.innerHTML = out;

    place('sign-a', x0 + 2, signTop + 2, lane - 2, signHigh - 1);
    place('sign-b', x0 + lane + 2, signTop + 2, lane - 2, signHigh - 1);
    place('sign-c', x0 + lane * 2 + 2, signTop + 2, lane - 2, signHigh - 1);
    place('distance', 2, distanceRow + 1, x0 - 5, 5);
    place('limit', 2, limitRow + 1, 5, 7);
    place('services', 8, limitRow + 1, x0 - 9, 7);
    document.getElementById('services')!.hidden = limitRow + 8 > down;
    document.getElementById('limit')!.hidden = limitRow + 8 > down;
    void servicesRow;
  });

  if (!reducedMotion()) stage.classList.add('gantry-sweep');
