  import '../../../ds1/2-core/coSzdm-button/ds-button';
  import { createPlainEditor } from '@0001-labs/aa';

  document.querySelectorAll<HTMLElement>('[data-font-editor]').forEach(host => {
    createPlainEditor(host);
  });
  const samples = document.querySelector<HTMLElement>('[data-olivetti-samples]');
  const status = document.querySelector<HTMLElement>('[data-font-status]');
  const tools = document.querySelector<HTMLElement>('[data-specimen-tools]');
  const size = document.querySelector<HTMLButtonElement>('#olivetti-size');
  const specimen = document.querySelector<HTMLElement>('#olivetti-specimen');
  const sizeValue = document.querySelector<HTMLElement>('#olivetti-size-value');
  const sizes = [20, 40, 60, 80];
  let sizeIndex = 1;
  size?.addEventListener('click', () => {
    sizeIndex = (sizeIndex + 1) % sizes.length;
    const pixels = sizes[sizeIndex];
    if (sizeValue) sizeValue.textContent = `${pixels} px`;
    specimen?.style.setProperty('--specimen-size', `${pixels}px`);
  });
  document.fonts.load('40px "Olivetti Dot"').then(faces => {
    if (!faces.length) throw new Error('Font unavailable');
    if (samples) samples.hidden = false;
    if (tools) tools.hidden = false;
    if (status) status.hidden = true;
  }).catch(() => {
    if (status) status.textContent = 'The Olivetti Dot specimen could not load. Reload the page to try again.';
  });
