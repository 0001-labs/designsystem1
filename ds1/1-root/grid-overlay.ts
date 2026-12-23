function scrollRegions(root: ParentNode, found: HTMLElement[] = []): HTMLElement[] {
  root.querySelectorAll<HTMLElement>('[data-ds-grid-scroll]').forEach(element => found.push(element));
  root.querySelectorAll<HTMLElement>('ds-app, ds-view, ds-page').forEach(host => { if (host.shadowRoot) scrollRegions(host.shadowRoot, found); });
  return found;
}

export function createGridOverlay() {
  const root = document.documentElement;
  const overlay = document.createElement("div");
  overlay.setAttribute("data-ds-grid-overlay", "");
  overlay.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
  const shadow = overlay.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>
    :host {
      all: initial !important;
      display: block !important;
      color-scheme: inherit !important;
      position: fixed !important;
      inset: 0 !important;
      pointer-events: none !important;
      z-index: var(--ds-grid-z-index, 2147483647) !important;
    }
    :host([hidden]) { display: none !important; }
    .grid {
      position: absolute;
      inset: 0;
      --cell: var(--ds-grid-unit, calc(var(--ds-1, 20px) * var(--ds-sf, 1)));
      --line: var(--ds-grid-color, light-dark(#1e1e1e2b, #fff4));
      --x: calc(var(--ds-grid-origin-x, 0px) - var(--ds-grid-scroll-x, 0px) - var(--ds-grid-line-offset, 0px));
      --y: calc(var(--ds-grid-origin-y, 0px) - var(--ds-grid-scroll-y, 0px) - var(--ds-grid-line-offset, 0px));
      background-image: repeating-linear-gradient(to right, var(--line) var(--x), var(--line) calc(var(--x) + 1px), transparent calc(var(--x) + 1px), transparent calc(var(--x) + var(--cell)));
    }
    .grid::after {
      content: "";
      position: absolute;
      inset: 0;
      background-image: repeating-linear-gradient(to bottom, var(--line) var(--y), var(--line) calc(var(--y) + 1px), transparent calc(var(--y) + 1px), transparent calc(var(--y) + var(--cell)));
    }
    .grid:not([data-ds-grid-region])::after {
      --first-rule: calc(var(--ds-grid-top, -100000px) - var(--ds-grid-scroll-y, 0px) - var(--ds-grid-line-offset, 0px) + 1px);
      -webkit-mask-image: linear-gradient(to bottom, transparent var(--first-rule), #000 var(--first-rule));
      mask-image: linear-gradient(to bottom, transparent var(--first-rule), #000 var(--first-rule));
    }
    @media print { :host { display: none !important; } }
  </style><div class="grid"></div>`;
  const pageGrid = shadow.querySelector<HTMLElement>('.grid')!;
  const scopedGrids = new Map<HTMLElement, HTMLElement>();
  let tracking = false;
  const resize = new ResizeObserver(() => { if (tracking) updatePosition(); });
  const regionsChanged = new MutationObserver(() => { if (tracking) updatePosition(); });
  const updatePosition = () => {
    overlay.style.setProperty("--ds-grid-scroll-x", `${window.scrollX}px`);
    overlay.style.setProperty("--ds-grid-scroll-y", `${window.scrollY}px`);
    const present = new Set<HTMLElement>();
    const holes: string[] = [];
    scrollRegions(document).forEach(element => {
      const rect = element.getBoundingClientRect();
      let left = rect.left + element.clientLeft, top = rect.top + element.clientTop;
      let right = left + element.clientWidth, bottom = top + element.clientHeight;
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent), box = parent.getBoundingClientRect();
        if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) { left = Math.max(left, box.left + parent.clientLeft); right = Math.min(right, box.left + parent.clientLeft + parent.clientWidth); }
        if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) { top = Math.max(top, box.top + parent.clientTop); bottom = Math.min(bottom, box.top + parent.clientTop + parent.clientHeight); }
      }
      left = Math.max(0, left); top = Math.max(0, top); right = Math.min(innerWidth, right); bottom = Math.min(innerHeight, bottom);
      if (right <= left || bottom <= top || !element.getClientRects().length) return;
      present.add(element);
      let grid = scopedGrids.get(element);
      if (!grid) { grid = document.createElement('div'); grid.className = 'grid'; grid.setAttribute('data-ds-grid-region', ''); shadow.append(grid); scopedGrids.set(element, grid); resize.observe(element); element.addEventListener('scroll', updatePosition, { passive: true }); }
      const style = getComputedStyle(element);
      for (const property of ['--ds-grid-unit', '--ds-1', '--ds-sf', '--ds-grid-color', '--ds-grid-origin-x', '--ds-grid-origin-y', '--ds-grid-line-offset']) {
        const value = style.getPropertyValue(property); if (value) grid.style.setProperty(property, value); else grid.style.removeProperty(property);
      }
      Object.assign(grid.style, { inset: 'auto', left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
      grid.style.setProperty('--ds-grid-scroll-x', `${window.scrollX + left + element.scrollLeft}px`);
      grid.style.setProperty('--ds-grid-scroll-y', `${window.scrollY + top + element.scrollTop}px`);
      holes.push(`M${left},${top}V${bottom}H${right}V${top}Z`);
    });
    scopedGrids.forEach((grid, element) => { if (!present.has(element)) { resize.unobserve(element); element.removeEventListener('scroll', updatePosition); grid.remove(); scopedGrids.delete(element); } });
    pageGrid.style.clipPath = holes.length ? `path("M0,0H${innerWidth}V${innerHeight}H0Z ${holes.join(' ')}")` : '';
  };
  const show = (visible: boolean) => {
    if (overlay.hidden === !visible) return;
    overlay.hidden = !visible;
    if (visible) {
      if (!overlay.isConnected) document.body?.appendChild(overlay);
      tracking = true;
      updatePosition();
      document.addEventListener('scroll', updatePosition, { passive: true, capture: true });
      window.addEventListener('scroll', updatePosition, { passive: true });
      window.addEventListener('scaling-changed', updatePosition);
      regionsChanged.observe(document.body ?? root, { childList: true, subtree: true });
    } else {
      tracking = false;
      document.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('scaling-changed', updatePosition);
      regionsChanged.disconnect(); resize.disconnect();
      scopedGrids.forEach((grid, element) => { element.removeEventListener('scroll', updatePosition); grid.remove(); }); scopedGrids.clear(); pageGrid.style.clipPath = '';
    }
    window.dispatchEvent(new CustomEvent("design-system-grid-changed", { detail: { visible } }));
  };

  return { show };
}

export type GridOverlay = ReturnType<typeof createGridOverlay>;
