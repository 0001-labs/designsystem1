import { extendSidebarDividers } from '../../../../packages/docs-kit/layout/sidebar-divider';
      import { startAppScale } from '../../../../ds1/4-page/coRgty-app/app-scale';
      startAppScale();

await customElements.whenDefined('ds-app');
const frame = document.querySelector<HTMLElementTagNameMap['ds-app']>('ds-app');
if (frame) void extendSidebarDividers(frame);
