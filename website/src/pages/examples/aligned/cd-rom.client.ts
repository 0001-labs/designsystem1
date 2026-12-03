  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  interface Article { title: string; kicker: string; body: string; facts: [string, string][]; know: string; also: string[] }
  const ARTICLES: Record<string, Article> = {
    cumulonimbus: {
      title: 'Cumulonimbus', kicker: 'Clouds, low to high',
      body: '<p><b>Cumulonimbus</b>, the thundercloud, is the largest and most energetic cloud in the sky. It begins as an ordinary [[cumulus|cumulus]] on a warm afternoon, but where the air is unstable it keeps rising, and a single cell can climb from a base near 1,000 metres to the top of the troposphere, 12,000 metres or more, in under an hour.</p><p>When the rising air meets the stable layer above, it can climb no further and spreads sideways into the flat, fibrous <i>anvil</i>, often carried far downwind. Inside, updrafts of 100 kilometres an hour lift raindrops above the freezing level, where they grow into [[hail|hailstones]], and the collisions of ice and soft hail separate electric charge until it discharges as [[lightning|lightning]].</p><p>A mature cell lives for about an hour. Its own downdraft, cooled by falling rain, eventually cuts off the warm air feeding it, and the storm rains itself out, leaving the anvil drifting alone.</p>',
      facts: [['Base', '500–2,000 m'], ['Top', 'up to 16,000 m'], ['Lifetime', 'about 1 hour'], ['Water', 'up to 500,000 tonnes'], ['Symbol', 'Cb']],
      also: ['cumulus|Cumulus', 'lightning|Lightning', 'hail|Hail', 'disc2|Tornadoes', 'disc2|Supercells', 'disc2|Weather radar'],
      know: 'A large thunderstorm releases as much energy in an hour as a city of a million people uses in a month.',
    },
    cumulus: {
      title: 'Cumulus', kicker: 'Clouds, low to high',
      body: '<p><b>Cumulus</b> (Latin for <i>heap</i>) is the fair-weather cloud: white, flat-based and rounded on top, like cauliflower. Each one marks a column of warm air, a thermal, rising from sun-heated ground until it cools to its dew point.</p><p>On most days cumulus stay small and drift apart by evening. Given moisture and an unstable sky they grow into towering <i>cumulus congestus</i>, and from there into [[cumulonimbus|cumulonimbus]]. Glider pilots and soaring birds use the thermals beneath them to climb.</p>',
      facts: [['Base', '600–2,000 m'], ['Depth', 'a few hundred metres'], ['Lifetime', '5–40 minutes'], ['Symbol', 'Cu']],
      also: ['cumulonimbus|Cumulonimbus', 'disc2|Thermals', 'disc2|Gliding', 'disc2|Dew point'],
      know: 'A small fair-weather cumulus weighs about as much as eighty elephants, held up by rising air.',
    },
    hail: {
      title: 'Hail', kicker: 'Precipitation',
      body: '<p><b>Hail</b> is precipitation in balls or lumps of ice, grown inside the strong updrafts of a [[cumulonimbus|cumulonimbus]]. A frozen raindrop or soft pellet is lifted again and again through water that stays liquid well below freezing, adding a layer each time.</p><p>Cut in half, a hailstone shows its rings, clear and milky by turns, like an onion. The stronger the updraft, the longer a stone stays aloft and the larger it grows. Hail that falls with [[lightning|lightning]] and heavy rain is a sign of a severe storm.</p>',
      facts: [['Size', '5 mm to 20 cm'], ['Fall speed', 'up to 160 km/h'], ['Season', 'late spring, summer'], ['Symbol', '▲']],
      also: ['cumulonimbus|Cumulonimbus', 'lightning|Lightning', 'disc2|Graupel', 'disc2|Crop insurance'],
      know: 'The largest hailstone on record, from South Dakota in 2010, measured 20 centimetres across and weighed nearly a kilogram.',
    },
    lightning: {
      title: 'Lightning', kicker: 'Electricity in the air',
      body: '<p><b>Lightning</b> is a giant spark between charged regions of a [[cumulonimbus|cumulonimbus]], or between the cloud and the ground. Collisions of ice crystals and soft [[hail|hail]] leave the top of the cloud positive and the lower part negative, until the air between can no longer hold the difference apart.</p><p>A flash heats its channel to about 30,000 °C, five times hotter than the surface of the Sun, in a few millionths of a second. The air expands so suddenly that it booms: thunder. Count the seconds between flash and thunder and divide by three for the distance in kilometres.</p>',
      facts: [['Temperature', '30,000 °C'], ['Current', '30,000 amperes'], ['Flashes', '44 every second, worldwide'], ['Length', '5–15 km']],
      also: ['cumulonimbus|Cumulonimbus', 'hail|Hail', 'disc2|Ball lightning', 'disc2|Lightning rods', 'disc2|St Elmo’s fire'],
      know: 'Lightning does strike the same place twice: a tall tower in a city may be struck dozens of times a year.',
    },
  };

  const $ = (id: string) => document.getElementById(id)!;
  const text = $('text'), title = $('title'), kicker = $('kicker'), facts = $('facts'), status = $('status'), dialog = $('dialog');
  const history: string[] = [];
  let current = 'cumulonimbus';

  function show(key: string, remember = true) {
    if (key === 'disc2') { dialog.hidden = false; ($('ok') as HTMLButtonElement).focus(); return; }
    const article = ARTICLES[key];
    if (!article) return;
    if (remember && key !== current) history.push(current);
    current = key;
    title.textContent = article.title;
    kicker.textContent = article.kicker;
    const link = (key: string, words: string) => `<a href="#${key}" data-go="${key}">${words}</a>`;
    text.innerHTML = article.body.replace(/\[\[(\w+)\|([^\]]+)\]\]/g, (_, key, words) => link(key, words))
      + `<div class="cdr-also"><h2>See also</h2><ul>${article.also.map(item => `<li>${link(...(item.split('|') as [string, string]))}</li>`).join('')}</ul></div>`
      + `<div class="cdr-know"><span class="cdr-bulb" aria-hidden="true"></span><p><b>Did you know?</b> ${article.know}</p></div>`;
    facts.innerHTML = `<h2>Fast facts</h2><dl>${article.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    status.textContent = article.title;
    document.querySelectorAll<HTMLElement>('.cdr-topic[data-go]').forEach(t => t.toggleAttribute('aria-current', t.dataset.go === key));
  }
  document.addEventListener('click', event => {
    const go = (event.target as Element).closest?.('[data-go]') as HTMLElement | null;
    if (go) { event.preventDefault(); show(go.dataset.go!); }
    if ((event.target as Element).closest?.('[data-back]') && history.length) show(history.pop()!, false);
  });
  $('ok').addEventListener('click', () => { dialog.hidden = true; });
  show('cumulonimbus', false);

  const film = $('film') as HTMLCanvasElement;
  const ctx = film.getContext('2d')!;
  const W = 80, H = 60;
  const image = ctx.createImageData(W, H);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const random = seeded(96);
  const PUFFS = Array.from({ length: 60 }, (_, i) => ({ h: i / 59, x: (random() - 0.5) * (18 - 8 * (i / 59)), r: 4.5 + random() * 4.5 }));
  const FLASHES = [[0.78, 0.788], [0.86, 0.866], [0.931, 0.936]];
  const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 2;
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;

  function frame(t: number) {
    const grow = ease(t / 0.7);
    const base = 41, top = base - 6 - 30 * grow;
    const anvil = ease((t - 0.5) / 0.4);
    const dark = Math.min(1, t * 1.2);
    const flash = FLASHES.some(([a, b]) => t >= a && t <= b);
    const boltX = 34 + Math.round(Math.sin(t * 40) * 3);
    const data = image.data;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let r: number, g: number, b: number;
        const k = y / 52;
        r = mix(mix(40, 160, k), mix(70, 120, k), dark * 0.7); g = mix(mix(95, 196, k), mix(80, 128, k), dark * 0.7); b = mix(mix(175, 232, k), mix(100, 140, k), dark * 0.7);
        if (flash) { r += 70; g += 70; b += 80; }
        if (y >= 52) {
          const strip = Math.floor((x + (y - 52) * 3) / 9) % 3;
          r = [58, 82, 96][strip]; g = [84, 98, 74][strip]; b = [34, 40, 40][strip];
          if ((x + y) % 4 === 0) { r -= 12; g -= 12; b -= 8; }
        }
        if (t > 0.62 && y > base && y < 52 && Math.abs(x - 36) < 4 + (y - base) * 0.3 && (x * 7 + y * 3 + Math.floor(t * 900)) % 5 === 0) { r = mix(r, 150, 0.7); g = mix(g, 160, 0.7); b = mix(b, 175, 0.7); }
        let shade = -1;
        for (const puff of PUFFS) {
          if (puff.h > grow) break;
          const cy = base - puff.h * (base - top) - 3, cx = 36 + puff.x * (0.7 + grow * 0.5) + puff.h * 3;
          const rr = puff.r * (0.8 + 0.4 * puff.h);
          const dx = x - cx, dy = y - cy;
          const d = dx * dx + dy * dy;
          if (d < rr * rr) shade = Math.max(shade, 0.72 + 0.28 * ((-dx - dy) / (rr * 1.5)) - (y > base - 6 ? 0.25 : 0));
        }
        if (anvil > 0) {
          const ax = 34 + anvil * 10, ay = top + 2, aw = 6 + anvil * 30, ah = 2 + anvil * 3;
          const dx = (x - ax) / aw, dy = (y - ay) / ah;
          if (dx * dx + dy * dy < 1 && y >= top - 1) shade = Math.max(shade, 0.9 - (y - top) * 0.05);
        }
        if (shade >= 0) {
          const v = Math.max(0.3, Math.min(1, shade - dark * 0.25));
          r = 255 * v; g = 252 * v; b = 245 * v;
          if (flash && y > base - 12) { r = 255; g = 255; b = 255; }
        }
        if (flash && y > base && y < 52 && Math.abs(x - (boltX + Math.round(Math.sin(y * 1.3) * 2))) < 1) { r = 255; g = 255; b = 210; }
        const threshold = BAYER[(y % 4) * 4 + (x % 4)] - 0.5;
        const i = (y * W + x) * 4;
        data[i] = Math.max(0, Math.min(5, Math.round((r / 255) * 5 + threshold))) * 51;
        data[i + 1] = Math.max(0, Math.min(5, Math.round((g / 255) * 5 + threshold))) * 51;
        data[i + 2] = Math.max(0, Math.min(5, Math.round((b / 255) * 5 + threshold))) * 51;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const LENGTH = 24000;
  const play = $('play') as HTMLButtonElement, stop = $('stop') as HTMLButtonElement, scrub = $('scrub') as HTMLInputElement, clock = $('clock');
  let position = reducedMotion() ? 0.72 * LENGTH : 0;
  let playing = !reducedMotion();
  let last = performance.now();
  const stamp = (ms: number) => `00:${String(Math.floor(ms / 1000)).padStart(2, '0')}`;
  function paint() {
    frame(position / LENGTH);
    scrub.value = String(Math.round((position / LENGTH) * 240));
    clock.textContent = `${stamp(position)} / 00:24`;
    play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    play.firstElementChild!.className = playing ? 'ico-pause' : 'ico-play';
  }
  function tick(now: number) {
    if (playing) {
      position = (position + (now - last)) % LENGTH;
      paint();
    }
    last = now;
    requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => { playing = !playing; paint(); });
  stop.addEventListener('click', () => { playing = false; position = 0; paint(); });
  scrub.addEventListener('input', () => { position = (Number(scrub.value) / 240) * LENGTH; paint(); });
  paint();
  requestAnimationFrame(tick);

  let audio: AudioContext | null = null;
  $('thunder').addEventListener('click', () => {
    audio ??= new AudioContext();
    const seconds = 3.2, rate = audio.sampleRate;
    const buffer = audio.createBuffer(1, seconds * rate, rate);
    const samples = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < samples.length; i++) {
      brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      const at = i / rate;
      const swell = at < 0.25 ? at / 0.25 : Math.exp(-(at - 0.25) * 1.3) * (1 + 0.5 * Math.sin(at * 9) * Math.exp(-at));
      samples[i] = brown * 3.5 * swell;
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;
    source.buffer = buffer;
    source.connect(filter).connect(audio.destination);
    source.start();
  });

  onSquares(({ across, narrow }) => {
    document.querySelector<HTMLElement>('.cdr')!.style.setProperty('--text-cols', String(narrow ? across - 4 : Math.min(34, across - 32)));
  });
