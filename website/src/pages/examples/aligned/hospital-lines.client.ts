  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  type Point = [number, number];
  const svg = document.getElementById('lines') as unknown as SVGSVGElement;
  const group = document.getElementById('paths') as unknown as SVGGElement;
  const fleck = document.getElementById('fleck') as unknown as SVGRectElement;
  const floor = document.getElementById('floor') as HTMLElement;
  const here = document.getElementById('here') as HTMLElement;
  const wait = document.getElementById('wait') as HTMLElement;
  const doors = [...document.querySelectorAll<HTMLElement>('.hl-door')];
  const stage = document.getElementById('hl') as HTMLElement;
  let drawn = false;

  function rounded(points: Point[], radius: number) {
    let d = `M ${points[0][0]} ${points[0][1]}`;
    let length = 0;
    for (let index = 1; index < points.length; index++) {
      const [x0, y0] = points[index - 1];
      const [x1, y1] = points[index];
      const next = points[index + 1];
      const span = Math.abs(x1 - x0) + Math.abs(y1 - y0);
      length += span;
      if (!next) { d += ` L ${x1} ${y1}`; break; }
      const after = Math.abs(next[0] - x1) + Math.abs(next[1] - y1);
      const r = Math.min(radius, span / 2, after / 2);
      const ix = Math.sign(x1 - x0), iy = Math.sign(y1 - y0);
      const ox = Math.sign(next[0] - x1), oy = Math.sign(next[1] - y1);
      const sweep = ix * oy - iy * ox > 0 ? 1 : 0;
      d += ` L ${x1 - ix * r} ${y1 - iy * r} A ${r} ${r} 0 0 ${sweep} ${x1 + ox * r} ${y1 + oy * r}`;
      length -= r * (2 - Math.PI / 2);
    }
    return { d, length };
  }

  const place = (element: HTMLElement, column: number, columns: number, row: number, rows: number) => {
    element.style.gridColumn = `${column} / span ${columns}`;
    element.style.gridRow = `${row} / span ${rows}`;
  };

  onSquares(({ across, down, narrow }) => {
    const routes: Point[][] = [];
    let high = down;
    if (!narrow) {
      const directory = across >= 70 ? 20 : across >= 56 ? 16 : Math.max(12, Math.floor(across * 0.28));
      stage.style.setProperty('--hl-dir', String(directory));
      const start = directory + 4;
      const wide = Math.floor((across - 1 - start) / 6);
      const top = down - 13;
      place(here, 2, 9, top - 1, 9);
      const room = top - 2 - 19;
      wait.hidden = room < 6;
      if (!wait.hidden) place(wait, 4, 15, 19 + Math.floor((room - 6) / 2), 6);
      doors.forEach((door, index) => {
        if (index < 6) place(door, start + index * wide, wide - 1, 2, 7);
        else { door.style.gridColumn = '-12 / -2'; door.style.gridRow = '-6 / span 4'; }
      });
      for (let index = 0; index < 7; index++) {
        const y = top + index + 0.5;
        const x = start - 1 + index * wide + Math.floor((wide - 1) / 2) + 0.5;
        if (index === 6) { routes.push([[6, y], [across, y]]); continue; }
        if (index !== 2) { routes.push([[6, y], [x, y], [x, 9]]); continue; }
        const left = x - (wide - 2), right = x + (wide - 2);
        const route: Point[] = [[6, y]];
        let row = y, side = right;
        while (row - 2 > 12) {
          route.push([side, row], [side, row - 2]);
          row -= 2;
          side = side === right ? left : right;
        }
        route.push([x, row], [x, 9]);
        routes.push(route);
      }
    } else {
      high = 10 + 7 * 8;
      wait.hidden = true;
      place(here, 1, 7, 1, 7);
      doors.forEach((door, index) => place(door, 9, 6, 9 + index * 8, 6));
      for (let index = 0; index < 7; index++) {
        const x = 6 - index + 0.5;
        const y = 9 + index * 8 + 0.5;
        routes.push([[x, 4], [x, y], [8, y]]);
      }
    }

    floor.style.setProperty('--hl-rows', String(high));
    svg.setAttribute('viewBox', `0 0 ${across} ${high}`);
    fleck.setAttribute('width', String(across));
    fleck.setAttribute('height', String(high));

    const animate = !drawn && !reducedMotion();
    group.innerHTML = routes.map((route, index) => {
      const door = doors[index];
      const ward = door.dataset.ward!;
      const name = door.querySelector('h2')!.textContent!;
      const { d, length } = rounded(route, index === 2 && !narrow ? 1 : 2);
      const words = Array.from({ length: Math.ceil(length / (name.length * 0.32 + 2.4)) + 1 }, () => name).join('   ');
      const delay = index * 0.12;
      return `<g class="hl-line" data-ward="${ward}" style="--c:${door.style.getPropertyValue('--c')};--k:${door.style.getPropertyValue('--k')};--delay:${delay}s;--run:${index === 2 ? 2.8 : 1.3}s">
        <path id="hl-route-${ward}" d="${d}" />
        <text dy="0.18"><textPath href="#hl-route-${ward}" startOffset="${narrow ? 4.5 : 5.2}">${words}</textPath></text>
      </g>`;
    }).join('');
    group.querySelectorAll<SVGPathElement>('path').forEach(path => path.style.setProperty('--len', String(path.getTotalLength())));
    stage.toggleAttribute('data-drawing', animate);
    drawn = true;
  });

  const show = (ward: string | null) => ward ? stage.setAttribute('data-show', ward) : stage.removeAttribute('data-show');
  document.querySelectorAll<HTMLButtonElement>('.hl-directory button').forEach(button => {
    const ward = button.dataset.ward!;
    button.addEventListener('pointerenter', () => show(ward));
    button.addEventListener('pointerleave', () => show(null));
    button.addEventListener('focus', () => show(ward));
    button.addEventListener('blur', () => show(null));
    button.addEventListener('click', () => show(stage.getAttribute('data-show') === ward ? null : ward));
  });
