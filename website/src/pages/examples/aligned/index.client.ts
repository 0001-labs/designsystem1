  import { onSquares } from '../../../lib/aligned-study';
  onSquares(({ unit, across }) => {
    const root = document.documentElement;
    const small = across < 20 || root.hasAttribute('data-mobile');
    const wide = small ? 12 : 16;
    const high = small ? 8 : 10;
    root.style.setProperty('--thumb-w', String(wide));
    root.style.setProperty('--thumb-h', String(high));
    root.style.setProperty('--thumb-scale', String((wide * unit) / 1440));
    root.style.setProperty('--frame-h', `${(1440 * high) / wide}px`);
  });

  const sections = [...document.querySelectorAll<HTMLElement>('.section')];
  const tabs = [...document.querySelectorAll<HTMLAnchorElement>('.sections a')];
  function open() {
    const key = decodeURIComponent(location.hash.slice(1));
    const current = sections.find(section => section.dataset.section === key) ?? sections[0];
    for (const section of sections) section.hidden = section !== current;
    for (const tab of tabs) {
      if (tab.dataset.section === current.dataset.section) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    current.querySelectorAll<HTMLIFrameElement>('iframe[data-src]').forEach(frame => {
      frame.src = frame.dataset.src!;
      frame.removeAttribute('data-src');
    });
  }
  window.addEventListener('hashchange', open);
  open();
