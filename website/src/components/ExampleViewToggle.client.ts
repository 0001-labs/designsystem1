  import '../../../ds1/2-core/ds-button';
  import { wireExampleView } from '../lib/example-view';
  document.querySelectorAll<HTMLElement>('[data-example-view]').forEach(example => {
    wireExampleView(example, source => {
      void import('../lib/example-code-editor').then(({ mountCodeEditors }) => mountCodeEditors(source)).catch(() => {});
    });
  });
