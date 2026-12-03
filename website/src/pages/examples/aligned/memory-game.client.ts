  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  interface Bird { id: string; name: string; latin: string; where: string }
  const BIRDS: Bird[] = [
    { id: 'puffin', name: 'Puffin', latin: 'Fratercula arctica', where: 'sea cliffs' },
    { id: 'kingfisher', name: 'Kingfisher', latin: 'Alcedo atthis', where: 'slow rivers' },
    { id: 'robin', name: 'Robin', latin: 'Erithacus rubecula', where: 'every garden' },
    { id: 'jay', name: 'Jay', latin: 'Garrulus glandarius', where: 'oak woods' },
    { id: 'wren', name: 'Wren', latin: 'Troglodytes troglodytes', where: 'low hedges' },
    { id: 'goldfinch', name: 'Goldfinch', latin: 'Carduelis carduelis', where: 'thistle heads' },
    { id: 'barn-owl', name: 'Barn owl', latin: 'Tyto alba', where: 'field edges at dusk' },
    { id: 'oystercatcher', name: 'Oystercatcher', latin: 'Haematopus ostralegus', where: 'shingle and mud' },
  ];

  const $ = (id: string) => document.getElementById(id)!;
  const board = $('mg-board'), movesOut = $('mg-moves'), pairsOut = $('mg-pairs'), timeOut = $('mg-time');
  const status = $('mg-status'), checklist = $('mg-checklist'), deal = $('mg-deal') as HTMLButtonElement;

  const FOOT = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 5.6 L5 1.4 M5 5.6 L2 2.6 M5 5.6 L8 2.6 M5 5.6 L5 8.6" /></svg>';

  let order: Bird[] = [];
  let open: HTMLButtonElement[] = [];
  let found = new Set<string>();
  let moves = 0, started = 0, ticking = 0, locked = false;

  const shuffle = <T,>(list: T[]) => {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  const clock = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  function renderChecklist() {
    checklist.innerHTML = BIRDS.map(bird => `<li class="${found.has(bird.id) ? 'is-found' : ''}"><span class="mg-tick" aria-hidden="true"></span><b>${bird.name}</b><i>${bird.latin}</i><span class="sr">${found.has(bird.id) ? ', found' : ''}</span></li>`).join('');
  }

  function dealCards() {
    window.clearInterval(ticking);
    order = shuffle([...BIRDS, ...BIRDS]);
    open = []; found = new Set(); moves = 0; started = 0; locked = false;
    movesOut.textContent = '0'; pairsOut.textContent = '0'; timeOut.textContent = '0:00';
    status.textContent = 'Turn any card to begin.';
    document.documentElement.toggleAttribute('data-mg-won', false);
    board.innerHTML = order.map((bird, index) => `
      <button type="button" class="mg-card" data-bird="${bird.id}" data-index="${index}" role="gridcell" aria-label="Card ${index + 1}, face down">
        <span class="mg-face mg-back">${FOOT}</span>
        <span class="mg-face mg-front"><img src="/examples/images/birdie-${bird.id}.jpg" alt="" loading="lazy" /><span class="mg-name">${bird.name}</span></span>
      </button>`).join('');
    renderChecklist();
  }

  function turn(card: HTMLButtonElement) {
    if (locked || card.classList.contains('is-up')) return;
    if (!started) { started = Date.now(); ticking = window.setInterval(() => (timeOut.textContent = clock(Date.now() - started)), 1000); }
    const bird = BIRDS.find(b => b.id === card.dataset.bird)!;
    card.classList.add('is-up');
    card.setAttribute('aria-label', `Card ${Number(card.dataset.index) + 1}, ${bird.name}`);
    open.push(card);
    if (open.length < 2) { status.textContent = `${bird.name}. Now find its pair.`; return; }

    moves++;
    movesOut.textContent = String(moves);
    const [a, b] = open;
    open = [];
    if (a.dataset.bird === b.dataset.bird) {
      found.add(bird.id);
      a.classList.add('is-matched'); b.classList.add('is-matched');
      pairsOut.textContent = String(found.size);
      renderChecklist();
      if (found.size === BIRDS.length) return win();
      status.textContent = `A pair of ${bird.name === 'Goldfinch' ? 'goldfinches' : bird.name.toLowerCase() + 's'}, from ${bird.where}. ${BIRDS.length - found.size} to go.`;
      return;
    }
    const other = BIRDS.find(x => x.id === a.dataset.bird)!;
    status.textContent = `${other.name} and ${bird.name.toLowerCase()}: not a pair.`;
    locked = true;
    window.setTimeout(() => {
      for (const card of [a, b]) {
        card.classList.remove('is-up');
        card.setAttribute('aria-label', `Card ${Number(card.dataset.index) + 1}, face down`);
      }
      locked = false;
    }, reducedMotion() ? 700 : 950);
  }

  function win() {
    window.clearInterval(ticking);
    const time = clock(Date.now() - started);
    const rank = moves <= 12 ? 'Ornithologist' : moves <= 16 ? 'Field naturalist' : moves <= 22 ? 'Keen birder' : 'Fair-weather twitcher';
    status.textContent = `All eight in ${moves} turns and ${time}. Rank: ${rank}.`;
    document.documentElement.toggleAttribute('data-mg-won', true);
    deal.focus();
  }

  board.addEventListener('click', event => {
    const card = (event.target as HTMLElement).closest<HTMLButtonElement>('.mg-card');
    if (card) turn(card);
  });

  board.addEventListener('keydown', event => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 };
    const step = steps[event.key];
    const current = (event.target as HTMLElement).closest<HTMLButtonElement>('.mg-card');
    if (!step || !current) return;
    event.preventDefault();
    const cards = [...board.querySelectorAll<HTMLButtonElement>('.mg-card')];
    const next = cards[Number(current.dataset.index) + step];
    next?.focus();
  });

  deal.addEventListener('click', () => { dealCards(); board.querySelector<HTMLButtonElement>('.mg-card')?.focus(); });

  onSquares(({ across, down, narrow }) => {
    if (narrow) {
      board.style.removeProperty('grid-column'); board.style.removeProperty('grid-row');
      board.style.setProperty('--c', '3'); board.style.setProperty('--g', '0');
      return;
    }
    const roomH = down - 4, roomW = across - 26;
    const c = Math.max(3, Math.min(8, Math.floor((roomH - 3) / 4), Math.floor((roomW - 3) / 4)));
    const size = 4 * c + 3;
    const left = 24 + Math.max(0, Math.floor((across - 24 - size - 1) / 2));
    const top = 2 + Math.max(0, Math.floor((down - 3 - size) / 2));
    board.style.setProperty('--c', String(c)); board.style.setProperty('--g', '1');
    board.style.gridColumn = `${left} / span ${size}`;
    board.style.gridRow = `${top} / span ${size}`;
  });

  dealCards();
