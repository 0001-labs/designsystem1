  const beet = document.getElementById('beet') as unknown as SVGSVGElement;
  const W = 18, H = 26;
  const SHAPES = {
    bulb: 'M9 12.2 C13.4 12.2 14 15.8 13.3 18.2 C12.6 20.6 10.6 21.7 9.5 22.3 L9.1 25.6 L8.7 22.3 C7.5 21.7 5.3 20.5 4.8 18.2 C4.2 15.6 4.8 12.2 9 12.2 Z',
    leafLeft: 'M8.2 12.4 C6.8 10.4 5.6 9.6 4.4 9 C1.4 8.2 0.4 5.2 1.2 2.6 C4.4 2.4 6.8 5 6.6 8.2 C7.6 9.6 8.2 10.6 8.6 12.2 Z',
    leafMid: 'M8.9 12.2 C8.8 9.6 8.9 7.6 9.1 6.2 C7.2 4.6 7.2 1.6 9.4 0.2 C11.6 1.6 11.6 4.6 9.7 6.2 C9.6 7.8 9.4 9.8 9.3 12.2 Z',
    leafRight: 'M9.6 12.3 C10.4 10.4 11.6 9.4 12.8 8.8 C13 5.8 15 3.6 17.4 3.4 C17.8 6.4 16 8.8 13.4 9.4 C12 10.2 10.8 11.2 10 12.5 Z',
  };
  const SHADOW = {
    bulb: 'M10.6 12.4 C14.6 14 14.2 20 9.6 22.6 L14 26 L16 12 Z',
    leafLeft: 'M1 2.5 C3 4.6 4.6 7 8.4 12.4 L10 12 L8 2 Z',
    leafMid: 'M9.4 0 L9.3 12.4 L12 12.4 L12 0 Z',
    leafRight: 'M17.4 3.4 C15 5.4 13 7.6 10 12.5 L18 12 L18 3 Z',
  };
  function hatch(angle: number, gap: number) {
    const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
    const reach = Math.hypot(W, H);
    let d = '';
    for (let t = -reach; t < reach; t += gap) {
      const cx = W / 2 - dy * t, cy = H / 2 + dx * t;
      d += `M${(cx - dx * reach).toFixed(2)} ${(cy - dy * reach).toFixed(2)} L${(cx + dx * reach).toFixed(2)} ${(cy + dy * reach).toFixed(2)} `;
    }
    return d;
  }
  const defs = Object.entries(SHAPES).map(([id, d]) => `<clipPath id="c-${id}"><path d="${d}"/></clipPath><clipPath id="s-${id}"><path d="${SHADOW[id as keyof typeof SHADOW]}"/></clipPath>`).join('');
  const angles: Record<string, number> = { bulb: -20, leafLeft: 50, leafMid: 80, leafRight: 120 };
  const fills = Object.keys(SHAPES).map(id => `
    <g clip-path="url(#c-${id})">
      <path d="${hatch(angles[id], id === 'bulb' ? 0.32 : 0.42)}" stroke="${id === 'bulb' ? '#7a1f2b' : '#3e6b2b'}" stroke-width="0.06"/>
      <g clip-path="url(#s-${id})"><path d="${hatch(angles[id] + 70, 0.26)}" stroke="#2a2116" stroke-width="0.07"/></g>
    </g>`).join('');
  const outlines = Object.values(SHAPES).map(d => `<path d="${d}" fill="none" stroke="#2a2116" stroke-width="0.11" stroke-linejoin="round"/>`).join('');
  const veins = `<path d="M8.4 12.2 C6.6 8.6 4 5.4 1.4 2.8 M4.4 6.6 L2.6 6.4 M5.6 7.8 L5 5.6 M3 4.4 L2 4.4 M9.1 12.2 V0.6 M9.1 3.2 L8 2.4 M9.1 4.6 L10.2 3.8 M9.1 2 L10 1.4 M9.8 12.4 C12 9.4 14.6 6.4 17.2 3.6 M13.6 7.6 L15.4 7.8 M12.4 8.6 L12.6 6.6 M15.4 5.6 L16.6 5.6" fill="none" stroke="#2a2116" stroke-width="0.07"/>
    <path d="M6.2 14.2 C6.8 13.6 7.8 13.2 8.8 13.2 M5.6 17.6 C6 19 7 20.2 8.2 20.8" fill="none" stroke="#f3e7c2" stroke-width="0.16" stroke-linecap="round"/>
    <path d="M9.1 25.6 C9.4 24.8 9.8 24.6 10.4 24.8 M8.9 23.8 C8.4 23.4 8 23.4 7.6 23.6" fill="none" stroke="#2a2116" stroke-width="0.06"/>`;
  beet.setAttribute('viewBox', `0 0 ${W} ${H}`);
  beet.innerHTML = `<defs>${defs}</defs>${fills}${outlines}${veins}`;

  const form = document.getElementById('order') as HTMLFormElement;
  const total = document.getElementById('total') as HTMLOutputElement;
  const words = (d: number) => {
    if (!d) return 'nothing yet';
    const pounds = Math.floor(d / 240), s = Math.floor((d % 240) / 12), p = d % 12;
    return [pounds ? `£${pounds}` : '', s ? `${s}s.` : '', p ? `${p}d.` : ''].filter(Boolean).join(' ');
  };
  form.addEventListener('input', event => {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\D/g, '').slice(0, 2);
    let pence = 0;
    form.querySelectorAll<HTMLInputElement>('input[data-price]').forEach(field => { pence += (Number(field.value) || 0) * Number(field.dataset.price); });
    total.value = words(pence);
  });
  form.addEventListener('submit', event => event.preventDefault());
