import { startAppScale } from '../../../ds1/4-page/app-scale';
import '../../../ds1/1-root/theme-bootstrap.js';
import { connectOwner, isOwner, OWNER_EVENT } from '../lib/owner';
import { prefetchDocLinks } from '../lib/doc-prefetch';
import { connectSidebar } from './MySidebar.client';

startAppScale();
connectOwner();
prefetchDocLinks();

const nav = document.querySelector<HTMLElement>('nav#docs-navigation');
if (nav) connectSidebar(nav);

const sections = document.querySelectorAll<HTMLAnchorElement>('.docs-toc a');
function showSection() {
  const hash = location.hash || '#_top';
  for (const link of sections) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', showSection);
showSection();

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
  void import('../../../ds1/1-root/cjk.css');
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
