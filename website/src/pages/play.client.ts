import '../../../ds1/1-root/device';
import '../../../ds1/1-root/i18n';
import '../../../ds1/2-core/ds-button';
import '../../../ds1/2-core/ds-icon';
import '../../../ds1/2-core/ds-text';
import '../../../ds1/3-unit/ds-select';
import { confirm } from '../../../ds1/1-root/feedback';
import { copyText } from '../../../ds1/1-root/copy-text';
import { onChoice } from '../lib/example-controls';
import { PLAY_FILES, type PlayFile } from '../lib/play-example';
import { createPlayEditor } from '../lib/play-editor';
import { updatePreview } from '../lib/play-preview';
import { zip } from '../lib/zip';

const KEY = 'ds1-play:garden';
const play = document.querySelector<HTMLElement>('.play')!;
const libraryName = document.querySelector<HTMLElement>('#play-library-button [data-library-name]')!;
const libraryEntries = [...document.querySelectorAll<HTMLElement>('[data-library]')];
let chosenLibrary: string | undefined;
const library = {
  get value() { return chosenLibrary ?? ''; },
  set value(id: string) {
    if (id === chosenLibrary) return;
    chosenLibrary = id;
    const entry = libraryEntries.find(candidate => candidate.dataset.library === id) ?? libraryEntries[0];
    libraryName.textContent = entry.dataset.name!;
    for (const candidate of libraryEntries) candidate.setAttribute('aria-checked', String(candidate === entry));
  },
};
const list = document.querySelector<HTMLElement>('#play-file-list')!;

type Site = { files: PlayFile[]; open: string; page: string };
const fresh = (): Site => ({ files: PLAY_FILES.map(file => ({ ...file })), open: 'index.html', page: 'index.html' });
const untouched = () => JSON.stringify(site.files) === JSON.stringify(PLAY_FILES);
function stored(): Site | null {
  try {
    const site = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Site | null;
    return site && Array.isArray(site.files) && site.files.length ? site : null;
  } catch { return null; }
}
let site = stored() ?? fresh();
let save: ReturnType<typeof setTimeout> | undefined;
function keep() {
  clearTimeout(save);
  try { localStorage.setItem(KEY, JSON.stringify(site)); } catch {}
}
window.addEventListener('pagehide', keep);
const file = (name: string) => site.files.find(entry => entry.name === name);
const isPage = (name: string) => name.endsWith('.html');
const languageOf = (name: string) => (name.endsWith('.css') ? 'css' : 'html') as 'html' | 'css';

const prepare = (preview: HTMLIFrameElement) => {
  preview.removeAttribute('loading');
  preview.removeAttribute('title');
  preview.setAttribute('aria-label', 'Your page');
};
let current = document.querySelector<HTMLIFrameElement>('.play-preview iframe')!;
prepare(current);

