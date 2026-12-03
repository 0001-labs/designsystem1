  import { onSquares } from '../../../lib/aligned-study';

  const $ = (id: string) => document.getElementById(id)!;
  const stage = $('sci'), colA = $('col-a'), colB = $('col-b'), bText = $('col-b-text'), abstract = $('abstract'), graphical = $('graphical'), figure = $('figure');
  const template = $('body') as HTMLTemplateElement;
  const chart = $('chart') as unknown as SVGSVGElement;
  const graphicalSvg = $('graphical-svg') as unknown as SVGSVGElement;
  const place = (el: HTMLElement, column: string, row: string) => { el.style.gridColumn = column; el.style.gridRow = row; };

  const BEFORE = [0, 1, 2, 4, 7, 11, 19, 46, 58, 37, 21, 13, 8, 5, 3, 2, 1, 0];
  const AFTER = [0, 1, 3, 6, 15, 38, 49, 27, 14, 9, 5, 3, 2, 1, 1, 0, 0, 0];

  function drawChart(width: number, height: number) {
    chart.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const left = 2, base = height - 2, scale = (base - 1.6) / 60;
    const bins = BEFORE.length;
    const room = (width - left - 0.5) / bins;
    const bin = room >= 1 ? Math.floor(room) : room;
    let out = '';
    for (let y = 0; y <= 6; y++) {
      const at = base - y * 10 * scale;
      out += `<path d="M ${left} ${at} H ${left + bins * bin}" class="grid"/>`;
      if (y % 2 === 0) out += `<text x="${left - 0.3}" y="${at + 0.2}" text-anchor="end">${y * 10}</text>`;
    }
    BEFORE.forEach((value, index) => {
      const x = left + index * bin;
      out += `<rect x="${x + 0.1 * bin}" y="${base - value * scale}" width="${0.4 * bin}" height="${value * scale}" class="before"/>`;
      out += `<rect x="${x + 0.5 * bin}" y="${base - AFTER[index] * scale}" width="${0.4 * bin}" height="${AFTER[index] * scale}" class="after"/>`;
      if (index % (bin < 1 ? 6 : 3) === 0) {
        const minutes = 6 * 60 + 30 + index * 10;
        out += `<text x="${x}" y="${base + 1.1}" text-anchor="middle">${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}</text>`;
      }
    });
    const at = (minutes: number) => left + ((minutes - 390) / 10) * bin;
    out += `<path d="M ${at(462)} ${base} V 0.6" class="mark before-mark"/><path d="M ${at(447)} ${base} V 0.6" class="mark after-mark"/>`;
    out += `<path d="M ${left} ${base} H ${left + bins * bin}" class="axis"/>`;
    out += `<text x="${left}" y="0.7" class="unit">Arrivals</text>`;
    chart.innerHTML = out;
  }

  function drawGraphical(width: number, height: number) {
    graphicalSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const y = Math.round(height / 2) + 1;
    const all = [
      { x: 2, name: 'Loft', time: '07:31' },
      { x: Math.round(width * 0.42), name: 'Tram stop', time: '07:37' },
      { x: Math.round(width * 0.68), name: 'Bakery bins', time: '07:42' },
      { x: width - 2, name: 'Fountain', time: '07:44' },
    ];
    const stops = width < 18 ? [all[0], { ...all[2], x: Math.round(width / 2) }, all[3]] : all;
    let out = `<path d="M ${stops[0].x} ${y} H ${stops[stops.length - 1].x}" class="line"/>`;
    const end = stops[stops.length - 1].x, lift = Math.max(3, height / 2 - 1);
    out += `<path d="M ${stops[0].x} ${y} Q ${(stops[0].x + end) / 2} ${y - lift} ${end} ${y}" class="rain"/>`;
    out += `<text x="${(stops[0].x + end) / 2}" y="${y - lift / 2 - 0.6}" text-anchor="middle" class="rain-label">rain: straight, −380 m</text>`;
    stops.forEach((stop, index) => {
      const bread = stop.name === 'Bakery bins';
      out += `<circle cx="${stop.x}" cy="${y}" r="${bread ? 0.55 : 0.4}" class="${bread ? 'bread' : 'stop'}"/>`;
      const anchor = index === 0 ? 'start' : index === stops.length - 1 ? 'end' : 'middle';
      const x = index === 0 ? stop.x - 0.4 : index === stops.length - 1 ? stop.x + 0.4 : stop.x;
      out += `<text x="${x}" y="${y + 1.75}" text-anchor="${anchor}" class="name">${stop.name}</text><text x="${x}" y="${y + 2.75}" text-anchor="${anchor}" class="time">${stop.time}</text>`;
    });
    graphicalSvg.innerHTML = out;
  }

  function flow() {
    colA.replaceChildren(template.content.cloneNode(true));
    bText.replaceChildren();
    const overflows = (box: HTMLElement) => box.scrollHeight > box.clientHeight + 1;
    const line = parseFloat(getComputedStyle(colA).lineHeight);
    let floated: HTMLElement | null = null;
    const firstOut = () => {
      const limit = colA.getBoundingClientRect().bottom;
      return ([...colA.children] as HTMLElement[]).findIndex(child => child.getBoundingClientRect().bottom > limit + 1);
    };
    let first = firstOut();
    if (first >= 0 && colA.children[first].classList.contains('sci-table')) {
      floated = colA.children[first] as HTMLElement;
      floated.remove();
      first = firstOut();
    }
    if (first >= 0) {
      const children = [...colA.children] as HTMLElement[];
      const limit = colA.getBoundingClientRect().bottom;
      const roomy = children[first].getBoundingClientRect().top < limit - 3 * line + 1;
      if (!(children[first].tagName === 'P' && roomy)) while (first > 0 && /^H[23]$/.test(children[first - 1].tagName)) first--;
      const moving = children.slice(first);
      const split = moving[0];
      let done = false;
      if (split.tagName === 'P' && !split.classList.contains('sci-equation')) {
        const html = split.innerHTML;
        const words = html.split(/(?<=\s)(?![^<]*>)/);
        let low = 0, high = words.length;
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          split.innerHTML = words.slice(0, mid).join('');
          if (overflows(colA)) high = mid - 1; else low = mid;
        }
        if (low > 0) {
          split.innerHTML = words.slice(0, low).join('');
          const rest = split.cloneNode() as HTMLElement;
          rest.innerHTML = words.slice(low).join('');
          rest.classList.add('sci-cont');
          bText.append(rest, ...moving.slice(1));
          done = true;
        } else split.innerHTML = html;
      }
      if (!done) bText.append(...moving);
    }
    if (floated) bText.prepend(floated);
    const bottom = bText.getBoundingClientRect().bottom;
    for (const child of [...bText.children] as HTMLElement[]) {
      if (/^H[23]$/.test(child.tagName) && child.getBoundingClientRect().bottom > bottom - 2 * line) child.style.visibility = 'hidden';
    }
  }

  onSquares(({ across, down, narrow }) => {
    if (narrow) {
      for (const el of [abstract, graphical, colA, colB]) el.removeAttribute('style');
      colA.replaceChildren(template.content.cloneNode(true));
      bText.replaceChildren();
      figure.style.setProperty('--chart', '9');
      drawGraphical(12, 7);
      drawChart(12, 9);
      return;
    }
    const col = Math.floor((across - 18 - 2) / 2);
    const a = `17 / span ${col}`, b = `${17 + col + 2} / span ${col}`;
    place(abstract, a, '11 / span 1');
    abstract.style.height = 'auto';
    const unit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || abstract.offsetHeight;
    const rows = Math.ceil(abstract.scrollHeight / (stage.clientHeight / down) - 0.05);
    abstract.style.height = '';
    place(abstract, a, `11 / span ${rows}`);
    place(graphical, b, `11 / span ${rows}`);
    drawGraphical(col, rows - 1);
    const top = 11 + rows + 1;
    place(colA, a, `${top} / -3`);
    place(colB, b, `${top} / -3`);
    const bodyRows = down - 2 - top;
    const chartRows = Math.max(7, Math.min(10, bodyRows - 9));
    figure.style.setProperty('--chart', String(chartRows));
    drawChart(col, chartRows);
    void unit;
    flow();
  });
