  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const AREAS = ['Viking', 'North Utsire', 'South Utsire', 'Forties', 'Cromarty', 'Forth', 'Tyne', 'Dogger', 'Fisher', 'German Bight', 'Humber', 'Thames', 'Dover', 'Wight', 'Portland', 'Plymouth', 'Biscay', 'Trafalgar', 'FitzRoy', 'Sole', 'Lundy', 'Fastnet', 'Irish Sea', 'Shannon', 'Rockall', 'Malin', 'Hebrides', 'Bailey', 'Fair Isle', 'Faeroes', 'Southeast Iceland'];

  // The forecast for each area, put together as the announcer reads it: wind, sea, weather, visibility.
  const WIND = ['Southwesterly', 'Westerly', 'Northwesterly', 'Southerly', 'Southeasterly', 'Cyclonic', 'Northerly', 'Easterly', 'Variable'];
  const FORCE = ['3 or 4', '4 or 5', '5 to 7', '6 to gale 8', '4, increasing 6 later', '7 to severe gale 9', '5 or 6, occasionally 7', '3, becoming cyclonic 5 later'];
  const SEA = ['Slight or moderate.', 'Moderate.', 'Moderate or rough.', 'Rough.', 'Rough or very rough.', 'Very rough, occasionally high.', 'Smooth or slight.'];
  const WEATHER = ['Rain, then squally showers.', 'Fair.', 'Showers.', 'Fog patches.', 'Rain later.', 'Thundery showers.', 'Drizzle, then fair.', 'Wintry showers.', 'Occasional rain.'];
  const SIGHT = ['Good.', 'Moderate or good.', 'Good, occasionally poor.', 'Poor, occasionally very poor.', 'Moderate, occasionally poor.', 'Very poor in fog.'];
  const forecast = (i: number) => {
    if (AREAS[i] === 'FitzRoy') return 'Cyclonic 6 to gale 8, occasionally severe gale 9 later. Very rough or high. Squally showers. Good, occasionally poor. Named, the forecasters like to say, after the man who started all this.';
    return `${WIND[(i * 5 + 2) % WIND.length]} ${FORCE[(i * 3 + 1) % FORCE.length]}. ${SEA[(i * 4 + 3) % SEA.length]} ${WEATHER[(i * 7 + 1) % WEATHER.length]} ${SIGHT[(i * 2 + i % 3) % SIGHT.length]}`;
  };
  const BETWEEN = ['Static, and a dance band from somewhere east of the Skaw.', 'A hiss like the tide over shingle.', 'Morse, faint and fast, then nothing.', 'Someone reading cricket scores from very far away.', 'A whistle that climbs as the needle moves.'];

  const dial = document.getElementById('rd-dial')!;
  const glass = document.getElementById('rd-glass') as unknown as SVGSVGElement;
  const fret = document.getElementById('rd-fret') as unknown as SVGSVGElement;
  const shadow = document.getElementById('rd-shadow')!;
  const knob = document.getElementById('rd-tune-knob')!;
  const areaName = document.getElementById('rd-area')!;
  const areaText = document.getElementById('rd-forecast')!;
  const freqText = document.getElementById('rd-freq')!;
  const f = (n: number) => +n.toFixed(3);

  let span = 54; // the dial's squares along its scale
  let vertical = false;
  let stations: number[] = [];
  let pos = 0;
  const kHz = (at: number) => Math.round(150 + (at / (span - 1)) * 135);

  function layout(across: number, down: number, narrow: boolean) {
    vertical = narrow;
    const wide = narrow ? across - 2 : across - 8;
    const high = narrow ? 38 : 12;
    span = narrow ? high - 4 : wide - 4;
    stations = AREAS.map((_, i) => Math.round(1 + (i * (span - 3)) / (AREAS.length - 1)));
    glass.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    dial.style.setProperty('--rd-high', String(high));

    let print = '';
    const ink = '#2a1c10';
    // The glass: a square of brass bezel, the printed scale on lit ivory.
    if (!narrow) {
      const x0 = 2;
      print += `<line x1="${x0}" y1="2.5" x2="${x0 + span}" y2="2.5" stroke="${ink}" stroke-width="0.05"/>`;
      for (let k = 0; k <= span; k++) print += `<line x1="${x0 + k}" y1="2.5" x2="${x0 + k}" y2="${k % 5 ? 2.85 : 3.1}" stroke="${ink}" stroke-width="0.05"/>`;
      for (let k = 150; k <= 285; k += 15) {
        const x = x0 + ((k - 150) / 135) * (span - 1) + 0.5;
        print += `<text x="${f(x)}" y="1.85" class="rd-num">${k}</text>`;
      }
      // Metres along the foot, as the set's printers gave both.
      [2000, 1800, 1600, 1400, 1200, 1100].forEach(m => {
        const k = 300000 / m;
        const x = x0 + ((k - 150) / 135) * (span - 1) + 0.5;
        print += `<line x1="${f(x)}" y1="9.9" x2="${f(x)}" y2="10.2" stroke="${ink}" stroke-width="0.05"/><text x="${f(x)}" y="11" class="rd-metre">${m}</text>`;
      });
      print += `<text x="1" y="1.85" class="rd-unit">kc/s</text><text x="1" y="11" class="rd-unit">m</text>`;
      print += `<line x1="${x0}" y1="9.9" x2="${x0 + span}" y2="9.9" stroke="${ink}" stroke-width="0.05"/>`;
      stations.forEach((s, i) => {
        const x = x0 + s + 0.5;
        print += `<circle cx="${x}" cy="9.45" r="0.14" fill="${AREAS[i] === 'FitzRoy' ? '#b3261e' : ink}"/>`;
        print += `<text transform="translate(${f(x + 0.2)} 9) rotate(-90)" class="rd-station" data-i="${i}">${AREAS[i]}</text>`;
      });
      print += `<text x="${x0 + span + 1}" y="6.5" class="rd-side" transform="rotate(90 ${x0 + span + 1} 6.5)">Long wave</text>`;
      print += `<g id="rd-needle"><line x1="0" y1="0.7" x2="0" y2="11.3" stroke="#b3261e" stroke-width="0.12"/><path d="M-0.3 0.4 h0.6 l-0.3 0.5 z" fill="#b3261e"/></g>`;
    } else {
      const y0 = 2;
      print += `<line x1="9" y1="${y0}" x2="9" y2="${y0 + span}" stroke="${ink}" stroke-width="0.05"/>`;
      for (let k = 0; k <= span; k++) print += `<line x1="9" y1="${y0 + k}" x2="${k % 5 ? 9.35 : 9.6}" y2="${y0 + k}" stroke="${ink}" stroke-width="0.05"/>`;
      for (let k = 150; k <= 285; k += 15) {
        const y = y0 + ((k - 150) / 135) * (span - 1) + 0.5;
        print += `<text x="10.1" y="${f(y + 0.2)}" class="rd-num" text-anchor="start">${k}</text>`;
      }
      stations.forEach((s, i) => {
        const y = y0 + s + 0.5;
        print += `<circle cx="8.5" cy="${y}" r="0.14" fill="${ink}"/><text x="8" y="${f(y + 0.2)}" class="rd-station" text-anchor="end" data-i="${i}">${AREAS[i]}</text>`;
      });
      print += `<text x="10.1" y="1.3" class="rd-unit">kc/s</text>`;
      print += `<g id="rd-needle"><line x1="0.6" y1="0" x2="${wide - 0.6}" y2="0" stroke="#b3261e" stroke-width="0.12"/></g>`;
    }
    glass.innerHTML = `<defs><radialGradient id="rd-lit" cx="0.5" cy="0.55" r="0.75"><stop offset="0" stop-color="#fff2c6"/><stop offset="0.6" stop-color="#f0d68e"/><stop offset="1" stop-color="#b98a3c"/></radialGradient></defs><rect width="${wide}" height="${high}" fill="url(#rd-lit)" class="rd-lamp"/>${print}`;

    // The fret: a sunburst of walnut over the cloth, cut as rays from the foot's middle.
    const gw = Math.max(8, narrow ? across - 2 : across - 35);
    const gh = narrow ? 10 : Math.max(10, down - 21);
    fret.setAttribute('viewBox', `0 0 ${gw} ${gh}`);
    let rays = '';
    const rayCount = 9;
    for (let k = 0; k < rayCount; k++) {
      const a = Math.PI + ((k + 0.5) / rayCount) * Math.PI;
      const tx = gw / 2 + Math.cos(a) * gw, ty = gh + Math.sin(a) * gw;
      const off = 0.45;
      rays += `<path d="M${f(gw / 2 - off)} ${gh} L${f(tx - off)} ${f(ty)} L${f(tx + off)} ${f(ty)} L${f(gw / 2 + off)} ${gh} Z"/>`;
    }
    fret.innerHTML = `<g class="rd-rays">${rays}<path d="M0 0 H${gw} V${gh} H0 Z M1 1 V${gh - 1} H${gw - 1} V1 Z" fill-rule="evenodd"/><path d="M${f(gw / 2 - 3)} ${gh} a3 3 0 0 1 6 0 Z"/></g>`;

    if (!stations.includes(pos)) pos = stations[7];
    tune(pos, false);
  }

  function tune(next: number, announce = true) {
    pos = Math.max(0, Math.min(span - 1, next));
    const needle = glass.querySelector('#rd-needle') as SVGGElement | null;
    if (needle) needle.setAttribute('transform', vertical ? `translate(0 ${2 + pos + 0.5})` : `translate(${2 + pos + 0.5} 0)`);
    const at = stations.indexOf(pos);
    let nearest = Infinity;
    stations.forEach(s => (nearest = Math.min(nearest, Math.abs(s - pos))));
    // The eye: a shadow of ninety degrees off station, closing to a hair on one.
    const angle = (8 + Math.min(1, nearest / 2) * 82) * (Math.PI / 180);
    const r = 2.25;
    shadow.setAttribute('d', `M0 0 L${f(Math.sin(-angle / 2) * r)} ${f(-Math.cos(angle / 2) * r)} A${r} ${r} 0 0 1 ${f(Math.sin(angle / 2) * r)} ${f(-Math.cos(angle / 2) * r)} Z`);
    knob.setAttribute('transform', `rotate(${pos * 17})`);
    glass.querySelectorAll('.rd-station').forEach(el => el.classList.toggle('is-on', Number(el.getAttribute('data-i')) === at));
    const k = kHz(pos);
    freqText.textContent = `${k} kc/s, ${Math.round(300000 / k)} m`;
    dial.setAttribute('aria-valuenow', String(k));
    if (at >= 0) {
      areaName.textContent = AREAS[at];
      areaText.textContent = forecast(at);
      dial.setAttribute('aria-valuetext', `${AREAS[at]}, ${k} kilocycles`);
    } else {
      const before = [...stations].reverse().findIndex(s => s < pos);
      const left = before < 0 ? -1 : stations.length - 1 - before;
      areaName.textContent = left < 0 ? 'Below Viking' : left === stations.length - 1 ? 'Past Southeast Iceland' : `Between ${AREAS[left]} and ${AREAS[left + 1]}`;
      areaText.textContent = BETWEEN[pos % BETWEEN.length];
      dial.setAttribute('aria-valuetext', `${k} kilocycles, between stations`);
    }
    if (!announce) return;
  }

  dial.addEventListener('keydown', event => {
    const step: Record<string, () => number> = {
      ArrowRight: () => pos + 1, ArrowUp: () => pos + 1, ArrowLeft: () => pos - 1, ArrowDown: () => pos - 1,
      PageUp: () => stations.find(s => s > pos) ?? pos, PageDown: () => [...stations].reverse().find(s => s < pos) ?? pos,
      Home: () => 0, End: () => span - 1,
    };
    if (vertical) { step.ArrowDown = () => pos + 1; step.ArrowUp = () => pos - 1; }
    const move = step[event.key];
    if (!move) return;
    event.preventDefault();
    tune(move());
  });

  // Dragging: the needle follows the pointer square by square.
  const fromPointer = (event: PointerEvent) => {
    const box = glass.getBoundingClientRect();
    const vb = glass.viewBox.baseVal;
    return vertical ? Math.floor(((event.clientY - box.top) / box.height) * vb.height) - 2 : Math.floor(((event.clientX - box.left) / box.width) * vb.width) - 2;
  };
  let dragging = false;
  dial.addEventListener('pointerdown', event => { dragging = true; dial.setPointerCapture(event.pointerId); dial.focus({ preventScroll: true }); tune(fromPointer(event)); });
  dial.addEventListener('pointermove', event => { if (dragging) tune(fromPointer(event)); });
  dial.addEventListener('pointerup', () => { dragging = false; });
  dial.addEventListener('pointercancel', () => { dragging = false; });

  onSquares(({ across, down, narrow }) => layout(across, down, narrow));

  // The valves warm up: the dial lamp and the eye come up together, once.
  if (!reducedMotion()) document.documentElement.classList.add('rd-warming');