function compose(name: string): string {
  const page = file(name)?.content ?? '';
  return page.replace(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi, link => {
    const href = /\bhref=["']([^"']+)["']/i.exec(link)?.[1]?.replace(/^\.\//, '');
    const sheet = href ? file(href) : undefined;
    return sheet ? `<style data-file="${sheet.name}">\n${sheet.content}\n</style>` : link;
  });
}

function wire(preview: HTMLIFrameElement) {
  preview.contentDocument?.addEventListener('click', event => {
    const anchor = event.composedPath().find((node): node is HTMLAnchorElement => node instanceof (preview.contentWindow as typeof window).HTMLAnchorElement);
    const href = anchor?.getAttribute('href')?.replace(/^\.\//, '').split('#')[0];
    if (!href || !file(href) || !isPage(href)) return;
    event.preventDefault();
    open(href);
  }, true);
}

function finished(text: string, caret: number): boolean {
  const before = text.slice(0, caret);
  const tag = before.lastIndexOf('<');
  if (tag > before.lastIndexOf('>') && !/^(?:[^<>"']|"[^"]*"|'[^']*')*>/.test(text.slice(tag + 1))) return false;
  return text.lastIndexOf('<!--') <= text.lastIndexOf('-->');
}

let shown = '';
let pending: HTMLIFrameElement | null = null;
let reload: ReturnType<typeof setTimeout> | undefined;
function show({ keepScroll = true, editing = false } = {}) {
  clearTimeout(reload);
  const html = compose(site.page);
  if (html === shown) {
    pending?.remove();
    pending = null;
    return;
  }
  const page = current.contentDocument;
  if (keepScroll && !pending && page?.URL === 'about:srcdoc' && page.readyState !== 'loading' &&
      (updateLibrary(page, html) || updatePreview(page, shown, html))) {
    shown = html;
    return;
  }
  pending?.remove();
  pending = null;
  if (editing) {
    reload = setTimeout(() => show(), 120);
    return;
  }
  const next = current.cloneNode(false) as HTMLIFrameElement;
  prepare(next);
  const scroll = keepScroll ? current.contentWindow?.scrollY ?? 0 : 0;
  Object.assign(next.style, { position: 'absolute', left: `${current.offsetLeft}px`, top: `${current.offsetTop}px`, width: `${current.offsetWidth}px`, height: `${current.offsetHeight}px`, visibility: 'hidden' });
  pending = next;
  next.addEventListener('load', async function settle() {
    if (next.contentDocument?.URL !== 'about:srcdoc') return;
    next.removeEventListener('load', settle);
    wire(next);
    await new Promise<number>(resolve => requestAnimationFrame(resolve));
    if (pending !== next) return;
    next.contentWindow?.scrollTo(0, scroll);
    next.removeAttribute('style');
    current.remove();
    shown = html;
    current = next;
    pending = null;
  });
  next.srcdoc = html;
  current.after(next);
}

const LIBRARY_LINK = /\n[ \t]*<link rel="stylesheet" href="https:\/\/designsystem1\.com\/examples\/libraries\/([a-z]+)\.css">/;
const BASE_LINK = /(<link rel="stylesheet" href="https:\/\/designsystem1\.com\/resources\/design-system-1\.css">)/;
const libraryIn = (html: string) => LIBRARY_LINK.exec(html)?.[1] ?? '';
function updateLibrary(page: Document, html: string) {
  const old = libraryIn(shown), id = libraryIn(html);
  if (old === id || shown.replace(LIBRARY_LINK, '') !== html.replace(LIBRARY_LINK, '')) return false;
  const link = old ? page.querySelector<HTMLLinkElement>(`link[href="https://designsystem1.com/examples/libraries/${old}.css"]`) : page.createElement('link');
  if (!link) return false;
  if (!id) link.remove();
  else {
    link.rel = 'stylesheet';
    link.href = `https://designsystem1.com/examples/libraries/${id}.css`;
    if (!old) page.head.append(link);
  }
  return true;
}
function withLibrary(html: string, id: string): string {
  const without = html.replace(LIBRARY_LINK, '');
  if (!id) return without;
  const line = `<link rel="stylesheet" href="https://designsystem1.com/examples/libraries/${id}.css">`;
  return BASE_LINK.test(without) ? without.replace(BASE_LINK, `$1\n  ${line}`) : without.replace(/<\/head>/i, `  ${line}\n</head>`);
}

let frame = 0;
const editor = createPlayEditor(document.querySelector<HTMLElement>('#play-editor')!, file(site.open)?.content ?? '', () => {
  const entry = file(site.open);
  if (!entry) return;
  entry.content = editor.value;
  clearTimeout(save);
  save = setTimeout(keep, 250);
  clearTimeout(reload);
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (entry !== file(site.open)) return;
    if (isPage(entry.name)) {
      if (!finished(entry.content, editor.caret)) return;
      library.value = libraryIn(entry.content);
    }
    show({ editing: true });
  });
});
editor.set(file(site.open)?.content ?? '', languageOf(site.open));

function renderFiles() {
  list.replaceChildren(...site.files.map(entry => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'ds-row ds-row--nav play-file';
    row.textContent = entry.name;
    if (entry.name === site.open) row.setAttribute('aria-current', 'page');
    row.addEventListener('click', () => open(entry.name));
    return row;
  }));
}
function open(name: string) {
  const entry = file(name);
  if (!entry) return;
  cancelAnimationFrame(frame);
  frame = 0;
  const before = site.page;
  site.open = name;
  if (isPage(name)) site.page = name;
  keep();
  editor.set(entry.content, languageOf(name));
  renderFiles();
  if (isPage(name)) library.value = libraryIn(entry.content);
  show({ keepScroll: site.page === before });
}

libraryEntries.forEach(entry => entry.addEventListener('click', () => {
  library.value = entry.dataset.library!;
  for (const entry of site.files) if (isPage(entry.name)) entry.content = withLibrary(entry.content, library.value);
  keep();
  editor.set(file(site.open)!.content, languageOf(site.open));
  show();
}));

onChoice(document.querySelector('[data-preview-width]'), value => { play.toggleAttribute('data-phone', value === 'phone'); });
onChoice(document.querySelector('[data-pane-choice]'), value => { play.dataset.pane = value; });

document.querySelector('#play-reset')!.addEventListener('click', async () => {
  if (untouched()) return;
  if (!(await confirm({ title: 'Start again?', text: 'Your site is replaced by the example.', confirm: 'Start again', danger: true }))) return;
  site = fresh();
  keep();
  library.value = '';
  open(site.open);
});
document.querySelector('#play-copy')!.addEventListener('click', () => { void copyText(editor.value); });
document.querySelector('#play-download')!.addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(zip(site.files.map(entry => ({ name: `site/${entry.name}`, content: entry.content }))));
  link.download = 'site.zip';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

renderFiles();
library.value = libraryIn(file(site.page)?.content ?? '');
current.addEventListener('load', () => { if (current.contentDocument?.URL === 'about:srcdoc') wire(current); });
shown = compose(site.page);
current.srcdoc = shown;
