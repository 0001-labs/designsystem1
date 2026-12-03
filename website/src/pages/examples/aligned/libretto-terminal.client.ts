  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const SCENES: [string, number, number, number, number][] = [
    ['I/1', 22, 28, 31, 18], ['I/2', 28, 25, 33, 21], ['I/3', 25, 34, 38, 24], ['I/4', 34, 46, 51, 30], ['I/5', 46, 41, 49, 37], ['I/6', 41, 38, 44, 33],
    ['II/1', 38, 30, 40, 26], ['II/2', 30, 44, 47, 29], ['II/3', 44, 52, 58, 42], ['II/4', 52, 71, 78, 50], ['II/5', 71, 66, 80, 61],
    ['III/1', 66, 57, 68, 52], ['III/2', 57, 63, 70, 54], ['III/3', 63, 88, 94, 60], ['III/4', 88, 74, 96, 70],
  ];
  const chart = document.getElementById('chart') as unknown as SVGSVGElement;
  onSquares(({ across, down, narrow }) => {
    const wide = narrow ? across - 1 : across - 36 - 1;
    const high = narrow ? 14 : Math.max(10, Math.min(18, down - 22)) - 1;
    const plotW = wide - 4;
    const step = narrow ? plotW / SCENES.length : Math.max(1, Math.floor((plotW * 2) / SCENES.length) / 2);
    const plotH = high - 2;
    const y = (v: number) => 0.5 + plotH - (v / 100) * plotH;
    chart.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    chart.style.height = `calc(${high} * var(--u))`;
    let out = '';
    for (let v = 0; v <= 100; v += 25) out += `<path d="M0 ${y(v)}H${plotW}" class="grid"/><text x="${plotW + 0.4}" y="${y(v) + 0.25}" class="axis">${v}</text>`;
    let act = '';
    SCENES.forEach(([name, o, c, h, l], i) => {
      const x = i * step + step / 2;
      const up = c >= o;
      out += `<path d="M${x} ${y(h)}V${y(l)}" class="${up ? 'up' : 'dn'}"/>`;
      out += `<rect x="${x - 0.35}" y="${y(Math.max(o, c))}" width="0.7" height="${Math.max(0.08, Math.abs(y(o) - y(c)))}" class="${up ? 'up' : 'dn'}"/>`;
      const a = name.split('/')[0];
      if (a !== act) { act = a; out += `<text x="${i * step}" y="${high - 0.3}" class="axis">ACT ${a}</text><path d="M${i * step} ${0.5}V${high - 1}" class="act"/>`; }
    });
    chart.innerHTML = out;
  });

  const clock = document.getElementById('clock') as HTMLElement;
  let seconds = 21 * 3600 + 23 * 60 + 7;
  const pad = (n: number) => String(n).padStart(2, '0');
  setInterval(() => { seconds++; clock.textContent = `${pad(Math.floor(seconds / 3600) % 24)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`; }, 1000);

  if (!reducedMotion()) {
    const rows = [...document.querySelectorAll<HTMLTableRowElement>('#watch tr')];
    setInterval(() => {
      const row = rows[Math.floor(Math.random() * rows.length)];
      const move = Math.round((Math.random() - 0.48) * 40) / 100 || 0.05;
      const last = Math.max(0.05, Number(row.dataset.last) + move);
      const chg = Number(row.dataset.chg) + move;
      row.dataset.last = String(last); row.dataset.chg = String(chg);
      const cell = (k: string) => row.querySelector(`.${k}`) as HTMLElement;
      cell('last').textContent = last.toFixed(2);
      cell('chg').textContent = `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}`;
      cell('pct').textContent = `${((chg / (last - chg)) * 100).toFixed(1)}%`;
      for (const k of ['chg', 'pct']) { cell(k).classList.toggle('up', chg >= 0); cell(k).classList.toggle('dn', chg < 0); }
      cell('vol').textContent = String(Number(cell('vol').textContent) + 1);
      const flash = move >= 0 ? 'tick-up' : 'tick-dn';
      cell('last').classList.add(flash);
      setTimeout(() => cell('last').classList.remove(flash), 650);
    }, 1700);
  }

  const transl = document.querySelector('#transl span') as HTMLElement;
  document.querySelectorAll<HTMLElement>('#book [data-en]').forEach(line => {
    const show = () => { transl.textContent = `${line.children[2].textContent}: ${line.dataset.en}`; };
    line.addEventListener('pointerenter', show);
    line.addEventListener('focus', show);
  });
