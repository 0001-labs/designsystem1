  import { onSquares } from '../../../lib/aligned-study';

  interface Tea { no: number; name: string; second: string; origin: string; leaf: string; water: string; steep: string; again: string }
  const TEAS: Tea[] = [
    { no: 1, name: 'Assam', second: 'Breakfast', origin: 'Malty, from the Brahmaputra valley', leaf: '3 g', water: '98°', steep: '4 min', again: '—' },
    { no: 3, name: 'Darjeeling', second: 'Second flush', origin: 'Muscatel, picked in June above 2000 m', leaf: '2½ g', water: '90°', steep: '3 min', again: 'once' },
    { no: 7, name: 'Keemun', second: 'Mao Feng', origin: 'Cocoa and orchid, Qimen county', leaf: '3 g', water: '95°', steep: '3½ min', again: 'once' },
    { no: 9, name: 'Lapsang', second: 'Souchong', origin: 'Dried over pine fires, Wuyi', leaf: '3 g', water: '95°', steep: '3 min', again: 'once' },
    { no: 12, name: 'Gunpowder', second: 'Temple of Heaven', origin: 'Rolled into pellets, Zhejiang', leaf: '2 g', water: '80°', steep: '2 min', again: 'three times' },
    { no: 15, name: 'Sencha', second: 'Uji', origin: 'Steamed, grassy, the first picking', leaf: '3 g', water: '70°', steep: '1 min', again: 'twice' },
    { no: 18, name: 'Jasmine', second: 'Pearls', origin: 'Scented over six nights of blossom', leaf: '2½ g', water: '80°', steep: '3 min', again: 'twice' },
    { no: 21, name: 'White', second: 'Peony', origin: 'Buds and two leaves, Fujian', leaf: '3 g', water: '85°', steep: '4 min', again: 'twice' },
    { no: 24, name: 'Tie Guan', second: 'Yin', origin: 'Iron goddess oolong, Anxi', leaf: '5 g', water: '95°', steep: '1 min', again: 'five times' },
  ];

  const tin = document.getElementById('tin') as unknown as SVGSVGElement;
  const rows = document.getElementById('rows')!;
  const label = document.getElementById('tin-label')!;
  let chosen = 2;
  let size = { w: 18, h: 32 };

  rows.innerHTML = TEAS.map((tea, index) => `
    <tr data-index="${index}">
      <th scope="row"><button type="button" aria-pressed="false"><span class="tt-name">No. ${tea.no} ${tea.name} ${tea.second}</span><span class="tt-origin">${tea.origin}</span></button></th>
      <td>${tea.leaf}</td><td>${tea.water}</td><td>${tea.steep}</td><td>${tea.again}</td>
    </tr>`).join('');

  const f = (n: number) => n.toFixed(2);

  function draw() {
    const { w, h } = size;
    const tea = TEAS[chosen];
    const cx = w / 2, rx = w / 2 - 0.5, ry = Math.max(0.9, w * 0.1);
    const lidTop = ry + 0.5, lidBottom = lidTop + 3, bodyBottom = h - ry - 0.5;
    const label1 = lidBottom + 2.5, label2 = bodyBottom - 2.5;
    const mid = (label1 + label2) / 2;
    const cw = Math.min(w - 4, 12), ch = Math.min(label2 - label1 - 2, 17);
    const top = mid - ch / 2;
    tin.setAttribute('viewBox', `0 0 ${w} ${h}`);
    tin.innerHTML = `
      <defs>
        <linearGradient id="tt-round" x1="0" x2="1">
          <stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="0.18" stop-color="#000" stop-opacity="0.1"/>
          <stop offset="0.32" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.4" stop-color="#fff" stop-opacity="0"/>
          <stop offset="0.8" stop-color="#000" stop-opacity="0.15"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/>
        </linearGradient>
        <linearGradient id="tt-gold" x1="0" x2="1">
          <stop offset="0" stop-color="#7a5a1c"/><stop offset="0.3" stop-color="#f3d68a"/><stop offset="0.55" stop-color="#c99b3e"/><stop offset="1" stop-color="#6b4c16"/>
        </linearGradient>
        <pattern id="tt-key" width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M0 0.88H1M0.12 0.88V0.12H0.88V0.64H0.36V0.36H0.62" fill="none" stroke="#d9b45e" stroke-width="0.1"/>
        </pattern>
        <clipPath id="tt-body"><path d="M${f(cx - rx)} ${f(lidBottom)}V${f(bodyBottom)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(bodyBottom)}V${f(lidBottom)}Z"/></clipPath>
      </defs>
      <ellipse cx="${cx}" cy="${f(bodyBottom + 0.35)}" rx="${f(rx + 0.6)}" ry="${f(ry + 0.25)}" fill="#000" opacity="0.35"/>
      <g clip-path="url(#tt-body)">
        <rect x="0" y="${f(lidBottom)}" width="${w}" height="${f(h)}" fill="#11402f"/>
        <rect x="0" y="${f(lidBottom + 1.4)}" width="${w}" height="1" fill="url(#tt-key)"/>
        <rect x="0" y="${f(bodyBottom - 1.8)}" width="${w}" height="1" fill="url(#tt-key)"/>
        <rect x="0" y="${f(lidBottom + 1.2)}" width="${w}" height="0.08" fill="#d9b45e"/>
        <rect x="0" y="${f(lidBottom + 2.52)}" width="${w}" height="0.08" fill="#d9b45e"/>
        <rect x="0" y="${f(bodyBottom - 2)}" width="${w}" height="0.08" fill="#d9b45e"/>
        <rect x="0" y="${f(bodyBottom - 0.72)}" width="${w}" height="0.08" fill="#d9b45e"/>
        <g transform="translate(${f(cx)} ${f(top)})">
          <path d="M${-cw / 2 + 1} 0H${cw / 2 - 1}A1 1 0 0 0 ${cw / 2} 1V${ch - 1}A1 1 0 0 0 ${cw / 2 - 1} ${ch}H${-cw / 2 + 1}A1 1 0 0 0 ${-cw / 2} ${ch - 1}V1A1 1 0 0 0 ${-cw / 2 + 1} 0Z" fill="#a3261e" stroke="#d9b45e" stroke-width="0.14"/>
          <path d="M${-cw / 2 + 1.4} 0.5H${cw / 2 - 1.4}A0.9 0.9 0 0 0 ${cw / 2 - 0.5} 1.4V${ch - 1.4}A0.9 0.9 0 0 0 ${cw / 2 - 1.4} ${ch - 0.5}H${-cw / 2 + 1.4}A0.9 0.9 0 0 0 ${-cw / 2 + 0.5} ${ch - 1.4}V1.4A0.9 0.9 0 0 0 ${-cw / 2 + 1.4} 0.5Z" fill="none" stroke="#d9b45e" stroke-width="0.05"/>
          <text y="2.4" text-anchor="middle" font-size="0.62" fill="#ecd08a" font-family="'Inter Arrows', Copperplate, 'Copperplate Gothic Light', serif" letter-spacing="0.08">HOLLIS &amp; VANE</text>
          <text y="4.6" text-anchor="middle" font-size="1.5" fill="#f3dc9a" font-family="'Inter Arrows', 'Bodoni 72', Didot, serif" font-style="italic">No. ${tea.no}</text>
          <g transform="translate(0 ${f(ch / 2 - 0.4)})" fill="none" stroke="#f3dc9a" stroke-width="0.08">
            <path d="M0 2.2V-1.6"/>
            <path d="M0 0.4C-1.6 0 -2.4 -0.9 -2.2 -2C-1 -1.8 -0.2 -1 0 0.4Z" fill="#14503a"/>
            <path d="M0 1.2C1.7 0.9 2.5 0 2.4 -1.1C1.1 -1 0.2 -0.2 0 1.2Z" fill="#14503a"/>
            <path d="M0 -1.4C-0.5 -2 -0.4 -2.8 0 -3.2C0.4 -2.8 0.5 -2 0 -1.4Z" fill="#14503a"/>
            <path d="M-2.2 -2L0 0.4M2.4 -1.1L0 1.2" stroke-width="0.04"/>
          </g>
          <text y="${f(ch - 4.2)}" text-anchor="middle" font-size="1.7" fill="#f6e2a6" font-family="'Inter Arrows', 'Bodoni 72', Didot, serif">${tea.name}</text>
          <text y="${f(ch - 2.6)}" text-anchor="middle" font-size="0.95" fill="#ecd08a" font-family="'Inter Arrows', 'Bodoni 72', Didot, serif" font-style="italic">${tea.second}</text>
          <text y="${f(ch - 1.2)}" text-anchor="middle" font-size="0.5" fill="#ecd08a" font-family="'Inter Arrows', Copperplate, serif" letter-spacing="0.06">${tea.water} FOR ${tea.steep.toUpperCase()}</text>
        </g>
        <rect x="0" y="0" width="${w}" height="${h}" fill="url(#tt-round)"/>
      </g>
      <path d="M${f(cx - rx - 0.15)} ${f(lidTop)}V${f(lidBottom)}A${f(rx + 0.15)} ${f(ry)} 0 0 0 ${f(cx + rx + 0.15)} ${f(lidBottom)}V${f(lidTop)}Z" fill="url(#tt-gold)"/>
      <path d="M${f(cx - rx - 0.15)} ${f(lidBottom - 0.6)}A${f(rx + 0.15)} ${f(ry)} 0 0 0 ${f(cx + rx + 0.15)} ${f(lidBottom - 0.6)}" fill="none" stroke="#5c4212" stroke-width="0.07"/>
      <path d="M${f(cx - rx - 0.15)} ${f(lidTop + 0.5)}A${f(rx + 0.15)} ${f(ry)} 0 0 0 ${f(cx + rx + 0.15)} ${f(lidTop + 0.5)}" fill="none" stroke="#fff3c4" stroke-width="0.05" opacity="0.6"/>
      <ellipse cx="${cx}" cy="${f(lidTop)}" rx="${f(rx + 0.15)}" ry="${f(ry)}" fill="#e7c674" stroke="#8a6620" stroke-width="0.06"/>
      <ellipse cx="${cx}" cy="${f(lidTop)}" rx="${f(rx - 0.8)}" ry="${f(ry - 0.35)}" fill="none" stroke="#a37c2b" stroke-width="0.08"/>
      <ellipse cx="${f(cx - rx * 0.25)}" cy="${f(lidTop - ry * 0.25)}" rx="${f(rx * 0.35)}" ry="${f(ry * 0.25)}" fill="#fff8d8" opacity="0.12"/>
      <path d="M${f(cx - rx)} ${f(bodyBottom)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(bodyBottom)}" fill="none" stroke="#d9b45e" stroke-width="0.12"/>`;
    label.textContent = `The tin: Hollis & Vane No. ${tea.no}, ${tea.name} ${tea.second}.`;
    rows.querySelectorAll('tr').forEach((row, index) => {
      row.classList.toggle('tt-on', index === chosen);
      row.querySelector('button')!.setAttribute('aria-pressed', String(index === chosen));
    });
  }

  rows.addEventListener('click', event => {
    const row = (event.target as HTMLElement).closest('tr');
    if (!row) return;
    chosen = Number(row.dataset.index);
    draw();
  });

  onSquares(({ across, down, narrow }) => {
    const w = narrow ? across - 2 : Math.max(12, Math.min(20, Math.floor((across - 14) * 0.36)));
    const h = narrow ? Math.round(w * 2.6) : down - 9;
    size = { w, h };
    tin.style.gridArea = narrow ? `3 / 2 / span ${h} / span ${w}` : `5 / 6 / span ${h} / span ${w}`;
    document.documentElement.style.setProperty('--tt-right', String(6 + w + 4));
    for (let i = 0; i < 4; i++) document.documentElement.style.setProperty(`--tt-after-${i}`, String((narrow ? 3 : 4) + h + 1 + i));
    draw();
  });
