  const DATA = [210, 236, 228, 251, 280, 262, 290, 365, 330, 301, 312, 318, 359];
  const vine = document.getElementById('vine') as unknown as SVGSVGElement;
  const W = 16, H = 11, low = 180, high = 380;
  const pts = DATA.map((v, i) => [0.6 + (i * (W - 1.2)) / (DATA.length - 1), H - 0.8 - ((v - low) / (high - low)) * (H - 1.6)] as [number, number]);
  let d = `M${pts[0][0]} ${H} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx} ${y0 + (i % 2 ? -0.6 : 0.6)} ${mx} ${y1 + (i % 2 ? 0.6 : -0.6)} ${x1} ${y1}`;
  }
  const leaves = pts.map(([x, y], i) => {
    const side = i % 2 ? 1 : -1;
    const angle = side * 50 - 20;
    return `<path d="M0 0 C0.3 -0.35 0.9 -0.4 1.2 0 C0.9 0.4 0.3 0.35 0 0 Z" transform="translate(${x} ${y}) rotate(${angle})" class="leaf"/>
      <path d="M0 0 L1 0" transform="translate(${x} ${y}) rotate(${angle})" class="rib"/>`;
  }).join('');
  const berries = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.2" class="berry"/>`).join('');
  const tendrils = pts.filter((_, i) => i % 3 === 1).map(([x, y]) => `<path d="M${x} ${y} c0.3 0.5 0.9 0.5 0.9 0 c0 -0.4 -0.5 -0.4 -0.5 -0.1" class="tendril"/>`).join('');
  const labels = [200, 300].map(v => { const y = H - 0.8 - ((v - low) / (high - low)) * (H - 1.6); return `<path d="M0 ${y} H${W}" class="guide"/><text x="${W}" y="${y - 0.15}" class="scale">${v === 200 ? 'CC' : 'CCC'}</text>`; }).join('');
  vine.innerHTML = `${labels}<path d="${d}" class="stem"/>${tendrils}${leaves}${berries}`;

  import { onSquares } from '../../../lib/aligned-study';
  const border = document.getElementById('border') as unknown as SVGSVGElement;
  onSquares(({ down, narrow }) => {
    if (narrow) return;
    const high = down - 14;
    border.setAttribute('viewBox', `0 0 2 ${high}`);
    border.style.setProperty('--border-h', String(high));
    let out = `<path d="M1 0 V${high}" stroke="#1f3f8f" stroke-width="0.22"/><path d="M1 0 V${high}" stroke="#c8361e" stroke-width="0.08"/>`;
    for (let y = 1; y < high; y += 2) {
      const side = (y - 1) % 4 ? 1 : -1;
      out += `<path d="M1 ${y} q${side * 0.4} -0.1 ${side * 0.7} 0.4" fill="none" stroke="#4f7a3a" stroke-width="0.06"/>`;
      out += `<path d="M${1 + side * 0.7} ${y + 0.4} c${side * 0.2} -0.35 ${side * 0.6} -0.3 ${side * 0.55} 0.1 c${side * 0.1} 0.3 ${-side * 0.1} 0.5 ${-side * 0.55} 0.35 Z" fill="#6f9a4a" stroke="#2f4a22" stroke-width="0.04"/>`;
      out += `<circle cx="${1 - side * 0.55}" cy="${y + 1}" r="0.16" fill="url(#gold)" stroke="#7a5a10" stroke-width="0.03"/>`;
    }
    border.innerHTML = out;
  });
