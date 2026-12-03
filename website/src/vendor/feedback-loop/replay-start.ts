/** A public page reports its visit now; its full snapshot waits for interest or a longer read. */
export const VISITOR_WAIT_MS = 15_000;

/** Wheel and touch count; scroll events do not, because carousels and restoration move the page too. */
export const ENGAGEMENT_SIGNALS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** Remember interest while replay stays deferred for the visit's first report. */
export function watchEngagement(mark: () => void): () => void {
  for (const signal of ENGAGEMENT_SIGNALS) window.addEventListener(signal, mark, { capture: true, passive: true });
  return () => {
    for (const signal of ENGAGEMENT_SIGNALS) window.removeEventListener(signal, mark, true);
  };
}

/** Whether the visitor scrolled the page themselves, which scroll events alone cannot name. */
export function pageScrolled(): boolean {
  return window.scrollY > 0 || (document.documentElement?.scrollTop ?? 0) > 0;
}

/** Start once, at idle after interaction or the bounded quiet read; returns cancellation. */
export function whenVisitorActs(run: () => void, options?: { engaged?: boolean }): () => void {
  let stopped = false;
  let idle: number | undefined;
  let fallback: ReturnType<typeof setTimeout> | undefined;
  const startedY = window.scrollY || document.documentElement?.scrollTop || 0;
  const scrollY = () => window.scrollY || document.documentElement?.scrollTop || 0;
  const remove = () => {
    clearTimeout(wait);
    for (const signal of ENGAGEMENT_SIGNALS) window.removeEventListener(signal, go, true);
    window.removeEventListener('scroll', onScroll, true);
  };
  const begin = () => { if (!stopped) run(); };
  const go = () => {
    remove();
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(begin, { timeout: 2000 });
    else fallback = setTimeout(begin, 200);
  };
  const onScroll = () => { if (scrollY() > startedY) go(); };
  const wait = setTimeout(go, VISITOR_WAIT_MS);
  for (const signal of ENGAGEMENT_SIGNALS) window.addEventListener(signal, go, { capture: true, passive: true });
  window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  if (options?.engaged) queueMicrotask(go);
  return () => {
    stopped = true;
    remove();
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (fallback !== undefined) clearTimeout(fallback);
  };
}