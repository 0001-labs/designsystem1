  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const stage = document.getElementById('bp')!;
  const paper = document.getElementById('paper')!;
  const status = document.getElementById('status')!;
  const post = document.getElementById('post') as HTMLButtonElement;
  const done = document.getElementById('done')!;
  const boxes = [...document.querySelectorAll<HTMLButtonElement>('.bp-box')];
  const names = boxes.map(b => b.closest('.bp-cand')!.querySelector('b')!.textContent!);

  const perf = document.getElementById('perf')!;
  let holes = '';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    holes += `<circle cx="${1.5 + Math.cos(a) * 1.3}" cy="${1.5 + Math.sin(a) * 1.3}" r="0.06" />`;
  }
  const letters = [[1.05, 1.15], [1.05, 1.85], [1.55, 1.85], [1.85, 1.15], [2, 1.85], [2.15, 1.5], [2.3, 1.85], [2.45, 1.15]];
  const along = (a: number[], b: number[], n: number) => { for (let k = 0; k <= n; k++) holes += `<circle cx="${a[0] + (b[0] - a[0]) * k / n}" cy="${a[1] + (b[1] - a[1]) * k / n}" r="0.05" />`; };
  along(letters[0], letters[1], 5); along(letters[1], letters[2], 3);
  along(letters[3], letters[4], 5); along(letters[4], letters[5], 3); along(letters[5], letters[6], 3); along(letters[6], letters[7], 5);
  perf.innerHTML = holes;

  const wobble = () => (Math.random() - 0.5) * 0.5;
  const stroke = (x1: number, y1: number, x2: number, y2: number) => {
    const mx = (x1 + x2) / 2 + wobble();
    const my = (y1 + y2) / 2 + wobble();
    return `<path pathLength="1" d="M ${x1 + wobble()} ${y1 + wobble()} Q ${mx} ${my} ${x2 + wobble()} ${y2 + wobble()}" />`;
  };

  function update() {
    const marked = boxes.filter(b => b.getAttribute('aria-pressed') === 'true');
    paper.classList.toggle('is-spoilt', marked.length > 1);
    post.disabled = marked.length !== 1;
    if (!marked.length) status.textContent = 'No cross yet.';
    else if (marked.length === 1) status.textContent = `One cross, for ${names[boxes.indexOf(marked[0])]}. Fold and post when you are ready.`;
    else status.textContent = `${marked.length} crosses: this paper would be spoilt. Press a cross again to rub it out.`;
  }

  boxes.forEach(box => {
    box.addEventListener('click', () => {
      const svg = box.querySelector('svg')!;
      const on = box.getAttribute('aria-pressed') !== 'true';
      box.setAttribute('aria-pressed', String(on));
      svg.innerHTML = on ? stroke(0.55, 0.5, 2.45, 2.5) + stroke(2.5, 0.55, 0.5, 2.45) : '';
      if (on && !reducedMotion()) {
        svg.querySelectorAll('path').forEach((p, i) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 180, delay: i * 200, fill: 'backwards', easing: 'ease-in' }));
      }
      update();
    });
  });

  post.addEventListener('click', () => {
    const finish = () => { paper.hidden = true; done.hidden = false; (document.getElementById('again') as HTMLButtonElement).focus(); };
    if (reducedMotion()) { finish(); return; }
    paper.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'perspective(1200px) rotateX(-88deg)', transformOrigin: '50% 50%', opacity: 1, offset: 0.5 },
      { transform: 'perspective(1200px) rotateX(-88deg) translateY(60%) scale(0.6)', opacity: 0 },
    ], { duration: 700, easing: 'cubic-bezier(.5,0,.6,1)' }).finished.then(finish);
  });
  document.getElementById('again')!.addEventListener('click', () => { document.getElementById('refused')!.hidden = false; });

  const string = document.getElementById('string') as unknown as SVGSVGElement;
  onSquares(({ across, down, narrow }) => {
    if (narrow) return;
    const x0 = Math.max(3, Math.floor((across - 50) / 2) + 1);
    stage.style.setProperty('--x-notice', String(x0));
    stage.style.setProperty('--x-paper', String(x0 + 18));
    stage.style.setProperty('--x-string', String(x0 + 46));
    stage.style.setProperty('--x-pencil', String(x0 + 47));
    const high = Math.max(8, Math.floor(down / 2) - 4);
    stage.style.setProperty('--string-h', String(high));
    stage.style.setProperty('--pencil-row', String(high + 1));
    string.setAttribute('viewBox', `0 0 4 ${high}`);
    string.innerHTML = `<path d="M 3.5 0 C 3.5 ${high * 0.4} 0.2 ${high * 0.55} 1.5 ${high}" />`;
  });
