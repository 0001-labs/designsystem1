  import { onSquares } from '../../../lib/aligned-study';

  const GENERA = JSON.parse(document.getElementById('ca-genera')!.textContent!) as { key: string; name: string; ab: string; heights: string; note: string }[];
  const $ = (id: string) => document.getElementById(id)!;
  const art = $('art') as unknown as SVGSVGElement, frame = $('frame'), scale = $('scale'), stage = document.querySelector<HTMLElement>('.ca')!;
  const rows = [...document.querySelectorAll<HTMLButtonElement>('.ca-row')];
  const TOP = 12;
  let selected = 'cb';

  const f = (n: number) => n.toFixed(2);
  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /** Heaped cloud: the circles' outer outline only, stippled inside, cut flat at the base. */
  function heap(circles: [number, number, number][], base: number | null, id: string) {
    const c = (extra = '') => circles.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${extra}/>`).join('');
    const minX = Math.min(...circles.map(([x, , r]) => x - r)) - 0.2, maxX = Math.max(...circles.map(([x, , r]) => x + r)) + 0.2;
    const minY = Math.min(...circles.map(([, y, r]) => y - r)) - 0.2;
    const cut = base ?? 999;
    return `<clipPath id="${id}"><rect x="${f(minX)}" y="${f(minY)}" width="${f(maxX - minX)}" height="${f(cut - minY)}"/></clipPath>
      <g clip-path="url(#${id})"><g class="line">${c()}</g><g class="ground">${c()}</g><g class="stipple">${c()}</g><g class="shade">${circles.filter(([, y, r]) => y + r * 0.2 > (base ?? 0) - 1.2).map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y + r * 0.35)}" r="${f(r * 0.75)}"/>`).join('')}</g></g>
      ${base !== null ? `<path d="M ${f(minX + 0.35)} ${f(base)} H ${f(maxX - 0.35)}" class="base"/>` : ''}`;
  }

  function draw(width: number, s: number) {
    const H = TOP * s;
    const y = (km: number) => H - km * s;
    const random = seeded(1896);
    art.setAttribute('viewBox', `0 0 ${width} ${H + 1}`);
    let defs = `<defs>
      <pattern id="dots" width="0.3" height="0.3" patternUnits="userSpaceOnUse"><circle cx="0.15" cy="0.15" r="0.035" fill="#fff"/></pattern>
      <pattern id="fine" width="0.18" height="0.18" patternUnits="userSpaceOnUse"><circle cx="0.09" cy="0.09" r="0.04" fill="#fff"/></pattern>
      <pattern id="hatch" width="0.22" height="0.22" patternUnits="userSpaceOnUse"><path d="M 0 0.11 H 0.22" stroke="#fff" stroke-width="0.03"/></pattern>
      <pattern id="cross" width="0.2" height="0.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M 0 0.1 H 0.2 M 0.1 0 V 0.2" stroke="#fff" stroke-width="0.03"/></pattern>
    </defs>`;
    let out = '';
    // The étages: dotted lines at 2 and 6 km, the band names along the right edge.
    for (const [km, label] of [[6, 'Étage supérieur'], [2, 'Étage moyen'], [0, 'Étage inférieur']] as [number, string][]) {
      if (km) out += `<path d="M 0 ${f(y(km))} H ${width}" class="etage"/>`;
      out += `<text x="${width - 0.3}" y="${f(y(km) - 0.4)}" class="band" text-anchor="end">${label}</text>`;
    }
    const at = (fx: number) => fx * width;
    const g: Record<string, { body: string; lx: number; ly: number; anchor?: string }> = {};

    // Cirrus: hooked filaments.
    {
      let body = '';
      const x0 = at(0.04), ytop = y(10.2);
      for (let i = 0; i < 6; i++) {
        const sx = x0 + i * 0.9 + random() * 0.4, sy = ytop + i * 0.35 * s * 0.4 + random() * 0.5;
        body += `<path d="M ${f(sx)} ${f(sy + 1.4)} C ${f(sx + 1.2)} ${f(sy + 1.3)} ${f(sx + 2.4)} ${f(sy + 0.6)} ${f(sx + 3.2)} ${f(sy - 0.2)} q 0.4 -0.4 0.1 -0.6" class="wisp"/>`;
        body += `<path d="M ${f(sx + 0.4)} ${f(sy + 1.6)} C ${f(sx + 1.4)} ${f(sy + 1.5)} ${f(sx + 2.2)} ${f(sy + 1)} ${f(sx + 2.9)} ${f(sy + 0.3)}" class="wisp thin"/>`;
      }
      g.ci = { body, lx: x0, ly: y(8.4) };
    }
    // Cirrocumulus: rippled grains without shading.
    {
      let body = '';
      const x0 = at(0.3), y0 = y(10.4);
      for (let row = 0; row < 6; row++) for (let col = 0; col < 12; col++) {
        const x = x0 + col * 0.42 + (row % 2) * 0.21 + Math.sin(row + col * 0.7) * 0.05, yy = y0 + row * 0.3 + Math.sin(col * 0.9) * 0.12;
        body += `<ellipse cx="${f(x)}" cy="${f(yy)}" rx="${f(0.14 + random() * 0.05)}" ry="0.08" class="grain"/>`;
      }
      g.cc = { body, lx: x0, ly: y(8.4) };
    }
    // Cirrostratus: a veil and the halo it makes about the sun.
    {
      const cx = at(0.6), cy = y(9.4);
      let body = `<circle cx="${f(cx)}" cy="${f(cy)}" r="0.3" class="sun"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(1.1 * s * 0.6)}" class="halo"/>`;
      for (let i = 0; i < 9; i++) body += `<path d="M ${f(cx - 4 + random())} ${f(cy - 1.4 + i * 0.32)} H ${f(cx + 3.6 - random())}" class="veil"/>`;
      g.cs = { body, lx: cx - 3, ly: y(8.4) - 0.3 };
    }
    // Altocumulus: rows of shaded rolls.
    {
      let body = '';
      const x0 = at(0.05), y0 = y(4.6);
      for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
        const cx = x0 + col * 1.25 + row * 0.4, cy = y0 + row * 0.8;
        body += heap([[cx, cy, 0.38], [cx + 0.35, cy - 0.12, 0.32], [cx - 0.3, cy + 0.05, 0.28]], cy + 0.3, `ac${row}${col}`);
      }
      g.ac = { body, lx: x0, ly: y(2.6) };
    }
    // Altostratus: a hatched grey sheet with a dim sun.
    {
      const x0 = at(0.34), w = Math.min(7, width * 0.18), y0 = y(4.8);
      const body = `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(1.6)}" fill="url(#hatch)" opacity="0.8"/><path d="M ${f(x0)} ${f(y0)} H ${f(x0 + w)} M ${f(x0)} ${f(y0 + 1.6)} H ${f(x0 + w)}" class="soft"/><circle cx="${f(x0 + w * 0.7)}" cy="${f(y0 + 0.8)}" r="0.35" class="dimsun"/>`;
      g.as = { body, lx: x0, ly: y(2.6) };
    }
    // Nimbostratus: a shapeless cross-hatched mass from low to middle, raining to the ground.
    {
      const x0 = at(0.56), w = Math.min(6, width * 0.13), top = y(5.2), base = y(1);
      let edge = `M ${f(x0)} ${f(base)}`;
      // Up the left side, along a lumpy top, down the right, and back along a ragged base.
      edge += ` C ${f(x0 - 0.6)} ${f(base - (base - top) * 0.4)} ${f(x0 - 0.2)} ${f(top + 0.8)} ${f(x0 + 0.5)} ${f(top + 0.4)}`;
      const bumps = 5;
      for (let i = 0; i < bumps; i++) {
        const ax = x0 + 0.5 + ((i + 0.5) / bumps) * (w - 1), bx = x0 + 0.5 + ((i + 1) / bumps) * (w - 1);
        edge += ` Q ${f(ax)} ${f(top - 0.5 - random() * 0.4)} ${f(bx)} ${f(top + 0.2 + random() * 0.3)}`;
      }
      edge += ` C ${f(x0 + w + 0.5)} ${f(top + 1.2)} ${f(x0 + w + 0.3)} ${f(base - 1)} ${f(x0 + w)} ${f(base)}`;
      for (let i = 0; i < 7; i++) edge += ` L ${f(x0 + w - ((i + 0.5) / 7) * w)} ${f(base + (i % 2 ? 0.25 : -0.05))}`;
      edge += ' Z';
      let body = `<path d="${edge}" fill="url(#cross)" opacity="0.9"/><path d="${edge}" class="soft"/>`;
      for (let i = 0; i < 14; i++) { const rx = x0 + 0.3 + i * (w - 0.6) / 13; body += `<path d="M ${f(rx)} ${f(base + 0.35)} l -0.25 ${f(H - base - 0.45)}" class="rain"/>`; }
      g.ns = { body, lx: x0, ly: top - 1 };
    }
    // Stratocumulus: a layer of lumps, almost joined.
    {
      const x0 = at(0.26), y0 = y(1.4);
      const circles: [number, number, number][] = [];
      for (let i = 0; i < 10; i++) circles.push([x0 + i * 0.7, y0 - (i % 2) * 0.15, 0.42 + (i % 3) * 0.06]);
      g.sc = { body: heap(circles, y0 + 0.3, 'sc'), lx: x0, ly: y0 + 1.6 };
    }
    // Stratus: a low grey layer hiding the top of a hill.
    {
      const x0 = at(0.02), w = Math.min(9, width * 0.2), y0 = y(0.45);
      const body = `<path d="M ${f(x0 + 0.5)} ${f(H)} Q ${f(x0 + w * 0.45)} ${f(y0 - 0.6)} ${f(x0 + w - 0.5)} ${f(H)}" class="hill"/><rect x="${f(x0)}" y="${f(y0 - 0.5)}" width="${f(w)}" height="0.9" fill="url(#hatch)" opacity="0.9"/><path d="M ${f(x0)} ${f(y0 + 0.4)} H ${f(x0 + w)}" class="soft"/>`;
      g.st = { body, lx: x0, ly: y0 - 0.8 };
    }
    // Cumulus: a heap with a flat base and sprouting top.
    {
      const cx = at(0.48), base = y(0.8);
      const k = Math.min(1.2, s / 2.2);
      const circles: [number, number, number][] = [[cx - 1.2 * k, base - 0.6 * k, 0.7 * k], [cx, base - 0.8 * k, 1 * k], [cx + 1.1 * k, base - 0.6 * k, 0.75 * k], [cx - 0.4 * k, base - 1.7 * k, 0.8 * k], [cx + 0.5 * k, base - 2 * k, 0.75 * k], [cx + 0.1 * k, base - 2.7 * k, 0.55 * k]];
      g.cu = { body: heap(circles, base, 'cu'), lx: cx - 1.6, ly: base + 1.1 };
    }
    // Cumulonimbus: the tower from the low étage to the ceiling, its anvil blown downwind, and its rain.
    {
      const cx = at(0.83), base = y(0.6), top = y(11.3);
      const aw = Math.min(width * 0.22, 10);
      const circles: [number, number, number][] = [];
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        // Broad shoulders low down and halfway up, narrowing to the neck under the anvil.
        const spread = (1.7 + 0.7 * Math.sin(t * Math.PI * 1.6)) * (1 - t * 0.45);
        const yy = base - 1.2 - t * (base - top - 3.6);
        const lean = t * 0.8;
        circles.push([cx + lean - spread * 0.75 + (random() - 0.5) * 0.5, yy + 0.4, (1 + random() * 0.6) * (1 - t * 0.35)]);
        circles.push([cx + lean + (random() - 0.5) * 0.6, yy - 0.3, (1.3 + random() * 0.5) * (1 - t * 0.35)]);
        circles.push([cx + lean + spread * 0.75 + (random() - 0.5) * 0.5, yy + 0.5, (0.9 + random() * 0.6) * (1 - t * 0.35)]);
      }
      const at0 = top + 2.6, nx = cx + 0.8;
      const anvil = `<path d="M ${f(nx - 1.4)} ${f(at0)} C ${f(nx - 1.8)} ${f(top + 1.4)} ${f(cx - aw * 0.32)} ${f(top + 0.6)} ${f(cx - aw * 0.38)} ${f(top)} L ${f(cx + aw * 0.62)} ${f(top)} C ${f(cx + aw * 0.5)} ${f(top + 0.5)} ${f(cx + aw * 0.25)} ${f(top + 0.9)} ${f(nx + 1.4)} ${f(at0)} Z" class="anvil"/>`;
      let rain = '';
      for (let i = 0; i < 12; i++) { const rx = cx - 1.8 + i * 0.32; rain += `<path d="M ${f(rx)} ${f(base + 0.15)} l -0.2 ${f(H - base - 0.25)}" class="rain"/>`; }
      g.cb = { body: anvil + heap(circles, base, 'cb') + rain, lx: cx - aw * 0.4, ly: top - 0.5 };
    }

    const lookup = Object.fromEntries(GENERA.map(item => [item.key, item]));
    for (const [key, item] of Object.entries(g)) {
      const genus = lookup[key];
      out += `<g class="genus" data-key="${key}" tabindex="0" role="button" aria-label="${genus.name}, ${genus.heights}">${item.body}<text x="${f(item.lx)}" y="${f(item.ly)}" class="name" text-anchor="${item.anchor ?? 'start'}"><tspan class="ab">${genus.ab}</tspan> ${genus.name}</text></g>`;
    }
    out += `<path d="M 0 ${H} H ${width}" class="earth"/>`;
    art.innerHTML = defs + out;
    choose(selected);

    // The scale beside the plate: a tick on every square, a figure on each kilometre that lands on a line.
    const every = Number.isInteger(s) ? 1 : 2;
    let ticks = '';
    for (let km = 0; km <= TOP; km += every) ticks += `<span style="--row: ${Math.round(H - km * s) + 1}">${km} km</span>`;
    scale.innerHTML = ticks;
    scale.style.setProperty('--rows', String(H));
  }

  function choose(key: string) {
    selected = key;
    const genus = GENERA.find(item => item.key === key)!;
    art.querySelectorAll<SVGGElement>('.genus').forEach(el => el.classList.toggle('on', el.dataset.key === key));
    art.classList.add('choosing');
    rows.forEach(row => row.setAttribute('aria-pressed', String(row.dataset.key === key)));
    $('note-name').innerHTML = `<b>${genus.ab}</b> <i>${genus.name}</i>, ${genus.heights}`;
    $('note').textContent = genus.note;
  }
  rows.forEach(row => row.addEventListener('click', () => choose(row.dataset.key!)));
  art.addEventListener('click', event => {
    const genus = (event.target as Element).closest?.('.genus') as SVGGElement | null;
    if (genus) choose(genus.dataset.key!);
  });
  art.addEventListener('keydown', event => {
    const genus = (event.target as Element).closest?.('.genus') as SVGGElement | null;
    if (genus && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); choose(genus.dataset.key!); }
  });

  onSquares(({ across, down, narrow }) => {
    const key = narrow ? 0 : across >= 70 ? 16 : 14;
    // On a phone the plate keeps a computer's width and scrolls along under the finger.
    const width = narrow ? 40 : across - 7 - 2 - key - 2;
    // Squares to the kilometre: the largest of these that leaves room for the title and the foot.
    const s = narrow ? 2 : [3, 2.5, 2, 1.5].find(k => TOP * k <= down - 14) ?? 1;
    const H = TOP * s;
    stage.style.setProperty('--plate', String(width));
    if (!narrow) {
      frame.style.gridColumn = `7 / span ${width}`;
      frame.style.gridRow = `7 / span ${H + 1}`;
      scale.style.gridRow = `7 / span ${H + 1}`;
      document.querySelector<HTMLElement>('.ca-key')!.style.gridColumn = `${7 + width + 2} / span ${key}`;
      document.querySelector<HTMLElement>('.ca-foot')!.style.gridRow = `${7 + H + 2} / span 2`;
    } else {
      frame.style.gridColumn = frame.style.gridRow = scale.style.gridRow = '';
      document.querySelector<HTMLElement>('.ca-key')!.style.gridColumn = '';
      document.querySelector<HTMLElement>('.ca-foot')!.style.gridRow = '';
    }
    stage.style.setProperty('--h', String(H + 1));
    draw(width, s);
  });
