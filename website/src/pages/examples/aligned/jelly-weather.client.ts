  import { reducedMotion } from '../../../lib/aligned-study';

  type Sky = 'sun' | 'cloud' | 'rain' | 'snow' | 'storm' | 'fog';
  interface City { name: string; temp: number; sky: Sky; says: string; wind: string; wet: number; sunset: string; hpa: number; rain: number; umbrella: string; week: [string, Sky, number, number][] }
  const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
  const week = (skies: Sky[], highs: number[], lows: number[]) => DAYS.map((d, i) => [d, skies[i], highs[i], lows[i]] as [string, Sky, number, number]);
  const CITIES: City[] = [
    { name: 'Bergen', temp: 11, sky: 'rain', says: 'Rain, as usual.', wind: 'SW 9 m/s', wet: 91, sunset: '15.42', hpa: 994, rain: 96, umbrella: 'Take it. Take two.', week: week(['rain', 'rain', 'rain', 'cloud', 'rain', 'rain', 'sun'], [11, 10, 9, 9, 10, 8, 7], [7, 6, 6, 5, 6, 4, 2]) },
    { name: 'Reykjavík', temp: 2, sky: 'snow', says: 'Snow showers, then more snow.', wind: 'N 14 m/s', wet: 84, sunset: '16.05', hpa: 982, rain: 70, umbrella: 'The wind will take it. Wear a hood.', week: week(['snow', 'snow', 'cloud', 'snow', 'storm', 'cloud', 'snow'], [2, 1, 3, 0, 1, 2, -1], [-2, -3, -1, -4, -2, -3, -5]) },
    { name: 'Lisbon', temp: 19, sky: 'sun', says: 'Clear. Washing dries by noon.', wind: 'NW 4 m/s', wet: 58, sunset: '17.21', hpa: 1024, rain: 4, umbrella: 'Leave it on the hook.', week: week(['sun', 'sun', 'cloud', 'sun', 'sun', 'sun', 'cloud'], [19, 20, 18, 19, 21, 21, 18], [12, 13, 12, 11, 13, 14, 12]) },
    { name: 'Kyoto', temp: 14, sky: 'cloud', says: 'Overcast. The maples do not mind.', wind: 'E 2 m/s', wet: 66, sunset: '16.51', hpa: 1013, rain: 30, umbrella: 'A folding one, in the bag.', week: week(['cloud', 'cloud', 'rain', 'sun', 'sun', 'cloud', 'rain'], [14, 15, 12, 16, 17, 15, 13], [7, 8, 9, 6, 7, 8, 9]) },
    { name: 'Valparaíso', temp: 16, sky: 'fog', says: 'Fog off the bay, gone by eleven.', wind: 'SW 6 m/s', wet: 79, sunset: '20.37', hpa: 1016, rain: 12, umbrella: 'No. The fog does not fall, it waits.', week: week(['fog', 'sun', 'sun', 'fog', 'cloud', 'sun', 'sun'], [16, 19, 21, 17, 18, 20, 22], [11, 11, 12, 12, 11, 12, 13]) },
    { name: 'Darwin', temp: 33, sky: 'storm', says: 'Storm at four, on the dot.', wind: 'NW 5 m/s', wet: 74, sunset: '18.59', hpa: 1006, rain: 82, umbrella: 'Yes, and run.', week: week(['storm', 'storm', 'sun', 'storm', 'rain', 'storm', 'storm'], [33, 34, 35, 33, 31, 33, 34], [25, 26, 26, 25, 24, 25, 26]) },
  ];

  const CLOUD = 'M 9 29 a 6 6 0 0 1 1 -11.9 a 9 9 0 0 1 17 -2 a 7 7 0 0 1 4 13.9 Z';
  function glyph(sky: Sky): string {
    const cloud = (fill: string) => `<path d="${CLOUD}" fill="url(#${fill})" stroke="#7d9cc0" stroke-width="0.8"/><path d="M 12 17 a 9 6 0 0 1 16 -1 a 12 4 0 0 1 -16 1 Z" fill="url(#jw-gloss)" opacity="0.8"/>`;
    const drops = [11, 19, 27].map((x, i) => `<path d="M ${x} ${31 + (i % 2) * 2} q 2.4 3.6 0 5.6 q -2.4 -2 0 -5.6 Z" fill="url(#jw-drop)" stroke="#1767b8" stroke-width="0.5"/>`).join('');
    switch (sky) {
      case 'sun': return `<circle cx="20" cy="20" r="13" fill="url(#jw-sun)" stroke="#d26000" stroke-width="0.8"/><ellipse cx="18" cy="13" rx="8" ry="5" fill="url(#jw-gloss)"/>`;
      case 'cloud': return `<circle cx="27" cy="13" r="7" fill="url(#jw-sun)"/>${cloud('jw-cloud')}`;
      case 'rain': return `<g transform="translate(0 -4)">${cloud('jw-cloud')}</g>${drops}`;
      case 'snow': return `<g transform="translate(0 -4)">${cloud('jw-cloud')}</g>${[11, 19, 27].map((x, i) => `<circle cx="${x}" cy="${33 + (i % 2) * 2}" r="2.1" fill="#fff" stroke="#6f9fd0" stroke-width="0.7"/>`).join('')}`;
      case 'storm': return `<g transform="translate(0 -4)">${cloud('jw-dark')}</g><path d="M 21 24 L 14 33 L 19 33 L 16 40 L 26 29 L 21 29 L 24 24 Z" fill="url(#jw-bolt)" stroke="#c98200" stroke-width="0.6"/>`;
      case 'fog': return [14, 21, 28].map((y, i) => `<rect x="${6 + i * 2}" y="${y}" width="${28 - i * 4}" height="4.5" rx="2.25" fill="url(#jw-cloud)" stroke="#91a9c4" stroke-width="0.6"/>`).join('') + `<circle cx="28" cy="10" r="5" fill="url(#jw-sun)" opacity="0.7"/>`;
    }
  }
  const svg = (sky: Sky, label?: string) => `<svg viewBox="0 0 40 40" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${glyph(sky)}</svg>`;
  const SKY_WORDS: Record<Sky, string> = { sun: 'Sunny', cloud: 'Cloudy', rain: 'Rain', snow: 'Snow', storm: 'Thunderstorm', fog: 'Fog' };
  const ORB: Record<Sky, [string, string]> = { sun: ['#bfe8ff', '#3a9be8'], cloud: ['#dfeaf5', '#7e9ab8'], rain: ['#a9cdea', '#3d6f9e'], snow: ['#f1f7ff', '#9db8d6'], storm: ['#8f98a6', '#2c3542'], fog: ['#e8ecef', '#9aa7b2'] };

  const list = document.getElementById('jw-cities')!;
  const search = document.getElementById('jw-search') as HTMLInputElement;
  let current = CITIES[0];

  CITIES.forEach(city => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><span class="jw-bead">${svg(city.sky)}</span><span class="jw-name">${city.name}</span><span class="jw-deg">${city.temp}°</span></button>`;
    li.querySelector('button')!.addEventListener('click', () => { current = city; render(); });
    list.append(li);
  });
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    [...list.children].forEach((li, i) => ((li as HTMLElement).hidden = !!q && !CITIES[i].name.toLowerCase().includes(q)));
  });

  function render() {
    const c = current;
    [...list.children].forEach((li, i) => li.querySelector('button')!.setAttribute('aria-current', String(CITIES[i] === c)));
    const [light, deep] = ORB[c.sky];
    const orb = document.getElementById('jw-orb')!;
    orb.style.setProperty('--orb-light', light);
    orb.style.setProperty('--orb-deep', deep);
    orb.innerHTML = svg(c.sky, SKY_WORDS[c.sky]);
    document.getElementById('jw-temp')!.textContent = `${c.temp}°`;
    document.getElementById('jw-city')!.textContent = c.name;
    document.getElementById('jw-says')!.textContent = c.says;
    document.getElementById('jw-facts')!.innerHTML = `<div><dt>Wind</dt><dd>${c.wind}</dd></div><div><dt>Humidity</dt><dd>${c.wet} %</dd></div><div><dt>Sunset</dt><dd>${c.sunset}</dd></div><div><dt>Pressure</dt><dd>${c.hpa} hPa</dd></div>`;
    document.getElementById('jw-week')!.innerHTML = c.week.map(([d, sky, hi, lo]) => `<li><b>${d}</b>${svg(sky, SKY_WORDS[sky])}<span class="jw-hi">${hi}°</span><span class="jw-lo">${lo}°</span></li>`).join('');
    document.getElementById('jw-hours')!.innerHTML = Array.from({ length: 12 }, (_, h) => {
      const chance = Math.max(2, Math.min(100, Math.round(c.rain + Math.sin(h * 0.9 + c.temp) * 18 - (c.rain < 20 ? 0 : h * 1.5))));
      return `<li style="--chance: ${chance}%"><span class="jw-sr">${(14 + h) % 24}.00, ${chance} per cent</span><i></i><b>${(14 + h) % 24}</b></li>`;
    }).join('');
    barometer(c.hpa);
    document.getElementById('jw-meter')!.style.setProperty('--fill', `${c.rain}%`);
    document.getElementById('jw-umb')!.textContent = c.umbrella;
  }

  const baro = document.getElementById('jw-baro') as unknown as SVGSVGElement;
  const angle = (hpa: number) => -135 + ((hpa - 960) / 100) * 270;
  function barometer(hpa: number) {
    const words: [number, string][] = [[968, 'Stormy'], [987, 'Rain'], [1006, 'Change'], [1025, 'Fair'], [1044, 'Very dry']];
    const ticks = Array.from({ length: 51 }, (_, i) => { const a = (angle(960 + i * 2) - 90) * Math.PI / 180; const r1 = i % 5 ? 6.5 : 6.1; return `<line x1="${9 + r1 * Math.cos(a)}" y1="${9 + r1 * Math.sin(a)}" x2="${9 + 6.9 * Math.cos(a)}" y2="${9 + 6.9 * Math.sin(a)}"/>`; }).join('');
    const labels = words.map(([p, w]) => { const a = (angle(p) - 90) * Math.PI / 180; return `<text x="${9 + 4.9 * Math.cos(a)}" y="${9 + 4.9 * Math.sin(a) + 0.25}">${w}</text>`; }).join('');
    baro.setAttribute('aria-label', `Barometer at ${hpa} hectopascals`);
    baro.innerHTML = `<circle cx="9" cy="9" r="8.6" class="b-bezel"/><circle cx="9" cy="9" r="7.6" class="b-face"/>
      <g class="b-ticks">${ticks}</g><g class="b-words">${labels}</g>
      <text x="9" y="12.4" class="b-read">${hpa}</text><text x="9" y="13.3" class="b-unit">hPa</text>
      <g class="b-needle" style="transform: rotate(${angle(hpa)}deg)"><path d="M 8.82 9 L 9 2.6 L 9.18 9 Z"/><circle cx="9" cy="9" r="0.55"/></g>
      <ellipse cx="9" cy="5.4" rx="6" ry="3.6" class="b-gloss"/>`;
  }

  const bar = document.getElementById('jw-bar')!;
  const updated = document.getElementById('jw-updated')!;
  let timer = 0;
  function refresh() {
    clearTimeout(timer);
    bar.classList.add('is-busy');
    bar.removeAttribute('aria-valuenow');
    updated.textContent = 'Updating forecast…';
    timer = window.setTimeout(() => {
      bar.classList.remove('is-busy');
      bar.setAttribute('aria-valuenow', '100');
      updated.textContent = 'Updated at 14.02. Next update at 14.32.';
    }, reducedMotion() ? 0 : 2400);
  }
  document.getElementById('jw-refresh')!.addEventListener('click', refresh);
  render();
  refresh();
