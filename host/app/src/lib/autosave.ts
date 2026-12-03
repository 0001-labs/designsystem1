export const AUTOSAVE_DEBOUNCE_MS = 1200;

export const AUTOSAVE_MAX_WAIT_MS = 8000;

export function backoffMs(attempt: number): number {
  return Math.min(30_000, 1000 * 2 ** Math.max(0, attempt - 1));
}
