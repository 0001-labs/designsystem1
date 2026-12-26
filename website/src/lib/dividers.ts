const sides = {
  navigation: { property: '--docs-nav-width', key: 'docs-sidebar-width', most: 0.32 },
  contents: { property: '--docs-toc-width', key: 'docs-contents-width', most: 0.32 },
};

export function connectDividers(frame: HTMLElement) {
  for (const rail of frame.querySelectorAll<HTMLElement>('.docs-rail')) {
    const { property, key, most } = sides[rail.dataset.side as keyof typeof sides];
    const square = parseFloat(getComputedStyle(rail).width) || 20;
    const fromEnd = rail.dataset.side === 'contents';
    const width = () => {
      const box = rail.getBoundingClientRect();
      const line = box.left + box.width / 2;
      return fromEnd ? document.documentElement.clientWidth - line : line;
    };
    const least = 8 * square;
    const largest = () => Math.max(least, Math.round(innerWidth * most));
    const held = (next: number) => Math.round(Math.max(least, Math.min(next, largest())));
    const announce = (shown: number) => {
      rail.ariaValueMin = String(least);
      rail.ariaValueMax = String(largest());
      rail.ariaValueNow = String(held(shown));
    };
    const show = (next: number) => {
      const shown = held(next);
      frame.style.setProperty(property, `${shown}px`);
      announce(shown);
      return shown;
    };
    const resize = (next: number) => {
      const shown = show(next);
      try { localStorage.setItem(key, String(shown)); } catch { return; }
    };
    const reset = () => {
      frame.style.removeProperty(property);
      announce(width());
      try { localStorage.removeItem(key); } catch { return; }
    };
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved) show(saved);
    } catch { reset(); }
    announce(width());
    rail.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      rail.setPointerCapture(event.pointerId);
      rail.dataset.active = '';
    });
    rail.addEventListener('pointermove', event => {
      if (rail.hasPointerCapture(event.pointerId)) resize(fromEnd ? document.documentElement.clientWidth - event.clientX : event.clientX);
    });
    rail.addEventListener('lostpointercapture', () => { delete rail.dataset.active; });
    rail.addEventListener('dblclick', reset);
    rail.addEventListener('keydown', event => {
      const step = { ArrowLeft: -square, ArrowRight: square }[event.key];
      if (step) resize(width() + (fromEnd ? -step : step));
      else if (event.key === 'Home') reset();
      else return;
      event.preventDefault();
    });
  }
}
