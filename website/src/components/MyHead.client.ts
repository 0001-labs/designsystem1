import '../../../ds1/1-root/theme-bootstrap.js';
import { connectOwner, isOwner, OWNER_EVENT } from '../lib/owner';
import { prefetchDocLinks } from '../lib/doc-prefetch';
import { connectDividers } from '../lib/dividers';
import { connectSidebar } from './MySidebar.client';

connectOwner();
prefetchDocLinks();

const nav = document.querySelector<HTMLElement>('nav#docs-navigation');
if (nav) connectSidebar(nav);
const reader = document.querySelector<HTMLElement>('.docs-reader');
if (reader) connectDividers(reader);

const contents = document.querySelector('.docs-toc');
let waiting = 0;
function showSection() {
  waiting = 0;
  const end = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const line = end ? innerHeight : 80;
  let current: HTMLAnchorElement | undefined;
  const links = contents!.querySelectorAll('a');
  for (const link of links) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!current || (heading && heading.getBoundingClientRect().top <= line)) current = link;
  }
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
if (contents) {
  const follow = () => { waiting ||= requestAnimationFrame(showSection); };
  for (const event of ['scroll', 'resize', 'hashchange', 'load']) window.addEventListener(event, follow, { passive: true });
  showSection();
}

const article = document.querySelector('.markdown-content');
if (article) {
  if (article.querySelector(':not(:defined)')) {
    void import('../lib/doc-elements').then(({ loadDocElements }) => loadDocElements(article));
  }
  const table = 'table:not(:where([data-ds-not-prose] *, .not-content *))';
  const tables = article.querySelectorAll(table);
  if (tables.length) {
    const nearby = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      nearby.disconnect();
      void import('../../../ds1/3-unit/native-table-columns').then(({ watchTableColumns }) => watchTableColumns(article, table));
    }, { rootMargin: '160px' });
    tables.forEach(target => nearby.observe(target));
  }
}

if (/^\/1-root\/(?:fonts|languages)\/?$/.test(location.pathname) || /^(?:ja|zh)(?:-|$)/i.test(navigator.language)) {
  import('../../../ds1/1-root/cjk.css').catch(() => undefined);
}

const languages = () => import('../lib/public-preferences');
if (!/^en(?:-|$)/i.test(navigator.language)) void languages();
else window.addEventListener('languagechange', languages, { once: true });

function enableEditing() {
  if (!isOwner()) return;
  window.removeEventListener(OWNER_EVENT, enableEditing);
  void import('../lib/documentation-editor').then(({ connectDocumentationEditor }) => connectDocumentationEditor());
}

window.addEventListener(OWNER_EVENT, enableEditing);
enableEditing();
