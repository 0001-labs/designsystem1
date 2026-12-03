  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  onSquares(({ across, narrow }) => {
    if (!narrow) document.documentElement.style.setProperty('--cc-col', String(Math.max(1, Math.floor((across - 60) / 2) + 1)));
  });

  const root = document.querySelector<HTMLElement>('.tape')!;
  const tracks = [...document.querySelectorAll<HTMLElement>('[data-track]')];
  const play = document.getElementById('cc-play') as HTMLButtonElement;
  const counter = document.getElementById('cc-counter')!;
  const now = document.getElementById('cc-now')!;
  let current = -1, count = 0, timer = 0;

  function mark(index: number) {
    current = Math.max(0, Math.min(tracks.length - 1, index));
    tracks.forEach((t, k) => t.classList.toggle('cc-on', k === current));
    const side = current < 7 ? 'A' : 'B';
    const t = tracks[current];
    now.textContent = `Side ${side}, ${t.querySelector('.cc-title')!.textContent} by ${t.querySelector('.cc-artist')!.textContent}`;
    count = current * 64 + (current >= 7 ? 40 : 0);
    counter.textContent = String(count).padStart(3, '0');
  }
  function stop() {
    clearInterval(timer);
    play.setAttribute('aria-pressed', 'false');
    root.classList.remove('cc-playing');
  }
  play.addEventListener('click', () => {
    if (play.getAttribute('aria-pressed') === 'true') return stop();
    play.setAttribute('aria-pressed', 'true');
    if (!reducedMotion()) root.classList.add('cc-playing');
    if (current < 0) mark(0);
    let tick = 0;
    timer = window.setInterval(() => {
      count++;
      counter.textContent = String(count % 1000).padStart(3, '0');
      if (++tick % 16 === 0) {
        if (current === tracks.length - 1) { stop(); now.textContent = 'The end of side B. Click.'; return; }
        mark(current + 1);
      }
    }, 250);
  });
  document.getElementById('cc-stop')!.addEventListener('click', stop);
  document.getElementById('cc-rew')!.addEventListener('click', () => mark(current <= 0 ? 0 : current - 1));
  document.getElementById('cc-ff')!.addEventListener('click', () => mark(current + 1));
