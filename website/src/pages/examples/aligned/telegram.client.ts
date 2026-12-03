  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const box = document.getElementById('tg-message')!;
  const to = document.getElementById('tg-to')!;
  let pasted = false;
  let perChar = 0;

  function cut(into: HTMLElement, room: number, unit: number, tearAtStop: boolean) {
    const text = into.getAttribute('aria-label')!.toUpperCase();
    into.innerHTML = '';
    if (!perChar) {
      const probe = document.createElement('span');
      probe.className = 'tg-strip';
      probe.textContent = 'M'.repeat(20);
      into.append(probe);
      perChar = probe.getBoundingClientRect().width / 20 - unit / 20;
      probe.remove();
    }
    const max = Math.max(8, Math.floor((room * unit - unit) / perChar));
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      if (line && (line + ' ' + word).length > max) { lines.push(line); line = word; }
      else line = line ? `${line} ${word}` : word;
      if (tearAtStop && word === 'STOP' && line.length > max * 0.55) { lines.push(line); line = ''; }
    }
    if (line) lines.push(line);
    lines.forEach((words, index) => {
      const strip = document.createElement('span');
      strip.className = 'tg-strip';
      strip.textContent = words;
      strip.style.setProperty('--i', String(index + (into === box ? 1 : 0)));
      into.append(strip);
      strip.style.width = `calc(${Math.ceil(strip.getBoundingClientRect().width / unit)} * var(--u))`;
    });
  }

  onSquares(({ across, unit, narrow }) => {
    const room = narrow ? across - 2 : Math.min(34, across - 32);
    perChar = 0;
    if (pasted) document.querySelector('.tg')!.classList.remove('tg-pasting');
    cut(to, room, unit, false);
    cut(box, room, unit, true);
    if (!pasted && !narrow && !reducedMotion()) {
      const tg = document.querySelector('.tg')!;
      tg.classList.add('tg-pasting');
      setTimeout(() => tg.classList.remove('tg-pasting'), 1000 + box.children.length * 320);
    }
    pasted = true;
  });
