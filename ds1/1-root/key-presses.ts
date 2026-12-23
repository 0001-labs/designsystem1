const GAP = 800;

export type PressShortcut = { presses: number; act: (event: KeyboardEvent) => void; leave: (event: KeyboardEvent) => void };

const shortcuts = new Map<string, PressShortcut>();
let last = "";
let count = 0;
let time = 0;

export const typingIn = (event: KeyboardEvent) => document.designMode === "on" || event.composedPath().some(target =>
  target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select, [role="textbox"], [role="combobox"]')));

function pressed(event: KeyboardEvent): void {
  const key = event.key?.toLowerCase();
  const shortcut = shortcuts.get(key);
  if (key === "escape") for (const { leave } of shortcuts.values()) leave(event);
  if (!shortcut || event.defaultPrevented || event.isComposing || event.repeat || event.metaKey || event.ctrlKey || event.altKey || typingIn(event)) {
    count = 0;
    return;
  }
  const now = performance.now();
  count = key === last && now - time <= GAP ? count + 1 : 1;
  last = key;
  time = now;
  if (count < shortcut.presses) return;
  count = 0;
  shortcut.act(event);
}

export function onPresses(key: string, shortcut: PressShortcut): void {
  if (!shortcuts.size) {
    window.addEventListener("keydown", pressed, { capture: true });
    window.addEventListener("blur", () => { count = 0; });
  }
  shortcuts.set(key, shortcut);
}
