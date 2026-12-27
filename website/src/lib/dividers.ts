const least = 4;
const most = 24;
const reading = 10;
const sides = {
  navigation: { width: '--docs-nav-width', squares: '--docs-nav-squares', key: 'docs-sidebar-width', field: 'navWidth', given: 10 },
  contents: { width: '--docs-toc-width', squares: '--docs-toc-squares', key: 'docs-contents-width', field: 'asideWidth', given: 12 },
};
type Side = keyof typeof sides;

const within = (squares: number, limit = most) => Math.max(least, Math.min(most, limit, Math.round(squares)));

function savedSquares({ key, field, given }: (typeof sides)[Side]) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')?.[field];
    return Number.isFinite(saved) ? within(saved) : given;
  } catch { return given; }
}

export function connectDividers(frame: HTMLElement) {
  const rails = [...frame.querySelectorAll<HTMLElement>('.docs-rail')];
  const shownWidth = (rail: HTMLElement | undefined) => {
    const box = rail?.getBoundingClientRect();
    if (!box?.width) return 0;
    const line = box.left + box.width / 2;
    return rail!.dataset.side === 'contents' ? document.documentElement.clientWidth - line : line;
  };

  for (const rail of rails) {
    const side = sides[rail.dataset.side as Side];
    const towards = rail.dataset.side === 'contents' ? -1 : 1;
    let drag: { id: number; startX: number; startWidth: number; width: number; unit: number; limit: number } | null = null;

    const measure = () => {
      const unit = rail.getBoundingClientRect().width;
      const other = shownWidth(rails.find(each => each !== rail));
      return { unit, limit: Math.max(least, Math.min(most, Math.floor((document.documentElement.clientWidth - other) / unit + 0.01) - reading)) };
    };
    const show = (squares: number) => {
      frame.style.setProperty(side.squares, String(squares));
      rail.ariaValueNow = String(squares);
    };
    const land = (squares: number, limit: number) => {
      const landed = within(squares, limit);
      show(landed);
      try { localStorage.setItem(side.key, JSON.stringify({ [side.field]: landed })); } catch { return; }
    };
    const follow = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      const width = drag.startWidth + (event.clientX - drag.startX) * towards;
      drag.width = Math.max(least * drag.unit, Math.min(drag.limit * drag.unit, width));
      frame.style.setProperty(side.width, `${drag.width}px`);
    };
    const letGo = () => {
      const held = drag;
      if (!held) return;
      drag = null;
      frame.style.removeProperty(side.width);
      delete rail.dataset.active;
      if (rail.hasPointerCapture(held.id)) rail.releasePointerCapture(held.id);
      return held;
    };

    rail.ariaValueMin = String(least);
    rail.ariaValueMax = String(most);
    show(savedSquares(side));

    rail.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      event.preventDefault();
      rail.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
      rail.setPointerCapture(event.pointerId);
      const width = shownWidth(rail);
      drag = { id: event.pointerId, startX: event.clientX, startWidth: width, width, ...measure() };
      rail.dataset.active = '';
    });
    rail.addEventListener('pointermove', follow);
    rail.addEventListener('pointerup', event => {
      follow(event);
      if (drag?.id !== event.pointerId) return;
      const held = letGo()!;
      rail.blur();
      land(held.width / held.unit, held.limit);
    });
    rail.addEventListener('pointercancel', letGo);
    rail.addEventListener('lostpointercapture', letGo);
    rail.addEventListener('dblclick', () => land(side.given, measure().limit));
    rail.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape' && drag) letGo();
      else {
        const { unit, limit } = measure();
        const now = shownWidth(rail) / unit;
        const step = (event.shiftKey ? 5 : 1) * towards;
        const next = { ArrowLeft: now - step, ArrowRight: now + step, Home: least, End: most, Enter: side.given }[event.key];
        if (next === undefined) return;
        land(next, limit);
      }
      event.preventDefault();
    });
  }
}
