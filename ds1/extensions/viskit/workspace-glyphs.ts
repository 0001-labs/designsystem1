import { html, nothing, svg, type TemplateResult } from 'lit';
import { until } from 'lit/directives/until.js';

const paths: Record<string, string> = {
  lines: 'M2.5 5.5h11M2.5 10.5h7',
  temporary: 'M8 2.5a5.5 5.5 0 0 1 2 .4M12 4.2a5.5 5.5 0 0 1 1.3 2.2M13.4 9a5.5 5.5 0 0 1-1.2 2.6M10 13.1a5.5 5.5 0 0 1-3.6.2L3 14l.6-2.6M2.6 9a5.5 5.5 0 0 1 .4-3M4.4 3.8A5.5 5.5 0 0 1 6 2.9',
  copy: 'M6 5.5h6.5q1 0 1 1v6q0 1-1 1H6.5q-1 0-1-1ZM10.5 5.5v-2q0-1-1-1h-6q-1 0-1 1v6q0 1 1 1h2',
  good: 'M5 7v6.5H2.5V7ZM5 7l2.5-4.5q1.8 0 1.5 2L8.7 6.5h3.6q1.4 0 1.1 1.4l-.9 4.3q-.3 1.3-1.6 1.3H5',
  bad: 'M11 9V2.5h2.5V9ZM11 9l-2.5 4.5q-1.8 0-1.5-2l.3-2H3.7q-1.4 0-1.1-1.4l.9-4.3q.3-1.3 1.6-1.3H11',
  filter: 'M2 4h12M4 8h8M6 12h4', share: 'M3 9v3a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9M8 10V2M5 5l3-3 3 3',
  details: 'M3 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM8 5h6M3 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM8 12h6',
  monitor: 'M3 2.5h10q1 0 1 1v7q0 1-1 1H3q-1 0-1-1v-7q0-1 1-1ZM6 12v1.5h4V12',
  dot: 'M5 3Q8 0 11 3q3 0 3 4 2 2-1 5-1 2-3 2-2 2-5 0-3 0-3-4-2-2 0-4 0-3 3-3ZM5 8q.7-1 1.5 0m3 0q.7-1 1.5 0',
  library: 'M2 2h2v12H2ZM6 2h2v12H6ZM10 3l2-.5 2.4 10.8-2 .5Z',
  archive: 'M2 2h12v3H2ZM3 5v7q0 2 2 2h6q2 0 2-2V5M6 8h4',
  image: 'M2 5q0-2 2-2h8q2 0 2 2v6q0 2-2 2H4q-2 0-2-2ZM2 11l4-4 4 4 2-2 2 2M10 6h.1',
  ghost: 'M2.5 13V7a5.5 5.5 0 0 1 11 0v6q0 1-1 1l-2-1.5L8 14l-2.5-1.5L3.5 14q-1 0-1-1ZM6 7.5h.2m3.6 0h.2',
  chatPair: 'M5.5 11H2l1.4-2.2A5 5 0 1 1 12 4M14 14h-4a3.8 3.8 0 1 1 3.3-1.9Z',
  sidebar: 'M3.5 2.5h9Q14 2.5 14 4v8q0 1.5-1.5 1.5h-9Q2 13.5 2 12V4q0-1.5 1.5-1.5ZM6 3v10', back: 'M10 3 5 8l5 5', forward: 'm6 3 5 5-5 5', plus: 'M8 3v10M3 8h10',
  compose: 'M7 3H3v10h10V9M12 2l2 2-6 6H6V8Z', search: 'm11 11 3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z',
  stack: 'M5 2h7a2 2 0 0 1 2 2v7M2 5h8v9H2Z', clock: 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0ZM8 5v3l2 2',
  case: 'M2 5h12v8H2ZM6 5V3h4v2', chevron: 'm4 6 4 4 4-4',
  spaces: 'M3 5h6q1 0 1 1v7q0 1-1 1H3q-1 0-1-1V6q0-1 1-1ZM5 2.5h7.5q1 0 1 1V11', skydive: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2ZM6 5.5l5 2-2 1-1 2Z',
  plug: 'M6 2v3M10 2v3M4 5h8v3a4 4 0 0 1-8 0ZM8 12v2.5', chat: 'M3 3h10v7H8l-3 3v-3H3ZM10 12.5l2 1.5', stop: 'M4.5 4.5h7v7h-7Z',
  split: 'M2 3h12v10H2ZM2 8h12', pip: 'M2 3h12v10H2ZM8 8h4.5v3.5H8Z', expand: 'M9 2h5v5M7 14H2V9M14 2 9 7M2 14l5-5', point: 'M3 2l9 4-4 1.5L6.5 12Z',
  gear: 'M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4',
  list: 'M6 4h8M6 8h8M6 12h8M2 4h1M2 8h1M2 12h1', terminal: 'm3 4 4 4-4 4M8 12h5',
  globe: 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0ZM2 8h12M8 2c-3 3-3 9 0 12 3-3 3-9 0-12Z', folder: 'M2 4h4l1.5 1.5H14V13H2Z',
  reload: 'M13 6a5.5 5.5 0 1 0 .5 4M13 2v4H9', mic: 'M6 3a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0ZM3.5 7a4.5 4.5 0 0 0 9 0M8 11.5V14',
  up: 'M8 13V3M4 7l4-4 4 4', close: 'm4 4 8 8m0-8-8 8', diff: 'M5 2v6M2 5h6M2 12h6M10 4h4M10 12h4',
  bolt: 'M9 1 3 9h5l-1 6 6-8H8Z', book: 'M3 3h4l1 1v10l-1-1H3ZM13 3H9L8 4v10l1-1h4Z',
  laptop: 'M3 4h10v7H3ZM1 13h14', branch: 'M5 2v12M11 4a2 2 0 1 1 0 .01M11 6c0 4-6 2-6 6',
  home: 'M2.5 7 8 2.5 13.5 7v6.5h-11Z', menu: 'M3 3h4v4H3ZM9 3h4v4H9ZM3 9h4v4H3ZM9 9h4v4H9Z',
  frame: 'M5 2v12M11 2v12M2 5h12M2 11h12', rect: 'M3 3h10v10H3Z', pen: 'M8 2 3 9l2 5h6l2-5ZM8 2v6',
  text: 'M3 3h10M8 3v10', comment: 'M3 3h10v8H7l-3 3v-3H3Z', cursor: 'M3 2l10 5-4.5 1.5L7 13Z',
  play: 'M5 3l8 5-8 5Z', wave: 'M2.5 6.5v3M5.5 4v8M8.5 5.5v5M11.5 2.5v11M14 6.5v3', brush: 'M13.5 2.5 7 9M5.5 9.5a2 2 0 0 1 2 2c0 1.5-1.5 2.5-4.5 2.5.8-.8.5-1.6.5-2.5a2 2 0 0 1 2-2Z', code: 'M5 4 1 8l4 4M11 4l4 4-4 4', layer: 'M3 3h10v10H3ZM3 7h10',
};
const outline = (name: string) => name === 'more'
  ? svg`<svg viewBox="0 0 16 16" aria-hidden="true" style="fill:currentColor;stroke:none"><circle cx="3.5" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/></svg>`
  : svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d=${paths[name]}/></svg>`;

const sheets = {
  claude: { file: 'chat-claude-40a01e5c24b9.svg', integrity: 'sha256-QKAeXCS5oRyMJpxeV+AD49w2hXQgJLyvP8lifxB5nXA=' },
  chatgpt: { file: 'chat-chatgpt-732b5a75ffb3.svg', integrity: 'sha256-cytadf+zf+LAe1du3ABXhURt0YeW45Dg1eSRQX8UQpU=' },
};
const aliases: Record<string, string> = { next: 'forward', detail: 'forward', dictation: 'chevron', right: 'sidebar' };

async function loadSheet(url: string, integrity: string) {
  const icons = new Map<string, TemplateResult>();
  const response = await fetch(url, { integrity, credentials: 'omit' });
  if (!response.ok) return icons;
  const source = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  for (const symbol of source.querySelectorAll('symbol[id]')) {
    const paths = Array.from(symbol.querySelectorAll('path[d]'), path => {
      const line = path.getAttribute('stroke-width');
      return svg`<path d=${path.getAttribute('d')} transform=${path.getAttribute('transform') ?? nothing} fill-rule=${path.getAttribute('fill-rule') ?? 'nonzero'}
        fill=${line ? 'none' : nothing} stroke=${line ? 'currentColor' : nothing} stroke-width=${line ?? nothing}/>`;
    });
    if (paths.length) icons.set(symbol.id, svg`<svg viewBox=${symbol.getAttribute('viewBox')} aria-hidden="true" style="fill:currentColor;stroke:none">
      <g transform=${symbol.id === 'right' ? 'translate(16 0) scale(-1 1)' : nothing}>${paths}</g>
    </svg>`);
  }
  return icons;
}

type IconSheet = Awaited<ReturnType<typeof loadSheet>>;
const cache = new Map<string, IconSheet | Promise<IconSheet>>();

function artwork(family: keyof typeof sheets | undefined, base: string) {
  if (!family || !base || typeof document === 'undefined') return;
  const sheet = sheets[family];
  const url = URL.parse(base.replace(/\/?$/, '/') + sheet.file, document.baseURI)?.href;
  if (!url) return;
  const cached = cache.get(url);
  if (cached) return cached;
  const pending = loadSheet(url, sheet.integrity).catch(() => new Map<string, TemplateResult>()).then(result => {
    cache.set(url, result);
    return result;
  });
  cache.set(url, pending);
  return pending;
}

export function symbols(family?: keyof typeof sheets, base = '') {
  const icons = artwork(family, base);
  const glyph = (name: string) => {
    const fallback = () => outline(aliases[name] ?? name);
    return icons instanceof Promise
      ? until(icons.then(result => result.get(name) ?? fallback()), fallback())
      : icons?.get(name) ?? fallback();
  };
  const ico = (name: string, on = false, extra = false) => html`<span class=${['ico', on ? 'on' : '', extra ? 'extra' : ''].join(' ')}>${glyph(name)}</span>`;
  return { glyph, ico };
}
