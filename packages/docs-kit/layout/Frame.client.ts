import { startAppScale } from '@ds1/4-page/coRgty-app/app-scale';
import '@ds1/4-page/coRgty-app/ds-app';
import '@ds1/2-core/coRlsf-text/ds-text';
import { extendSidebarDividers } from './sidebar-divider';

startAppScale();
for (const app of document.querySelectorAll<HTMLElementTagNameMap['ds-app']>('ds-app.docs-app')) {
  void extendSidebarDividers(app);
  app.querySelector('.docs-navigation')?.addEventListener('sidebar-activate', () => app.closeDrawer());
}

const proseTable = '[data-ds-prose] table:not(:where([data-ds-not-prose] *, .not-content *))';
if (document.querySelector(proseTable)) {
  void import('@ds1/3-unit/cohNnH-table/native-table-columns').then(({ watchTableColumns }) => watchTableColumns(document, proseTable));
}
