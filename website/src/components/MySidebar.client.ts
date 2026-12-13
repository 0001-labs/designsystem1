import { openSections } from '@0001-labs/docs-kit/layout/open-sections';
import { OWNER_EVENT, isOwner } from '../lib/owner';

export function connectSidebar(nav: HTMLElement) {
  const collapsed = openSections('ds1-sidebar-collapsed');
  const current = nav.querySelector<HTMLElement>('[aria-current="page"]');
  for (const group of nav.querySelectorAll<HTMLDetailsElement>('details[data-section]')) {
    const id = group.dataset.section!;
    if (collapsed.has(id) && !group.contains(current)) group.open = false;
    group.addEventListener('toggle', () => collapsed.set(id, !group.open));
  }

  if (current && current.getBoundingClientRect().bottom > nav.getBoundingClientRect().bottom) {
    nav.scrollTop += current.getBoundingClientRect().top - nav.getBoundingClientRect().top - nav.clientHeight / 2;
  }

  const dash = nav.querySelector<HTMLElement>('[data-owner-link]')!;
  const showOwnerLink = () => { dash.hidden = !isOwner(); };
  window.addEventListener(OWNER_EVENT, showOwnerLink);
  showOwnerLink();
}
