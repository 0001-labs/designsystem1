import '@ds1/4-page/ds-app';
import '@ds1/2-core/ds-text';
import { extendSidebarDividers } from './sidebar-divider';

for (const app of document.querySelectorAll<HTMLElementTagNameMap['ds-app']>('ds-app.docs-app')) {
  void extendSidebarDividers(app);
  app.querySelector('.docs-navigation')?.addEventListener('sidebar-activate', () => app.closeDrawer());
}

const textTable = '[data-ds-text] table:not(:where([data-ds-not-text] *, .not-content *))';
if (document.querySelector(textTable)) {
  void import('@ds1/3-unit/native-table-columns').then(({ watchTableColumns }) => watchTableColumns(document, textTable));
}
