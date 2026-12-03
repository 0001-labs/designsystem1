  import { onChoice } from '../lib/example-controls';
  import { setExamplesDevice } from '../lib/examples-device';
  document.querySelectorAll<HTMLElement>('[data-examples-device]').forEach(control => {
    const gallery = control.closest<HTMLElement>('.markdown-content');
    if (!gallery) return;
    onChoice(control, device => setExamplesDevice(gallery, device));
    setExamplesDevice(gallery, 'computer');
  });
