  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const root = document.getElementById('bb')!;
  const windowBox = document.getElementById('bb-window')!;
  const roll = document.getElementById('bb-roll')!;
  const numberRoll = document.getElementById('bb-number-roll')!;
  const arm = document.getElementById('bb-arm')!;
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('#bb-list button')];
  const total = buttons.length;
  const names = buttons.map(button => button.querySelector('.bb-name')!.textContent ?? '');
  const sheets = [...document.querySelectorAll<HTMLElement>('.bb-sheet')];
  let at = 4;
  let turns = at * 3;

  function squeeze() {
    document.querySelectorAll<HTMLElement>('.bb-place > span, .bb-via > span, .bb-digits > span').forEach(line => {
      line.style.transform = '';
      const room = line.parentElement!.clientWidth;
      const need = line.scrollWidth;
      if (need > room && room > 0) line.style.transform = `scaleX(${(room / need).toFixed(3)})`;
    });
  }

  function go(next: number) {
    next = Math.max(0, Math.min(total - 1, next));
    const distance = Math.abs(next - at);
    if (!distance) return;
    turns += (next - at) * 3;
    at = next;
    const still = reducedMotion();
    const duration = still ? 0 : Math.min(1600, 380 + distance * 140);
    for (const el of [roll, numberRoll]) {
      el.style.transitionDuration = `${duration}ms`;
      el.style.setProperty('--bb-at', String(at));
    }
    arm.style.transitionDuration = `${duration}ms`;
    arm.style.transform = `rotate(${turns * 120}deg)`;
    if (!still && distance > 1) {
      windowBox.classList.add('bb-running');
      window.setTimeout(() => windowBox.classList.remove('bb-running'), duration - 220);
    }
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === at)));
    sheets.forEach((sheet, index) => { sheet.hidden = index !== at; });
    windowBox.setAttribute('aria-valuenow', String(at + 1));
    windowBox.setAttribute('aria-valuetext', names[at]);
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => go(index)));
  document.getElementById('bb-up')!.addEventListener('click', () => go(at - 1));
  document.getElementById('bb-down')!.addEventListener('click', () => go(at + 1));
  windowBox.addEventListener('keydown', event => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (step) { event.preventDefault(); go(at + step); }
    if (event.key === 'Home') { event.preventDefault(); go(0); }
    if (event.key === 'End') { event.preventDefault(); go(total - 1); }
  });
  let wheel = 0;
  let lastWheel = 0;
  windowBox.addEventListener('wheel', event => {
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 400) wheel = 0;
    lastWheel = now;
    wheel += event.deltaY;
    if (Math.abs(wheel) >= 60) { go(at + Math.sign(wheel)); wheel = 0; }
  }, { passive: false });

  onSquares(() => {
    root.style.setProperty('--bb-at', String(at));
    roll.style.setProperty('--bb-at', String(at));
    numberRoll.style.setProperty('--bb-at', String(at));
    requestAnimationFrame(squeeze);
  });
  document.fonts?.ready.then(squeeze);
