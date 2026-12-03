  const sheet = document.getElementById('sheet') as HTMLElement;
  const selection = document.getElementById('selection') as HTMLElement;
  const refOut = document.getElementById('ref') as HTMLElement;
  const fOut = document.getElementById('ftext') as HTMLElement;
  const cells = [...sheet.querySelectorAll<HTMLElement>('.cell')];
  const letter = (c: number) => String.fromCharCode(64 + c);
  let at = { c: 2, r: 5 };

  const covering = (c: number, r: number) => cells.find(el => {
    const d = el.dataset;
    return c >= +d.c! && c < +d.c! + +d.w! && r >= +d.r! && r < +d.r! + +d.h!;
  });

  function select(c: number, r: number) {
    c = Math.max(1, Math.min(30, c));
    r = Math.max(1, Math.min(60, r));
    const cell = covering(c, r);
    const box = cell ? { c: +cell.dataset.c!, r: +cell.dataset.r!, w: +cell.dataset.w!, h: +cell.dataset.h! } : { c, r, w: 1, h: 1 };
    at = { c: box.c, r: box.r };
    selection.style.gridColumn = `${box.c + 1} / span ${box.w}`;
    selection.style.gridRow = `${box.r + 1} / span ${box.h}`;
    refOut.textContent = letter(box.c) + box.r;
    fOut.textContent = cell?.dataset.f ?? '';
    sheet.querySelectorAll('.colh, .rowh').forEach(h => {
      const el = h as HTMLElement;
      const on = el.dataset.c ? +el.dataset.c >= box.c && +el.dataset.c < box.c + box.w : +el.dataset.r! >= box.r && +el.dataset.r! < box.r + box.h;
      el.classList.toggle('on', on);
    });
  }

  sheet.addEventListener('pointerdown', event => {
    const rect = sheet.getBoundingClientRect();
    const unit = sheet.querySelector('.rowh')!.getBoundingClientRect().height;
    const x = event.clientX - rect.left + sheet.scrollLeft;
    const y = event.clientY - rect.top + sheet.scrollTop;
    const c = Math.floor((x - 2 * unit) / (3 * unit)) + 1;
    const r = Math.floor((y - unit) / unit) + 1;
    if (c >= 1 && r >= 1) select(c, r);
  });
  sheet.addEventListener('keydown', event => {
    const box = covering(at.c, at.r);
    const w = box ? +box.dataset.w! : 1;
    const h = box ? +box.dataset.h! : 1;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [w, 0], ArrowUp: [0, -1], ArrowDown: [0, h], Enter: [0, h], Tab: [w, 0] };
    const m = moves[event.key];
    if (!m) return;
    event.preventDefault();
    select(at.c + m[0], at.r + m[1]);
  });
  select(2, 5);
