  import { onSquares } from '../../../lib/aligned-study';

  const $ = (id: string) => document.getElementById(id)!;
  const caption = $('caption'), big = $('big'), bigPicto = $('big-picto'), bigName = $('big-name'), bigJa = $('big-ja'), bigWhere = $('big-where');
  const tiles = [...document.querySelectorAll<HTMLButtonElement>('.apt-tile')];
  const segs = [...document.querySelectorAll<HTMLElement>('.apt-seg')];
  const where: Record<string, string> = JSON.parse(big.dataset.where || '{}');

  function choose(tile: HTMLButtonElement) {
    const key = tile.dataset.picto!;
    tiles.forEach(t => t.setAttribute('aria-pressed', String(t === tile)));
    bigPicto.innerHTML = tile.querySelector('.apt-tile-face')!.innerHTML;
    bigName.textContent = tile.querySelector<HTMLElement>('.apt-tile-name')!.dataset.name!;
    bigJa.textContent = tile.querySelector('.apt-tile-ja')!.textContent;
    bigWhere.textContent = where[key] ?? '';
    segs.forEach(seg => seg.classList.toggle('lit', seg.dataset.picto === key));
  }
  tiles.forEach(tile => tile.addEventListener('click', () => choose(tile)));

  onSquares(({ across, down, narrow }) => {
    const stage = document.querySelector<HTMLElement>('.apt')!;
    const seg = narrow ? across - 2 : Math.floor((across - 4) / 3);
    stage.style.setProperty('--seg', String(seg));
    segs.forEach(s => (s.style.gridColumn = `span ${seg}`));
    if (narrow) { big.style.gridColumn = ''; big.style.gridRow = ''; caption.style.gridColumn = ''; return; }
    const right = across - 32;
    const size = Math.max(8, Math.min(right - 3 - 13, down - 14) & ~3);
    big.style.gridColumn = `3 / span ${size}`;
    big.style.gridRow = `10 / span ${size}`;
    caption.style.gridColumn = `${3 + size + 1} / ${right + 1}`;
  });
