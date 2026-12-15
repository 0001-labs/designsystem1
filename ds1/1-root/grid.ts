import { pageScale } from './page-scale';
import type { createLayoutInspector } from './constraints/layout-inspector';
import { initGridFit } from './constraints/grid-fit';
import { initConstraintShortcut } from './constraints/constraint-shortcut';

export const GRID_PRESSES = 5;
const GRID = Symbol.for("ds1.grid");
type GridOptions = { canTouchToggle?: () => boolean };

function scrollRegions(root: ParentNode, found: HTMLElement[] = []): HTMLElement[] {
  root.querySelectorAll<HTMLElement>('[data-ds-grid-scroll]').forEach(element => found.push(element));
  root.querySelectorAll<HTMLElement>('ds-app, ds-view, ds-page').forEach(host => { if (host.shadowRoot) scrollRegions(host.shadowRoot, found); });
  return found;
}

export function initGridShortcut(options: GridOptions = {}): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  pageScale();
  const root = document.documentElement as HTMLElement & { [GRID]?: GridOptions };
  if (root[GRID]) {
    Object.assign(root[GRID], options);
    return;
  }
  const settings = { ...options };
  root[GRID] = settings;
  root.setAttribute("data-design-system", "1");
  initConstraintShortcut();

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
  const mount = () => {
    if (!overlay.isConnected) document.body.appendChild(overlay);
  };
  let layout: ReturnType<typeof createLayoutInspector> | null = null;
  let layoutLoading: Promise<ReturnType<typeof createLayoutInspector>> | null = null;
  const toggleLayout = () => void (layoutLoading ??= import('./constraints/layout-inspector').then(module => (layout = module.createLayoutInspector()))).then(inspector => inspector.toggle());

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
  const setVisible = (visible: boolean) => {
    overlay.hidden = !visible;
    root.toggleAttribute("data-ds-grid-visible", visible);
    if (visible) {
      if (!overlay.isConnected && document.body) mount();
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

  window.addEventListener("design-system-toggle-grid", () => setVisible(overlay.hidden !== false));
  window.addEventListener("design-system-toggle-layout", toggleLayout);

  const ready = () => {
    mount();
    const preview = new URLSearchParams(window.location.search);
    if (preview.get('grid') === '1') setVisible(true);
    if (preview.get('layout') === '1') toggleLayout();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initGridFit, { once: true });
  else initGridFit();
  if (document.body) ready();
  else document.addEventListener("DOMContentLoaded", ready, { once: true });

  {
    const development = Boolean((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV);
    const mobile = window.matchMedia('(max-width: 768px)');
    let taps = 0;
    let lastTap = 0;
    let touch: { id: number; x: number; y: number; time: number } | null = null;
    const resetTaps = () => { taps = 0; touch = null; };
    window.addEventListener('pointerdown', (event: PointerEvent) => {
      const { canTouchToggle } = settings;
      if ((!canTouchToggle && !development) || (!mobile.matches && !root.hasAttribute('data-mobile')) || (canTouchToggle && !canTouchToggle()) || event.pointerType !== 'touch' || !event.isPrimary) {
        resetTaps();
        return;
      }
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
    }, { passive: true, capture: true });
    window.addEventListener('pointerup', (event: PointerEvent) => {
      if (!touch || event.pointerId !== touch.id) return;
      const { canTouchToggle } = settings;
      if (canTouchToggle && !canTouchToggle()) { resetTaps(); return; }
      const now = performance.now();
      const moved = Math.hypot(event.clientX - touch.x, event.clientY - touch.y);
      if (moved > 12 || now - touch.time > 350) {
        resetTaps();
        return;
      }
      touch = null;
      taps = now - lastTap <= 500 ? taps + 1 : 1;
      lastTap = now;
      if (taps === (canTouchToggle ? GRID_PRESSES : 3)) {
        resetTaps();
        if (canTouchToggle) setVisible(overlay.hidden !== false);
        else { setVisible(false); layout?.hide(); }
      }
    }, { passive: true, capture: true });
    window.addEventListener('pointercancel', resetTaps, { passive: true });
    window.addEventListener('blur', resetTaps);
    mobile.addEventListener('change', resetTaps);
  }

  let presses = 0;
  let lastPress = 0;
  let lastKey = '';
  const reset = () => { presses = 0; lastKey = ''; };
  window.addEventListener("blur", reset);
  window.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      reset();
      if (!overlay.hidden) setVisible(false);
      layout?.hide();
      return;
    }
    const editing = document.designMode === "on" || event.composedPath().some((target) =>
      target instanceof HTMLElement && (
        target.isContentEditable || target.matches('input, textarea, select, [role="textbox"], [role="combobox"]')
      )
    );
    if (editing || event.defaultPrevented || event.isComposing || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
      reset();
      return;
    }
    const key = event.key.toLowerCase();
    if (key !== 'g' && key !== 'l') {
      reset();
      return;
    }
    const now = performance.now();
    presses = key === lastKey && now - lastPress <= 800 ? presses + 1 : 1;
    lastKey = key;
    lastPress = now;
    if (presses === GRID_PRESSES) {
      reset();
      if (key === 'g') setVisible(overlay.hidden !== false);
      else toggleLayout();
    }
  }, { capture: true });
  root.setAttribute("data-ds-grid-ready", "");
}

initGridShortcut();
