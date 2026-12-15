import { extendSidebarDividers } from '../../../../packages/docs-kit/layout/sidebar-divider';

await customElements.whenDefined('ds-app');
const frame = document.querySelector<HTMLElementTagNameMap['ds-app']>('ds-app');
if (frame) void extendSidebarDividers(frame);
