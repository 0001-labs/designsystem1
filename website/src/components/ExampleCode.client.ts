  import { wireCodeCopy } from '../lib/example-controls';
  document.querySelectorAll<HTMLElement>('[data-example-code]').forEach(source => {
    wireCodeCopy(source);
  });
