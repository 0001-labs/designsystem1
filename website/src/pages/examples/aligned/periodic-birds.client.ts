  const tiles = [...document.querySelectorAll<HTMLButtonElement>('.table .tile')];
  const photo = document.getElementById('photo') as HTMLImageElement;
  const ghost = document.getElementById('ghost') as HTMLElement;
  const detail = document.getElementById('detail') as HTMLElement;
  const set = (id: string, text: string) => { (document.getElementById(id) as HTMLElement).textContent = text; };

  function choose(tile: HTMLButtonElement) {
    tiles.forEach(t => t.classList.toggle('on', t === tile));
    const d = tile.dataset;
    set('d-n', d.n!); set('d-symbol', d.symbol!); set('d-name', d.name!); set('d-family', d.family!);
    set('d-span', d.span!); set('d-weight', Number(d.weight).toLocaleString('en-GB')); set('d-habitat', d.habitat!);
    detail.className = 'detail ' + [...tile.classList].find(c => !['tile', 'on'].includes(c));
    if (d.photo) { photo.src = `/examples/images/birdie-${d.photo}.jpg`; photo.alt = d.name!; photo.hidden = false; ghost.textContent = ''; }
    else { photo.hidden = true; photo.removeAttribute('src'); ghost.textContent = d.symbol!; }
  }
  tiles.forEach(tile => {
    tile.addEventListener('click', () => choose(tile));
    tile.addEventListener('mouseenter', () => choose(tile));
    tile.addEventListener('focus', () => choose(tile));
  });
  choose(tiles[0]);
