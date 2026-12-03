  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const MARKS = 36;
  const SECONDS = 180;
  const wave = document.getElementById('wave') as unknown as SVGSVGElement;
  const lid = document.getElementById('lid') as unknown as SVGSVGElement;
  const lidBox = document.getElementById('lid-box')!;
  const f = (n: number) => +n.toFixed(3);

  const fan = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})"><circle r="1" fill="#ffc81e"/><circle r="0.95" class="w"/><circle r="0.7" class="w"/><circle r="0.45" class="w"/><circle r="0.2" class="w"/></g>`;
  const tile = [[1, -0.5], [0, 0], [2, 0], [1, 0.5], [0, 1], [2, 1], [1, 1.5]].map(([x, y]) => fan(x, y)).join('');

  const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    const p = (a: number) => `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;
    return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`;
  };

  function bowl(c: number, r: number) {
    let out = `<circle cx="${c}" cy="${c}" r="${r + 0.5}" fill="#fff" stroke="#d3201b" stroke-width="0.3"/>`;
    out += `<circle cx="${c}" cy="${c}" r="${r}" fill="#b86a2b"/>`;
    for (let k = 0; k < 9; k++) {
      const rr = r * (0.25 + k * 0.085);
      let d = '';
      for (let a = 0; a <= 360; a += 6) {
        const t = (a * Math.PI) / 180;
        const w = rr + Math.sin(t * 9 + k) * r * 0.025;
        d += `${a ? 'L' : 'M'} ${f(c + w * Math.cos(t))} ${f(c + w * Math.sin(t))} `;
      }
      out += `<path d="${d}Z" fill="none" stroke="#f2cf72" stroke-width="${f(r * 0.045)}"/>`;
    }
    out += `<rect x="${f(c + r * 0.15)}" y="${f(c - r * 0.95)}" width="${f(r * 0.5)}" height="${f(r * 0.75)}" fill="#1f2a1d" transform="rotate(18 ${c} ${c})"/>`;
    for (const [dx, dy] of [[-0.42, -0.3], [-0.12, -0.5]]) {
      out += `<circle cx="${f(c + dx * r)}" cy="${f(c + dy * r)}" r="${f(r * 0.27)}" fill="#e0a07a" stroke="#8a4a2c" stroke-width="${f(r * 0.05)}"/>`;
    }
    for (const [dx, dy, rot] of [[0.38, 0.22, -20], [0.12, 0.5, 30]]) {
      const x = c + dx * r, y = c + dy * r;
      out += `<g transform="rotate(${rot} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.24)}" ry="${f(r * 0.18)}" fill="#fffaf0"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.13)}" ry="${f(r * 0.1)}" fill="#f29a12"/></g>`;
    }
    const nx = c - r * 0.35, ny = c + r * 0.35, nr = r * 0.22;
    let spiral = '';
    for (let a = 0; a < 720; a += 10) {
      const t = (a * Math.PI) / 180, rr = (nr * 0.75 * a) / 720;
      spiral += `${a ? 'L' : 'M'} ${f(nx + rr * Math.cos(t))} ${f(ny + rr * Math.sin(t))} `;
    }
    let teeth = '';
    for (let a = 0; a < 360; a += 20) {
      const t = (a * Math.PI) / 180, u = ((a + 10) * Math.PI) / 180;
      teeth += `${a ? 'L' : 'M'} ${f(nx + nr * Math.cos(t))} ${f(ny + nr * Math.sin(t))} L ${f(nx + nr * 0.88 * Math.cos(u))} ${f(ny + nr * 0.88 * Math.sin(u))} `;
    }
    out += `<path d="${teeth}Z" fill="#fff"/><path d="${spiral}" fill="none" stroke="#e8558f" stroke-width="${f(r * 0.04)}"/>`;
    const ONION = [[0.05, 0.05], [0.2, -0.05], [-0.05, 0.2], [0.55, -0.15], [0.62, 0.0], [-0.6, 0.05], [-0.15, 0.72], [0.3, -0.25], [0.0, -0.18], [-0.25, 0.05]];
    for (const [dx, dy] of ONION) out += `<circle cx="${f(c + dx * r)}" cy="${f(c + dy * r)}" r="${f(r * 0.05)}" fill="none" stroke="#5aa832" stroke-width="${f(r * 0.03)}"/>`;
    return out;
  }

  let ticks: SVGPathElement[] = [];
  const digits = document.getElementById('digits')!;
  const go = document.getElementById('go') as HTMLButtonElement;
  const status = document.getElementById('status')!;
  const main = document.querySelector<HTMLElement>('.noodle')!;
  let started = 0;
  let frame = 0;
  let left = SECONDS;
  onSquares(({ across, down, narrow }) => {
    const tall = narrow ? 200 : down;
    wave.setAttribute('viewBox', `0 0 ${across} ${tall}`);
    wave.setAttribute('preserveAspectRatio', 'xMinYMin slice');
    wave.innerHTML = `<defs><pattern id="nd-sei" width="2" height="1" patternUnits="userSpaceOnUse">${tile}</pattern></defs><rect width="${across}" height="${tall}" fill="url(#nd-sei)"/>`;

    let D = narrow ? across - 2 : Math.min(down - 6, across - 36);
    D = Math.max(10, D - (D % 2));
    lidBox.style.setProperty('--d', String(D));
    lidBox.style.setProperty('--top', String(narrow ? 1 : Math.max(2, Math.floor((down - D) / 2))));
    const c = D / 2, R = c - (narrow ? 0.3 : 0.5);
    const tick = narrow ? 0.45 : 0.6, band = R - tick - 0.4, inner = band - (narrow ? 1.5 : 2.5);
    const ring = (band + inner) / 2 - (narrow ? 0.18 : 0.25);
    lid.setAttribute('viewBox', `0 0 ${D} ${D}`);
    lidBox.style.setProperty('--tick', String(tick));

    let rim = '';
    for (let k = 0; k < MARKS; k++) {
      const a0 = -Math.PI / 2 + (k * 2 * Math.PI) / MARKS + 0.02, a1 = a0 + (2 * Math.PI) / MARKS - 0.04;
      rim += `<path class="nd-tick" d="${arc(c, c, R - tick / 2 - 0.1, a0, a1)}"/>`;
    }
    const words = 'フタを点線まではがし、熱湯を内側の線まで注いで3分。Peel to the dotted line, fill to the inner line with boiling water, wait three minutes, stir and eat. ';
    const textPath = `M ${c} ${c - ring} A ${ring} ${ring} 0 1 1 ${c - 0.001} ${c - ring}`;
    const fs = narrow ? 0.5 : 0.72;
    const repeat = 1;
    const tab = (() => {
      const a = Math.PI / 4, x = c + R * Math.cos(a), y = c + R * Math.sin(a), k = narrow ? 0.6 : 1;
      return `<g transform="rotate(-45 ${f(x)} ${f(y)}) translate(${f(x)} ${f(y)}) scale(${k})"><path d="M -1.5 -0.5 L -1.5 1.2 Q -1.5 2.2 -0.5 2.2 L 0.5 2.2 Q 1.5 2.2 1.5 1.2 L 1.5 -0.5 Z" fill="#fff" stroke="#c9c9c9" stroke-width="0.06"/><text x="0" y="1.5" class="nd-tab" text-anchor="middle">はがし口</text></g>`;
    })();
    const dotted = arc(c, c, inner - 0.2, Math.PI * 1.08, Math.PI * 1.92);
    const brand = Math.max(narrow ? 0.9 : 1, Math.min(2.6, inner * 0.5 - (narrow ? 1.2 : 2.8)));
    lid.innerHTML = `
      ${tab}
      <circle cx="${c}" cy="${c}" r="${R}" fill="#f4f4f1" stroke="#cfcfca" stroke-width="0.08"/>
      ${rim}
      <circle cx="${c}" cy="${c}" r="${band}" fill="#d3201b"/>
      <path id="nd-ring" d="${textPath}" fill="none"/>
      <text class="nd-round" style="font-size:${fs}px"><textPath href="#nd-ring">${words.repeat(repeat)}</textPath></text>
      <circle cx="${c}" cy="${c}" r="${inner}" fill="#fffdf6"/>
      <path d="${dotted}" fill="none" stroke="#d3201b" stroke-width="0.1" stroke-dasharray="0.3 0.25"/>
      ${narrow ? '' : `<text class="nd-cut" x="${c}" y="${f(c - inner + 1.6)}" text-anchor="middle">ここまで open to here</text>`}
      ${narrow ? '' : `<text class="nd-kana" x="${c}" y="${f(c - inner * 0.5 - 0.9)}" text-anchor="middle" style="font-size:${f(brand)}px">ほかほか</text>`}
      ${bowl(c, inner * 0.5)}
      <text class="nd-flavour" x="${c}" y="${f(c + inner * 0.78)}" text-anchor="middle" style="font-size:${f(Math.min(1.1, inner * 0.09))}px">鶏しょうゆ</text>`;
    const round = lid.querySelector<SVGTextElement>('.nd-round')!;
    const one = round.getComputedTextLength();
    if (one > 0) {
      const circ = 2 * Math.PI * ring - 0.3;
      const copies = Math.max(1, Math.round(circ / one));
      round.querySelector('textPath')!.textContent = words.repeat(copies);
      round.style.fontSize = `${f((0.97 * fs * circ) / (copies * one))}px`;
    }
    ticks = [...lid.querySelectorAll<SVGPathElement>('.nd-tick')];
    paint();
  });

  function paint() {
    const done = SECONDS - left;
    ticks.forEach((tick, k) => tick.classList.toggle('nd-on', done >= (k + 1) * (SECONDS / MARKS)));
    digits.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  }
  function run() {
    left = Math.max(0, SECONDS - Math.floor((performance.now() - started) / 1000));
    paint();
    if (left === 0) {
      main.toggleAttribute('data-ready', true);
      if (!reducedMotion()) main.toggleAttribute('data-steam', true);
      status.textContent = 'できあがり. Ready: lift the lid, stir well and eat while it is hot.';
      go.innerHTML = '<span lang="ja">もう一杯</span>Another cup';
      started = 0;
      return;
    }
    frame = requestAnimationFrame(run);
  }
  go.addEventListener('click', () => {
    cancelAnimationFrame(frame);
    main.removeAttribute('data-ready');
    main.removeAttribute('data-steam');
    if (started) {
      started = 0;
      left = SECONDS;
      paint();
      status.textContent = 'Stopped. The rim keeps time: one mark every five seconds.';
      go.innerHTML = '<span lang="ja">お湯を注いだら押す</span>Poured: start the timer';
      return;
    }
    started = performance.now();
    left = SECONDS;
    status.textContent = 'Lid closed. Don’t peek: steam is part of the recipe.';
    go.innerHTML = '<span lang="ja">やめる</span>Stop and reset';
    run();
  });
