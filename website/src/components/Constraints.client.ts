  type Spot = { x: number; y: number; w: number; h: number };
  const hits = (a: Spot, b: Spot) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  for (const snap of document.querySelectorAll<HTMLElement>('[data-loupe-scene] [data-snap]')) {
    const figure = snap.closest<HTMLElement>('[data-loupe]');
    const copy = figure?.querySelector<HTMLElement>('[data-loupe-zoomed] [data-snap]');
    if (!figure || !copy) continue;
    const columns = Number(getComputedStyle(figure).getPropertyValue('--w'));
    const rows = Number(getComputedStyle(figure).getPropertyValue('--h'));
    const blocks = [...snap.querySelectorAll<HTMLElement>('[data-block]')];
    const copies = [...copy.querySelectorAll<HTMLElement>('[data-block]')];
    const overlaps = [snap, copy].map((scene) => scene.querySelector<HTMLElement>('[data-overlap]'));
    const announce = snap.querySelector<HTMLElement>('[data-announce]');
    const spots: Spot[] = blocks.map((block) => {
      const value = (name: string) => Number(block.style.getPropertyValue(name));
      return { x: value('--x'), y: value('--y'), w: value('--bw'), h: value('--bh') };
    });

    const set = (index: number, name: string, value: string | null) => {
      for (const block of [blocks[index], copies[index]]) {
        if (!block) continue;
        if (value === null) block.style.removeProperty(name);
        else block.style.setProperty(name, value);
      }
    };
    const free = (index: number, spot: Spot) =>
      spot.x >= 0 && spot.y >= 0 && spot.x + spot.w <= columns && spot.y + spot.h <= rows &&
      spots.every((other, j) => j === index || !hits(spot, other));
    const nearest = (index: number, x: number, y: number): Spot => {
      const { w, h } = spots[index];
      let best = spots[index];
      let distance = Infinity;
      for (let row = 0; row + h <= rows; row++) for (let column = 0; column + w <= columns; column++) {
        const spot = { x: column, y: row, w, h };
        const d = (column - x) ** 2 + (row - y) ** 2;
        if (d < distance && free(index, spot)) [best, distance] = [spot, d];
      }
      return best;
    };
    const describe = (index: number) => {
      const { x, y } = spots[index];
      const label = `${blocks[index].dataset.name}, column ${x + 1}, row ${y + 1}`;
      blocks[index].setAttribute('aria-label', label);
      return label;
    };
    const showOverlap = (spot: Spot | null) => {
      for (const overlap of overlaps) {
        if (!overlap) continue;
        overlap.hidden = !spot;
        if (!spot) continue;
        overlap.style.setProperty('--ox', String(spot.x * 20));
        overlap.style.setProperty('--oy', String(spot.y * 20));
        overlap.style.setProperty('--ow', String(spot.w * 20));
        overlap.style.setProperty('--oh', String(spot.h * 20));
      }
    };
    const land = (index: number, spot: Spot) => {
      spots[index] = spot;
      set(index, '--x', String(spot.x));
      set(index, '--y', String(spot.y));
      set(index, '--dx', null);
      set(index, '--dy', null);
      set(index, 'z-index', null);
      for (const block of [blocks[index], copies[index]]) {
        delete block?.dataset.dragging;
        delete block?.dataset.collides;
      }
      showOverlap(null);
    };

    blocks.forEach((block, index) => {
      describe(index);
      let start: { x: number; y: number; pixel: number } | null = null;
      let moved = { x: spots[index].x, y: spots[index].y };

      block.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        block.setPointerCapture(event.pointerId);
        start = { x: event.clientX, y: event.clientY, pixel: snap.getBoundingClientRect().width / (columns * 20) };
        for (const each of [block, copies[index]]) if (each) each.dataset.dragging = '';
        set(index, 'z-index', '2');
      });
      block.addEventListener('pointermove', (event) => {
        if (!start) return;
        const dx = (event.clientX - start.x) / start.pixel;
        const dy = (event.clientY - start.y) / start.pixel;
        set(index, '--dx', String(dx));
        set(index, '--dy', String(dy));
        moved = { x: spots[index].x + dx / 20, y: spots[index].y + dy / 20 };
        const here = { ...spots[index], ...moved };
        const other = spots.find((spot, j) => j !== index && hits(here, spot));
        const overlap = other && {
          x: Math.max(here.x, other.x),
          y: Math.max(here.y, other.y),
          w: Math.min(here.x + here.w, other.x + other.w) - Math.max(here.x, other.x),
          h: Math.min(here.y + here.h, other.y + other.h) - Math.max(here.y, other.y),
        };
        for (const each of [block, copies[index]]) {
          if (!each) continue;
          if (overlap) each.dataset.collides = '';
          else delete each.dataset.collides;
        }
        showOverlap(overlap || null);
      });
      const drop = () => {
        if (!start) return;
        start = null;
        land(index, nearest(index, moved.x, moved.y));
        if (announce) announce.textContent = describe(index);
      };
      block.addEventListener('pointerup', drop);
      block.addEventListener('pointercancel', drop);

      block.addEventListener('keydown', (event) => {
        const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (!step) return;
        event.preventDefault();
        const spot = { ...spots[index], x: spots[index].x + step[0], y: spots[index].y + step[1] };
        const open = free(index, spot);
        if (open) land(index, spot);
        if (announce) announce.textContent = open ? describe(index) : `${describe(index)}, it cannot move there`;
      });
    });
  }
