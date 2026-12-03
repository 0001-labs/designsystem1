  import { onSquares } from '../../../lib/aligned-study';

  type Node = { id: string; name: string; short?: string; note?: string; colour?: string; loan?: boolean };
  const SOURCES: Node[] = [
    { id: 'sleep', name: 'Sleep', note: '7 h 20 min, one dream about a lift', colour: '#5d6f8c' },
    { id: 'coffee', name: 'Coffee, two cups', short: 'Coffee', colour: '#7b5b47' },
    { id: 'porridge', name: 'Porridge with pear', short: 'Porridge', colour: '#b09f74' },
    { id: 'loan', name: 'Third coffee, on loan', short: 'Loan', colour: '#7b5b47', loan: true },
    { id: 'lunch', name: 'Dal and rice', short: 'Lunch', colour: '#83935a' },
    { id: 'walk', name: 'Walk home by the canal', short: 'Walk', colour: '#5d8a84' },
    { id: 'cat', name: 'The cat', short: 'Cat', colour: '#a17a6c' },
  ];
  const TIMES: Node[] = [
    { id: 'morning', name: 'Morning' },
    { id: 'afternoon', name: 'Afternoon' },
    { id: 'evening', name: 'Evening' },
  ];
  const TASKS: Node[] = [
    { id: 'standup', name: 'Standup', short: 'Standup' },
    { id: 'memo', name: 'The quarterly memo', short: 'Memo', note: 'three pages, one chart' },
    { id: 'review', name: 'Reviewing a pull request', short: 'Review' },
    { id: 'meetings', name: 'Meetings that could have been emails', short: 'Meetings' },
    { id: 'slump', name: 'The three o’clock slump', short: 'Slump' },
    { id: 'mum', name: 'Answering Mum', short: 'Mum' },
    { id: 'cook', name: 'Cooking more dal', short: 'Cooking' },
    { id: 'story', name: 'Bedtime story, twice', short: 'Story' },
    { id: 'scroll', name: 'Scrolling in bed', short: 'Scrolling' },
  ];
  // [from, to, spoons]
  const FLOWS: [string, string, number][] = [
    ['sleep', 'morning', 5], ['sleep', 'afternoon', 2], ['sleep', 'evening', 1],
    ['coffee', 'morning', 2], ['coffee', 'afternoon', 1],
    ['porridge', 'morning', 1], ['porridge', 'afternoon', 1],
    ['loan', 'afternoon', 1],
    ['lunch', 'afternoon', 3],
    ['walk', 'evening', 2],
    ['cat', 'evening', 1],
    ['morning', 'standup', 1], ['morning', 'memo', 5], ['morning', 'review', 2],
    ['afternoon', 'review', 1], ['afternoon', 'meetings', 4], ['afternoon', 'slump', 2], ['afternoon', 'mum', 1],
    ['evening', 'cook', 2], ['evening', 'story', 1], ['evening', 'scroll', 1],
  ];

  const total = (id: string, side: 0 | 1) => FLOWS.filter(f => f[side] === id).reduce((n, f) => n + f[2], 0);
  const value = (id: string) => Math.max(total(id, 0), total(id, 1));

  const stage = document.getElementById('sk')!;
  const chart = document.getElementById('chart') as unknown as SVGSVGElement;
  const NS = 'http://www.w3.org/2000/svg';

  function draw(width: number, narrow: boolean) {
    const head = 2;
    const tall = TASKS.reduce((n, t) => n + value(t.id), 0) + TASKS.length - 1;
    const height = head + tall;
    // Where the three columns of bars stand, and the room for labels either side.
    const left = narrow ? 0 : 10;
    const right = narrow ? 0 : 14;
    const xs = [left, Math.round((left + width - right - 1) / 2), width - right - 1];
    chart.setAttribute('viewBox', `0 0 ${width} ${height}`);
    stage.style.setProperty('--chart-w', String(width));
    stage.style.setProperty('--chart-h', String(height));
    // Stand the chart in the middle of the window's height, never above the fourth row.
    const down = Number(getComputedStyle(document.documentElement).getPropertyValue('--down')) || 40;
    stage.style.setProperty('--chart-row', String(Math.max(4, Math.floor((down - height) / 2))));

    // Stack each column: sources and tasks one square apart, the three times spread to the same height.
    const place = new Map<string, { x: number; y: number; h: number; out: number; in: number }>();
    const stack = (nodes: Node[], x: number, gap: number, top: number) => {
      let y = top;
      nodes.forEach(n => { const h = value(n.id); place.set(n.id, { x, y, h, out: y, in: y }); y += h + gap; });
    };
    const sourceTall = SOURCES.reduce((n, s) => n + value(s.id), 0) + SOURCES.length - 1;
    stack(SOURCES, xs[0], 1, head + Math.floor((tall - sourceTall) / 2));
    stack(TIMES, xs[1], (tall - 20) / (TIMES.length - 1), head);
    stack(TASKS, xs[2], 1, head);

    let defs = `<defs><pattern id="sk-hatch" width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="0.5" height="0.5" fill="#efe9e3"/><rect width="0.22" height="0.5" fill="#7b5b47"/></pattern></defs>`;
    let bands = '';
    let bars = '';
    let words = '';
    const colourOf = (id: string) => SOURCES.find(s => s.id === id)?.colour;

    for (const [from, to, n] of FLOWS) {
      const a = place.get(from)!;
      const b = place.get(to)!;
      const x1 = a.x + 1;
      const x2 = b.x;
      const y1 = a.out;
      const y2 = b.in;
      a.out += n;
      b.in += n;
      const mid = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${mid} ${y1} ${mid} ${y2} ${x2} ${y2} L ${x2} ${y2 + n} C ${mid} ${y2 + n} ${mid} ${y1 + n} ${x1} ${y1 + n} Z`;
      const loan = from === 'loan';
      const fill = loan ? 'url(#sk-hatch)' : colourOf(from) ?? 'var(--sk-flow)';
      bands += `<path class="sk-band${loan ? ' is-loan' : ''}" data-from="${from}" data-to="${to}" d="${d}" fill="${fill}"><title>${n} spoon${n > 1 ? 's' : ''}</title></path>`;
    }

    const label = (node: Node, side: 'left' | 'right' | 'mid') => {
      const p = place.get(node.id)!;
      const name = narrow ? node.short ?? node.name : node.name;
      const v = value(node.id);
      const cy = p.y + p.h / 2;
      const fill = node.loan ? 'url(#sk-hatch)' : node.colour ?? 'var(--sk-ink)';
      bars += `<g class="sk-node" data-node="${node.id}" tabindex="0" role="button" aria-label="${node.name}, ${v} spoon${v > 1 ? 's' : ''}">`;
      bars += `<rect x="${p.x}" y="${p.y}" width="1" height="${p.h}" fill="${fill}"${node.loan ? ' class="is-loan"' : ''} />`;
      if (side === 'mid') {
        bars += `<text class="sk-time" transform="translate(${p.x + 0.5} ${cy}) rotate(-90)">${name}</text>`;
      } else {
        const tx = narrow ? (side === 'left' ? p.x + 1.3 : p.x - 0.3) : (side === 'left' ? p.x - 0.5 : p.x + 1.5);
        const anchor = (side === 'left') !== narrow ? 'end' : 'start';
        const noted = node.note && !narrow && p.h >= 3;
        const ty = noted ? cy - 0.5 : cy;
        bars += `<text class="sk-label${narrow ? ' is-over' : ''}" x="${tx}" y="${ty}" text-anchor="${anchor}"><tspan class="sk-name">${name}</tspan><tspan class="sk-v" dx="0.4">${v}</tspan></text>`;
        if (noted) bars += `<text class="sk-note" x="${tx}" y="${ty + 1}" text-anchor="${anchor}">${node.note}</text>`;
      }
      bars += '</g>';
    };
    SOURCES.forEach(n => label(n, 'left'));
    TIMES.forEach(n => label(n, 'mid'));
    TASKS.forEach(n => label(n, 'right'));

    // Column heads on the first row: what the spoons came from, when, and what they went on.
    const heads = narrow ? ['In', 'When', 'Out'] : ['Came from', 'When', 'Went on'];
    const hx = narrow ? [0, xs[1] + 0.5, width] : [xs[0] + 1, xs[1] + 0.5, xs[2]];
    const ha = ['start', 'middle', 'end'];
    if (!narrow) { ha[0] = 'end'; ha[2] = 'start'; }
    heads.forEach((h, i) => { words += `<text class="sk-colhead" x="${hx[i]}" y="0.75" text-anchor="${ha[i]}">${h}</text>`; });

    chart.innerHTML = defs + `<g class="sk-bands">${bands}</g>` + bars + words;
    bind();
  }

  function bind() {
    const nodes = chart.querySelectorAll<SVGGElement>('.sk-node');
    const bands = chart.querySelectorAll<SVGPathElement>('.sk-band');
    const light = (id: string | null) => {
      chart.classList.toggle('is-tracing', !!id);
      if (!id) { bands.forEach(b => b.classList.remove('is-on')); nodes.forEach(n => n.classList.remove('is-on')); return; }
      // Follow the spoons both ways: a source to its times and on to their tasks, a task back to its sources.
      const on = new Set<string>([id]);
      const lit = new Set<SVGPathElement>();
      const walk = (key: 'from' | 'to', next: 'to' | 'from', start: string, depth: number) => {
        bands.forEach(b => { if (b.dataset[key] === start) { lit.add(b); on.add(b.dataset[next]!); if (depth) walk(key, next, b.dataset[next]!, depth - 1); } });
      };
      const time = TIMES.some(t => t.id === id);
      walk('from', 'to', id, time ? 0 : 1);
      walk('to', 'from', id, time ? 0 : 1);
      bands.forEach(b => b.classList.toggle('is-on', lit.has(b)));
      nodes.forEach(n => n.classList.toggle('is-on', on.has(n.dataset.node!)));
    };
    nodes.forEach(n => {
      n.addEventListener('pointerenter', () => light(n.dataset.node!));
      n.addEventListener('pointerleave', () => light(null));
      n.addEventListener('focus', () => light(n.dataset.node!));
      n.addEventListener('blur', () => light(null));
    });
  }

  onSquares(({ across, narrow }) => {
    // Wide: words on the left, the chart from column 21. Narrower: the chart takes the width under the heading.
    const roomy = !narrow && across >= 60;
    stage.toggleAttribute('data-roomy', roomy);
    const from = roomy ? 21 : 3;
    stage.style.setProperty('--chart-from', String(from));
    draw(narrow ? across - 2 : across - 1 - from - 1, narrow);
  });
