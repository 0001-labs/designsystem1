import { html, svg } from 'lit';

const paths: Record<string, string> = {
  sidebar: 'M2 3h12v10H2ZM6 3v10', back: 'M10 3 5 8l5 5', forward: 'm6 3 5 5-5 5', plus: 'M8 3v10M3 8h10',
  compose: 'M7 3H3v10h10V9M12 2l2 2-6 6H6V8Z', search: 'm11 11 3 3M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z',
  stack: 'M5 2h7a2 2 0 0 1 2 2v7M2 5h8v9H2Z', clock: 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0ZM8 5v3l2 2',
  case: 'M2 5h12v8H2ZM6 5V3h4v2', chevron: 'm4 6 4 4 4-4',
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
export const glyph = (name: string) => name === 'more'
  ? svg`<svg viewBox="0 0 16 16" aria-hidden="true" style="fill:currentColor;stroke:none"><circle cx="3.5" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/></svg>`
  : svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d=${paths[name]}/></svg>`;
export const ico = (name: string, on = false, extra = false) => html`<span class=${['ico', on ? 'on' : '', extra ? 'extra' : ''].join(' ')}>${glyph(name)}</span>`;
