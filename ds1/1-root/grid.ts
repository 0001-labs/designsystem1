import { pageScale } from './page-scale';
import { onPresses } from './key-presses';
import type { GridOverlay } from './grid-overlay';
import type { createLayoutInspector } from './constraints/layout-inspector';
import { initGridFit } from './constraints/grid-fit';
import { initConstraintShortcut } from './constraints/constraint-shortcut';

export const GRID_PRESSES = 5;
const GRID = Symbol.for("ds1.grid");
type GridOptions = { canTouchToggle?: () => boolean };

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

  let overlay: GridOverlay | undefined;
  let layout: ReturnType<typeof createLayoutInspector> | undefined;
  let gridShown = false;
  const showGrid = (visible: boolean) => {
    gridShown = visible;
    root.toggleAttribute("data-ds-grid-visible", visible);
    void import('./grid-overlay').then(module => (overlay ??= module.createGridOverlay()).show(gridShown));
  };
  const toggleGrid = () => showGrid(!gridShown);
  const toggleLayout = () => void import('./constraints/layout-inspector').then(module => (layout ??= module.createLayoutInspector()).toggle());
  const hide = () => {
    if (gridShown) showGrid(false);
    layout?.hide();
  };

  window.addEventListener("design-system-toggle-grid", toggleGrid);
  window.addEventListener("design-system-toggle-layout", toggleLayout);
  onPresses('g', { presses: GRID_PRESSES, act: toggleGrid, leave: hide });
  onPresses('l', { presses: GRID_PRESSES, act: toggleLayout, leave: () => {} });

  const ready = () => {
    initGridFit();
    const preview = new URLSearchParams(window.location.search);
    if (preview.get('grid') === '1') showGrid(true);
    if (preview.get('layout') === '1') toggleLayout();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true });
  else ready();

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
        if (canTouchToggle) toggleGrid();
        else hide();
      }
    }, { passive: true, capture: true });
    window.addEventListener('pointercancel', resetTaps, { passive: true });
    window.addEventListener('blur', resetTaps);
    mobile.addEventListener('change', resetTaps);
  }
  root.setAttribute("data-ds-grid-ready", "");
}

initGridShortcut();
