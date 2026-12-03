  const plan = document.getElementById('plan') as unknown as SVGSVGElement;
  const readout = document.getElementById('readout') as HTMLElement;
  const rows = [...document.querySelectorAll<HTMLTableRowElement>('.schedule tbody tr')];
  const rooms = new Map(rows.map(r => [r.dataset.room!, r]));

  function light(id: string | null) {
    plan.querySelectorAll('[data-room]').forEach(el => el.classList.toggle('lit', el.getAttribute('data-room') === id));
    rows.forEach(r => r.classList.toggle('lit', r.dataset.room === id));
    const row = id ? rooms.get(id) : null;
    readout.textContent = row
      ? `${row.cells[0].textContent}: ${row.cells[2].textContent} m², ${row.cells[1].textContent} m`
      : 'Point at a room for its area.';
  }
  plan.addEventListener('pointerover', event => {
    const id = (event.target as Element).getAttribute?.('data-room');
    light(id ?? null);
  });
  plan.addEventListener('pointerleave', () => light(null));
  rows.forEach(r => {
    r.addEventListener('pointerenter', () => light(r.dataset.room!));
    r.addEventListener('focus', () => light(r.dataset.room!));
    r.addEventListener('pointerleave', () => light(null));
    r.addEventListener('blur', () => light(null));
  });
