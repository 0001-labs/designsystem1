  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const HAIKU = 'TWELVE ROWS OF SILENCE/LIGHT GETS THROUGH WHERE I WAS PUNCHED/DO NOT FOLD ME NOW';
  const ROWS = ['12', '11', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const SPECIAL: Record<string, string[]> = {
    '&': ['12'], '-': ['11'], '/': ['0', '1'], '.': ['12', '3', '8'], ',': ['0', '3', '8'], "'": ['5', '8'], '"': ['7', '8'],
    ':': ['2', '8'], '#': ['3', '8'], '@': ['4', '8'], '=': ['6', '8'], '(': ['12', '5', '8'], ')': ['11', '5', '8'], '+': ['12', '6', '8'],
    '$': ['11', '3', '8'], '*': ['11', '4', '8'], ';': ['11', '6', '8'], '%': ['0', '4', '8'], '?': ['0', '7', '8'], '!': ['11', '2', '8'],
  };
  const code = (ch: string): string[] => {
    if (ch >= '0' && ch <= '9') return [ch];
    const n = ch.charCodeAt(0);
    if (ch >= 'A' && ch <= 'I') return ['12', String(n - 64)];
    if (ch >= 'J' && ch <= 'R') return ['11', String(n - 73)];
    if (ch >= 'S' && ch <= 'Z') return ['0', String(n - 81)];
    return SPECIAL[ch] ?? [];
  };
  const clean = (text: string) => text.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 80).padEnd(80, ' ');

  const svg = document.getElementById('card') as unknown as SVGSVGElement;
  const wrap = document.getElementById('wrap')!;
  const read = document.getElementById('read')!;
  const stage = document.querySelector<HTMLElement>('.pc')!;
  let line = clean(HAIKU);
  let portrait = false;
  let timer = 0;

  const L = 44;
  const draw = (animate: boolean) => {
    const top = portrait ? 1 : 3;
    const H = portrait ? 14 : 19;
    svg.setAttribute('viewBox', portrait ? `0 0 ${H} ${L}` : `0 0 ${L} ${H}`);
    wrap.style.setProperty('--card-w', String(portrait ? H : L));
    wrap.style.setProperty('--card-h', String(portrait ? L : H));
    const cut = 1.2;
    const parts: string[] = [];
    parts.push(`<path class="pc-paper" d="M${cut} 0 H${L - 0.35} Q${L} 0 ${L} 0.35 V${H - 0.35} Q${L} ${H} ${L - 0.35} ${H} H0.35 Q0 ${H} 0 ${H - 0.35} V${cut * 0.8} Z"/>`);
    parts.push(`<rect class="pc-stripe" x="${cut + 0.4}" y="0" width="${L - cut - 0.75}" height="0.35"/>`);
    const digits: string[] = [];
    for (let c = 0; c < 80; c++) {
      const x = 2 + c * 0.5 + 0.25;
      for (let r = 2; r < 12; r++) digits.push(`<text x="${x}" y="${top + r + 0.68}">${ROWS[r]}</text>`);
    }
    parts.push(`<g class="pc-digits">${digits.join('')}</g>`);
    if (!portrait) {
      const nums: string[] = [];
      for (let c = 0; c < 80; c++) {
        const x = 2 + c * 0.5 + 0.25;
        nums.push(`<text x="${x}" y="${top + 2 + 1.0}">${c + 1}</text>`, `<text x="${x}" y="${top + 12 + 0.55}">${c + 1}</text>`);
      }
      parts.push(`<g class="pc-nums">${nums.join('')}</g>`);
      parts.push(`<text class="pc-printed" x="2" y="${H - 1.5}">WESTMARCH UNIVERSITY COMPUTING LABORATORY</text>`);
      parts.push(`<text class="pc-printed pc-right" x="${L - 2}" y="${H - 1.5}">FORM W-80 STATEMENT</text>`);
      parts.push(`<text class="pc-zone" x="1" y="${top + 0.7}">12</text><text class="pc-zone" x="1" y="${top + 1.7}">11</text>`);
    }
    const cols: string[] = [];
    [...line].forEach((ch, c) => {
      const x = 2 + c * 0.5;
      const holes = code(ch).map(row => `<rect class="pc-hole" x="${x + 0.12}" y="${top + ROWS.indexOf(row) + 0.18}" width="0.26" height="0.64" rx="0.04"/>`).join('');
      const print = ch.trim() ? `<text class="pc-char" x="${x + 0.25}" y="${top - (portrait ? 0.3 : 0.6)}">${ch.replace('&', '&amp;').replace('<', '&lt;')}</text>` : '';
      cols.push(`<g class="pc-col" data-c="${c}"><rect class="pc-hit" x="${x}" y="0" width="0.5" height="${H}"/>${print}${holes}</g>`);
    });
    parts.push(`<g id="cols">${cols.join('')}</g>`);
    svg.querySelectorAll(':scope > :not(title)').forEach(n => n.remove());
    svg.insertAdjacentHTML('beforeend', portrait
      ? `<g transform="translate(${H} 0) rotate(90)">${parts.join('')}</g>`
      : parts.join(''));

    clearInterval(timer);
    const groups = [...svg.querySelectorAll<SVGGElement>('.pc-col')];
    if (!animate || reducedMotion()) return;
    groups.forEach(g => g.classList.add('pc-later'));
    lit(false);
    let i = 0;
    timer = window.setInterval(() => {
      groups[i]?.classList.remove('pc-later');
      if (++i >= groups.length) { clearInterval(timer); setTimeout(() => lit(true), 500); }
    }, 28);
  };

  const lamp = document.getElementById('lamp')!;
  const lit = (on: boolean) => {
    svg.classList.toggle('pc-lit', on);
    lamp.setAttribute('aria-pressed', String(on));
    lamp.textContent = on ? 'Put it down' : 'Hold it up to the lamp';
  };
  lamp.addEventListener('click', () => lit(!svg.classList.contains('pc-lit')));

  const describe = (c: number) => {
    const ch = line[c];
    const rows = code(ch);
    read.textContent = ch.trim()
      ? `Column ${c + 1}: ${ch}, ${rows.length ? `punched in ${rows.length === 1 ? 'row' : 'rows'} ${rows.join(', ')}` : 'not on this keypunch, left blank'}.`
      : `Column ${c + 1}: a space, no holes.`;
  };
  svg.addEventListener('pointerover', e => {
    const g = (e.target as Element).closest('.pc-col');
    svg.querySelectorAll('.pc-on').forEach(n => n.classList.remove('pc-on'));
    if (!g) return;
    g.classList.add('pc-on');
    describe(Number(g.getAttribute('data-c')));
  });
  svg.addEventListener('pointerleave', () => svg.querySelectorAll('.pc-on').forEach(n => n.classList.remove('pc-on')));

  const input = document.getElementById('pc-line') as HTMLInputElement;
  document.getElementById('punch')!.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    line = clean(text || HAIKU);
    draw(true);
    const unknown = [...new Set([...line].filter(ch => ch.trim() && !code(ch).length))];
    read.textContent = unknown.length ? `Punched. This keypunch has no holes for ${unknown.join(' ')}; those columns stay blank.` : `Punched ${line.trimEnd().length} columns.`;
  });

  let first = true;
  onSquares(({ across, down, narrow }) => {
    portrait = narrow && across < 46;
    if (!narrow) {
      const top = Math.max(10, Math.floor((down - 19) / 2) + 1);
      stage.style.setProperty('--card-top', String(top));
      stage.style.setProperty('--poem-from', String(Math.max(4, top - 7)));
      stage.style.setProperty('--key-from', String(top + 20));
      stage.style.setProperty('--card-from', String(Math.floor((across - L) / 2) + 1));
    }
    draw(first);
    if (first && reducedMotion()) lit(true);
    first = false;
  });
