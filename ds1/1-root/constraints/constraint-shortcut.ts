// @idv1 owns DS coFNaq
import type { createConstraintPanel } from './constraint-panel';

export const CONSTRAINT_PRESSES = 5;
type ConstraintPanel = ReturnType<typeof createConstraintPanel>;

export const OWNER_DEVICE_KEY = 'ds-owner';

function rememberOwnerDevice(): void {
  const asked = new URLSearchParams(window.location.search).get('ds-owner');
  if (asked !== 'on' && asked !== 'off') return;
  try {
    if (asked === 'on') localStorage.setItem(OWNER_DEVICE_KEY, 'on');
    else localStorage.removeItem(OWNER_DEVICE_KEY);
  } catch {}
}

const isOwnerDevice = () => {
  try { return localStorage.getItem(OWNER_DEVICE_KEY) === 'on'; } catch { return false; }
};

export const isPageOwner = () => document.documentElement.hasAttribute('data-ds-owner') || isOwnerDevice()
  || new URLSearchParams(window.location.search).get('ds-owner') === 'on';

export function askedConstraints(search = window.location.search): 'page' | 'site' | null {
  const asked = new URLSearchParams(search).get('constraints');
  if (asked === 'site') return 'site';
  return asked === '1' || asked === 'page' || asked === '' ? 'page' : null;
}

export function initConstraintShortcut(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root.hasAttribute('data-ds-constraints-ready')) return;
  root.setAttribute('data-ds-constraints-ready', '');
  rememberOwnerDevice();
  let panel: ConstraintPanel | null = null;
  let loading: Promise<ConstraintPanel> | null = null;
  const open = () => (loading ??= import('./constraint-panel').then(module => (panel = module.createConstraintPanel())));

  const asked = askedConstraints();
  if (asked && window.parent === window) {
    if (document.readyState === 'complete') void open().then(opened => opened.show(asked));
    else window.addEventListener('load', () => void open().then(opened => opened.show(asked)), { once: true });
  }

  let presses = 0;
  let lastPress = 0;
  const reset = () => { presses = 0; };
  window.addEventListener('blur', reset);
  window.addEventListener('keydown', (event: KeyboardEvent) => {
    const editing = document.designMode === 'on' || event.composedPath().some(target =>
      target instanceof HTMLElement && (
        target.isContentEditable || target.matches('input, textarea, select, [role="textbox"], [role="combobox"]')
      )
    );
    if (editing || event.defaultPrevented || event.isComposing || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
      reset();
      return;
    }
    if (event.key === 'Escape') panel?.hide();
    if (event.key.toLowerCase() !== 'c') {
      reset();
      return;
    }
    const now = performance.now();
    presses = now - lastPress <= 800 ? presses + 1 : 1;
    lastPress = now;
    if (presses === CONSTRAINT_PRESSES) {
      reset();
      if (isPageOwner()) void open().then(opened => opened.toggle());
      else panel?.hide();
    }
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initConstraintShortcut, { once: true });
  } else {
    initConstraintShortcut();
  }
}
