  import { onSquares } from '../../../lib/aligned-study';

  interface Level { key: string; word: string; name: string; colour: string; ink: string; prefix: string; note: string }
  const LEVELS: Level[] = [
    { key: '4', word: 'four', name: 'Tangerine', colour: '#f2851f', ink: '#fff', prefix: '4', note: 'Roof. Open to the weather, and to the gulls. Ramp down at the far end.' },
    { key: '3', word: 'three', name: 'Lime', colour: '#7fbf3a', ink: '#14240a', prefix: '3', note: 'Season tickets on the left-hand row. Charging bays 312 to 316.' },
    { key: '2', word: 'two', name: 'Sky', colour: '#279ad6', ink: '#fff', prefix: '2', note: 'Second pay machine by the stairs. Bridge to the station on this level.' },
    { key: '1', word: 'one', name: 'Cherry', colour: '#e1344f', ink: '#fff', prefix: '1', note: 'Parent and child bays beside the lifts. Wider bays, slower lane.' },
    { key: 'G', word: 'G', name: 'Lemon', colour: '#f1cc16', ink: '#2a2300', prefix: 'G', note: 'Ground. Way out to Ferry Street, toilets and the cash machine.' },
    { key: '-1', word: 'minus one', name: 'Plum', colour: '#8c4ea6', ink: '#fff', prefix: 'B', note: 'Below the river. Bicycles and motorcycles at the back wall.' },
  ];

  // Five by seven blocks for each glyph; each block is a whole number of squares.
  const GLYPHS: Record<string, string[]> = {
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
    '-': ['000', '000', '000', '111', '000', '000', '000'],
  };

  const spoken = (level: Level) => (level.key === 'G' ? 'Ground level' : 'Level ' + level.word);
  const park = document.getElementById('park')!;
  const scene = document.getElementById('park-scene') as unknown as SVGSVGElement;
  const buttons = document.getElementById('park-buttons')!;
  const here = document.getElementById('park-here')!;
  const note = document.getElementById('park-note')!;
  let current = LEVELS[1];
  let squares = { across: 72, down: 45, narrow: false };

  for (const level of LEVELS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'park-button';
    button.textContent = level.key === '-1' ? '−1' : level.key;
    button.style.setProperty('--level', level.colour);
    button.setAttribute('aria-label', spoken(level) + ', ' + level.name);
    button.addEventListener('click', () => { current = level; draw(); });
    buttons.append(button);
  }

  const glyphWidth = (text: string) => [...text].reduce((sum, ch, i) => sum + GLYPHS[ch][0].length + (i ? 1 : 0), 0);

  function draw() {
    const { across: A, down: D, narrow } = squares;
    const level = current;
    park.style.setProperty('--level', level.colour);
    park.style.setProperty('--level-ink', level.ink);
    here.textContent = `Level ${level.key === '-1' ? '−1' : level.key}, ${level.name}`;
    note.textContent = level.note;
    buttons.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(LEVELS[i] === level)));

    const text = level.key;
    const blocks = glyphWidth(text);
    // The wall between the beam and the floor; the numeral fills it, less a square above and the skirting.
    const beam = 2;
    const floor = narrow ? 5 : 6;
    let block: number;
    let wall: number;
    if (narrow) {
      block = Math.max(1, Math.min(3, Math.floor((A - 2) / blocks)));
      wall = 7 * block + 8;
    } else {
      wall = D - beam - floor;
      const panelLeft = A - 14;
      block = Math.max(1, Math.min(Math.floor((wall - 4) / 7), Math.floor((panelLeft - 4) / blocks)));
    }
    const H = beam + wall + floor;
    park.style.setProperty('--scene-rows', String(H));
    scene.setAttribute('viewBox', `0 0 ${A} ${H}`);
    const wallTop = beam;
    const wallBottom = beam + wall;
    const skirt = wallBottom - 2;
    const numTop = narrow ? wallTop + 4 : wallTop + Math.max(1, Math.floor((wall - 2 - 7 * block) / 2));
    const numLeft = narrow ? Math.floor((A - blocks * block) / 2) : 3;

    const out: string[] = [];
    // Hazard stripes along the beam, one square wide.
    out.push(`<defs>
      <pattern id="park-hazard" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="2" fill="#f6c51b"/><rect width="1" height="2" fill="#1c1c1a"/></pattern>
      <filter id="park-wear" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="3.2" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 4.3"/><feComposite in="SourceGraphic" operator="in"/></filter>
    </defs>`);
    out.push(`<rect x="0" y="0" width="${A}" height="${beam}" fill="url(#park-hazard)"/>`);
    // Pillars: three squares wide, every fourteen, stopping short of the lift panel.
    const pillarStop = narrow ? A : A - 15;
    const pillars: number[] = [];
    for (let x = narrow ? 1 : 9; x + 3 <= pillarStop; x += narrow ? 9 : 14) pillars.push(x);
    pillars.forEach((x, i) => {
      out.push(`<rect class="pillar" x="${x}" y="${wallTop}" width="3" height="${wall}"/>`);
      out.push(`<rect class="pillar-edge" x="${x + 2.6}" y="${wallTop}" width="0.4" height="${wall}"/>`);
      out.push(`<rect class="pillar-shadow" x="${x + 3}" y="${wallTop}" width="1" height="${wall}"/>`);
    });
    // The paint: the numeral in blocks, the skirting band and its words, worn a little.
    const paint: string[] = [];
    let x = numLeft;
    [...text].forEach((ch, i) => {
      if (i) x += block;
      const rows = GLYPHS[ch];
      rows.forEach((row, ry) => [...row].forEach((bit, rx) => {
        if (bit === '1') paint.push(`<rect x="${x + rx * block}" y="${numTop + ry * block}" width="${block}" height="${block}"/>`);
      }));
      x += rows[0].length * block;
    });
    // The level's name painted beside the numeral, standing on the same line, as large as the wall allows.
    let word = '';
    if (!narrow) {
      const from = x + 2 * block;
      const room = A - 17 - from;
      if (room >= 8) word = `<text class="paint-word" x="${from}" y="${numTop + 7 * block}" data-tall="${(7 * block) / 0.72}" data-room="${room}">${level.name}</text>`;
    }
    paint.push(`<rect x="0" y="${skirt}" width="${A}" height="2"/>`);
    out.push(`<g class="paint" filter="url(#park-wear)">${paint.join('')}${word}</g>`);
    // Over the paint: the hazard socks and the pillar codes, stencilled after.
    pillars.forEach((px, i) => {
      out.push(`<rect x="${px}" y="${skirt - 2}" width="3" height="2" fill="url(#park-hazard)"/>`);
      out.push(`<rect class="pillar-plate" x="${px}" y="${wallTop + 1}" width="3" height="2"/>`);
      out.push(`<text class="pillar-code" x="${px + 1.5}" y="${wallTop + 2.48}">${level.prefix}${String.fromCharCode(65 + i)}</text>`);
    });
    const say = narrow ? `Level ${level.key === '-1' ? '−1' : level.key}, ${level.name}` : spoken(level) + ', ' + level.name + '. Say it out loud: you will forget otherwise.';
    out.push(`<text class="skirt-words" x="1" y="${skirt + 1.36}">${say}</text>`);

    // The floor: bays three squares wide with their numbers, then the lane and its arrows.
    out.push(`<rect class="asphalt" x="0" y="${wallBottom}" width="${A}" height="${floor}"/>`);
    const bayRows = narrow ? 3 : 3;
    const lane = wallBottom + bayRows;
    out.push(`<rect class="kerb" x="0" y="${wallBottom}" width="${A}" height="0.25"/>`);
    let bay = 1;
    for (let bx = 0; bx + 3 <= A; bx += 3) {
      out.push(`<rect class="line" x="${bx}" y="${wallBottom}" width="0.15" height="${bayRows}"/>`);
      const n = `${level.prefix}${String(bay).padStart(2, '0')}`;
      out.push(`<text class="bay" x="${bx + 1.57}" y="${wallBottom + 2.4}">${n}</text>`);
      bay++;
    }
    out.push(`<rect class="line" x="0" y="${lane - 0.15}" width="${A}" height="0.15"/>`);
    // Chevrons along the lane, toward the way out; none under the study chip's corner.
    const arrowStop = narrow ? A : A - 12;
    const laneMid = lane + (floor - bayRows) / 2;
    for (let ax = narrow ? 2 : 9; ax + 3 <= arrowStop; ax += 6) {
      out.push(`<path class="arrow" d="M ${ax} ${laneMid - 0.9} L ${ax + 1} ${laneMid - 0.9} L ${ax + 2} ${laneMid} L ${ax + 1} ${laneMid + 0.9} L ${ax} ${laneMid + 0.9} L ${ax + 1} ${laneMid} Z"/>`);
    }
    if (!narrow) out.push(`<text class="way-out" x="2" y="${laneMid + 0.42}">Way out</text>`);
    scene.innerHTML = out.join('');
    fitWord();
  }

  // A long name is set smaller to fit its room, never larger than the numeral, never squeezed.
  function fitWord() {
    const word = scene.querySelector<SVGTextElement>('.paint-word');
    if (!word) return;
    const tall = Number(word.dataset.tall);
    word.setAttribute('font-size', String(tall));
    const room = Number(word.dataset.room);
    const width = word.getComputedTextLength();
    if (width > room) word.setAttribute('font-size', String(Math.floor((tall * room) / width * 4) / 4));
  }
  document.fonts?.load('500 10px "GT-America-Compressed-Regular"').then(fitWord, () => {});
  document.fonts?.ready.then(fitWord);

  onSquares(({ across, down, narrow }) => { squares = { across, down, narrow }; draw(); });
