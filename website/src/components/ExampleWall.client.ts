  import '../../../ds1/extensions/viskit/window';
  import '../../../ds1/extensions/viskit/device-bezel';
  import { whenNearby } from '../lib/example-controls';
  whenNearby<HTMLIFrameElement>('.wall iframe[data-src]', frame => { frame.src = frame.dataset.src!; });
  const fit = (box: HTMLElement) => box.style.setProperty('--fit', String(box.clientWidth / Number(box.dataset.fit)));
  const resize = new ResizeObserver(entries => entries.forEach(entry => fit(entry.target as HTMLElement)));
  document.querySelectorAll<HTMLElement>('.wall [data-fit]').forEach(box => { fit(box); resize.observe(box); });
  const appearance = () => {
    const mode = document.documentElement.classList.contains('dark-theme') ? 'dark' : 'light';
    document.querySelectorAll<HTMLElement & { appearance: string }>('.wall :is(ds-window, ds-device-bezel)').forEach(chrome => { chrome.appearance = mode; });
  };
  new MutationObserver(appearance).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  appearance();
