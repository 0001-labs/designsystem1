  import { onSquares } from '../../../lib/aligned-study';

  const ticks = document.getElementById('enc-ticks')!;
  let marks = '';
  for (let i = 0; i <= 26; i++) {
    const long = i % 4 === 0 ? 0.32 : 0.16;
    marks += `<line x1="${2.1 + i * 0.25}" y1="4.5" x2="${2.1 + i * 0.25}" y2="${4.5 + long}" />`;
    if (i <= 15) marks += `<line x1="1.9" y1="${4.3 - i * 0.25}" x2="${1.9 - long}" y2="${4.3 - i * 0.25}" />`;
  }
  ticks.innerHTML = marks;

  const squill = document.getElementById('enc-squill')!;
  let s = '<path d="M7 6.95C5.6 6.95 5.2 6.2 5.6 5.6C6 5 6.7 4.9 7 4.2C7.3 4.9 8 5 8.4 5.6C8.8 6.2 8.4 6.95 7 6.95Z" fill="url(#enc-hatch)" stroke="#23201a" stroke-width="0.05"/>';
  s += '<path d="M7 4.4C6.7 5.2 6.4 6 6.5 6.9M7 4.4C7.3 5.2 7.6 6 7.5 6.9" fill="none" stroke="#23201a" stroke-width="0.03"/>';
  for (let i = 0; i < 9; i++) s += `<path d="M${6.1 + i * 0.22} 6.9q${(i - 4) * 0.08} 0.4 ${(i - 4) * 0.12} 0.8" fill="none" stroke="#23201a" stroke-width="0.025"/>`;
  s += '<path d="M7 4.3V0.35" stroke="#23201a" stroke-width="0.07"/>';
  for (let i = 0; i < 34; i++) {
    const y = 0.45 + i * 0.1;
    const side = i % 2 ? 1 : -1;
    const reach = 0.25 + Math.min(i, 26) * 0.012;
    const x = 7 + side * reach;
    s += `<path d="M7 ${y + 0.12}L${x} ${y}" stroke="#23201a" stroke-width="0.02"/>`;
    if (i > 28) { s += `<circle cx="${x}" cy="${y}" r="0.05" fill="#23201a"/>`; continue; }
    let star = '';
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + i; star += `M${x} ${y}l${(Math.cos(a) * 0.13).toFixed(3)} ${(Math.sin(a) * 0.13).toFixed(3)}`; }
    s += `<path d="${star}" stroke="#23201a" stroke-width="0.03" stroke-linecap="round"/>`;
  }
  squill.innerHTML = s;

  const text = document.getElementById('text')!;

  function number() {
    const figures = [...text.querySelectorAll<HTMLElement>('.enc-fig')].filter(figure => !figure.hidden);
    figures.forEach((figure, index) => {
      const n = figure.querySelector<HTMLElement>('.enc-n')!;
      n.dataset.was ??= n.textContent!;
      n.textContent = String(index + 1);
      text.querySelectorAll<HTMLElement>(`.enc-ref[data-fig="${n.dataset.was}"]`).forEach(ref => (ref.textContent = String(index + 1)));
    });
  }
  const right = document.getElementById('guide-right')!;
  const root = document.documentElement;

  onSquares(({ across, down, narrow }) => {
    if (narrow) { text.querySelectorAll<HTMLElement>('[data-cut]').forEach(passage => (passage.hidden = false)); number(); right.textContent = 'SQUIRREL'; return; }
    const half = Math.floor((across - 4) / 2);
    const col = Math.min(16, Math.floor((half - 6) / 2));
    const start = 1 + Math.floor((across - 2 * half) / 2);
    const set = (name: string, value: number) => root.style.setProperty(name, String(value));
    set('--enc-half', half);
    set('--enc-l', start);
    set('--enc-r', start + half);
    set('--enc-rr', start + half + 1);
    set('--enc-page-w', 2 * col + 2);
    set('--enc-text-l', start + half - 1 - 2 * col - 2);
    set('--enc-text-w', 4 * col + 6);
    set('--enc-rows', down - 9);
    requestAnimationFrame(() => {
      const all = [...text.querySelectorAll<HTMLElement>('[data-cut]')];
      const groups = [...new Set(all.map(passage => +passage.dataset.cut!))].sort((a, b) => a - b).map(n => all.filter(passage => +passage.dataset.cut! === n));
      const show = (group: HTMLElement[], shown: boolean) => group.forEach(passage => (passage.hidden = !shown));
      all.forEach(passage => (passage.hidden = false));
      const over = () => text.scrollWidth > text.clientWidth + 1;
      const dropped: HTMLElement[][] = [];
      for (const group of groups) { if (!over()) break; show(group, false); dropped.push(group); }
      for (const group of dropped.reverse()) { show(group, true); if (over()) show(group, false); }
      number();
      const edge = text.getBoundingClientRect();
      let last = 'SQUARE';
      text.querySelectorAll<HTMLElement>('.enc-head').forEach(head => {
        const box = head.getBoundingClientRect();
        if (box.width && box.left < edge.right && box.bottom <= edge.bottom + 1) last = head.textContent!.trim();
      });
      right.textContent = last;
    });
  });
