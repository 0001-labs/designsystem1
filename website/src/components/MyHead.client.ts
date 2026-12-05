  import { initGridShortcut } from '../../../ds1/1-root/grid';
  import '../../../ds1/1-root/cocNMJ-styling/one.css';
  import { loadDocElements } from '../lib/doc-elements';
  import { prefetchDocLinks } from '../lib/doc-prefetch';
  void loadDocElements(document);
  prefetchDocLinks();

  const gridToggle = document.querySelector<HTMLElement>('[data-doc-grid-toggle]');
  if (gridToggle) {
    initGridShortcut();
    const root = document.documentElement;
    const sync = () => gridToggle.setAttribute('aria-pressed', String(root.hasAttribute('data-ds-grid-visible')));
    const toggle = () => window.dispatchEvent(new Event('design-system-toggle-grid'));
    gridToggle.addEventListener('click', toggle);
    window.addEventListener('design-system-grid-changed', sync);
    sync();
  }
