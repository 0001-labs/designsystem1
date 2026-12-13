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
      import { zip } from '../lib/zip';

      // The Garden club as this browser keeps it (a new key since the Example menu went).
      const KEY = 'ds1-play:garden';
      const play = document.querySelector<HTMLElement>('.play')!;
      // The design library, chosen from the title's text button: its name stands in the title and
      // its entry in the menu is checked.
      const libraryName = document.querySelector<HTMLElement>('#play-library-button [data-library-name]')!;
      const libraryEntries = [...document.querySelectorAll<HTMLElement>('[data-library]')];
      let chosenLibrary = '';
      const library = {
        get value() { return chosenLibrary; },
        set value(id: string) {
          chosenLibrary = id;
          const entry = libraryEntries.find(candidate => candidate.dataset.library === id) ?? libraryEntries[0];
          libraryName.textContent = entry.dataset.name!;
          for (const candidate of libraryEntries) candidate.setAttribute('aria-checked', String(candidate === entry));
        },
      };
      const list = document.querySelector<HTMLElement>('#play-file-list')!;

      // The site: its files, the one open in the editor and the page shown beside it.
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
      const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(site)); } catch {} };
      const file = (name: string) => site.files.find(entry => entry.name === name);
      const isPage = (name: string) => name.endsWith('.html');
      const languageOf = (name: string) => (name.endsWith('.css') ? 'css' : 'html') as 'html' | 'css';

      // The preview is named for assistive technology rather than titled, so no browser tooltip
      // stands over the page.
      const prepare = (preview: HTMLIFrameElement) => {
        preview.removeAttribute('loading');
        preview.removeAttribute('title');
        preview.setAttribute('aria-label', 'Your page');
      };
      let current = document.querySelector<HTMLIFrameElement>('.play-preview iframe')!;
      prepare(current);

      // A page as the preview loads it: the site's own stylesheets written into it, since a page
      // shown from memory has no folder to find them in.
      function compose(name: string): string {
        const page = file(name)?.content ?? '';
        return page.replace(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi, link => {
          const href = /\bhref=["']([^"']+)["']/i.exec(link)?.[1]?.replace(/^\.\//, '');
          const sheet = href ? file(href) : undefined;
          return sheet ? `<style data-file="${sheet.name}">\n${sheet.content}\n</style>` : link;
        });
      }

      // A link to another page of the site opens that page, in the preview and the editor; a link
      // within the page or elsewhere behaves as it would.
      function wire(preview: HTMLIFrameElement) {
        preview.contentDocument?.addEventListener('click', event => {
          const anchor = event.composedPath().find((node): node is HTMLAnchorElement => node instanceof (preview.contentWindow as typeof window).HTMLAnchorElement);
          const href = anchor?.getAttribute('href')?.replace(/^\.\//, '').split('#')[0];
          if (!href || !file(href) || !isPage(href)) return;
          event.preventDefault();
          open(href);
        }, true);
      }

      // HTML is not a language that fails: a half-written tag is only unfinished. The page waits
      // until the writing pauses with no tag open where the caret is (a "<" with no ">" yet) and no
      // comment left open, and shows the last finished version until then; nothing is marked as an
      // error.
      function finished(text: string, caret: number): boolean {
        const before = text.slice(0, caret);
        if (before.lastIndexOf('<') > before.lastIndexOf('>')) return false;
        return text.lastIndexOf('<!--') <= text.lastIndexOf('-->');
      }

      // A new version loads out of sight over the one shown, and takes its place, at the same
      // scroll, once its components are drawn: the page changes in place, never blank between.
      let shown = '';
      let pending: HTMLIFrameElement | null = null;
      async function drawn(preview: HTMLIFrameElement) {
        const page = preview.contentWindow;
        const tags = [...new Set([...(preview.contentDocument?.querySelectorAll(':not(:defined)') ?? [])].map(element => element.localName).filter(name => name.includes('-')))];
        if (!page) return;
        await Promise.race([Promise.all(tags.map(tag => page.customElements.whenDefined(tag))), new Promise(done => setTimeout(done, 2000))]);
        // A frame out of sight gets no animation frames: a moment for the components to draw.
        await new Promise(done => setTimeout(done, 60));
      }
      function show({ keepScroll = true } = {}) {
        const html = compose(site.page);
        if (html === shown) return;
        shown = html;
        pending?.remove();
        const next = current.cloneNode(false) as HTMLIFrameElement;
        prepare(next);
        const scroll = keepScroll ? current.contentWindow?.scrollY ?? 0 : 0;
        Object.assign(next.style, { position: 'absolute', left: `${current.offsetLeft}px`, top: `${current.offsetTop}px`, width: `${current.offsetWidth}px`, height: `${current.offsetHeight}px`, visibility: 'hidden' });
        pending = next;
        // Its own document's load, not the empty page a new frame starts as.
        next.addEventListener('load', async function settle() {
          if (next.contentWindow?.location.href !== 'about:srcdoc') return;
          next.removeEventListener('load', settle);
          wire(next);
          await drawn(next);
          if (pending !== next) return;
          next.contentWindow?.scrollTo(0, scroll);
          next.removeAttribute('style');
          current.remove();
          current = next;
          pending = null;
        });
        next.srcdoc = html;
        current.after(next);
      }

      // The library is a line in each page's head, after Design system 1's stylesheet: choosing one
      // writes it into every page, choosing Design system 1 takes it out.
      const LIBRARY_LINK = /\n[ \t]*<link rel="stylesheet" href="https:\/\/designsystem1\.com\/examples\/libraries\/([a-z]+)\.css">/;
      const BASE_LINK = /(<link rel="stylesheet" href="https:\/\/designsystem1\.com\/resources\/design-system-1\.css">)/;
      const libraryIn = (html: string) => LIBRARY_LINK.exec(html)?.[1] ?? '';
      function withLibrary(html: string, id: string): string {
        const without = html.replace(LIBRARY_LINK, '');
        if (!id) return without;
        const line = `<link rel="stylesheet" href="https://designsystem1.com/examples/libraries/${id}.css">`;
        return BASE_LINK.test(without) ? without.replace(BASE_LINK, `$1\n  ${line}`) : without.replace(/<\/head>/i, `  ${line}\n</head>`);
      }

      let pause: ReturnType<typeof setTimeout> | undefined;
      const editor = createPlayEditor(document.querySelector<HTMLElement>('#play-editor')!, file(site.open)?.content ?? '', () => {
        clearTimeout(pause);
        pause = setTimeout(() => {
          const open = file(site.open);
          if (!open) return;
          open.content = editor.value;
          keep();
          if (isPage(open.name)) library.value = libraryIn(open.content);
          if (!isPage(open.name) || finished(open.content, editor.caret)) show();
        }, 500);
      });
      editor.set(file(site.open)?.content ?? '', languageOf(site.open));

      // The files, one row each, the open one current, as a sidebar's rows are.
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
      current.addEventListener('load', () => { if (current.contentWindow?.location.href === 'about:srcdoc') wire(current); });
      shown = compose(site.page);
      current.srcdoc = shown;
