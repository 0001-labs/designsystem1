export function onChoice(host: Element | null, choose: (value: string) => void): void {
  host?.addEventListener('change', event => {
    if (event.target === host) choose((event as CustomEvent<{ value: string }>).detail.value);
  });
}

export function whenNearby<T extends Element>(selector: string, load: (target: T) => void, ahead = '160px'): void {
  const nearby = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      load(target as T);
    }
  }, { rootMargin: ahead });
  for (const element of document.querySelectorAll(selector)) nearby.observe(element);
}

const frames = new Set<HTMLIFrameElement>();

function shareTheme() {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  function send(target?: HTMLIFrameElement) {
    const selected = root.dataset.theme;
    const dark = selected === 'dark' || (selected !== 'light' && (root.classList.contains('dark-theme') || (!root.classList.contains('light-theme') && system.matches)));
    const scale = parseFloat(getComputedStyle(root).getPropertyValue('--ds-sf')) || 1;
    for (const frame of target ? [target] : frames) {
      const theme = frame.closest('ds-window[appearance]')?.getAttribute('appearance') || (dark ? 'dark' : 'light');
      frame.contentWindow?.postMessage({ type: 'ds1-example-theme', theme, scale }, location.origin);
    }
  }
  let pending = false;
  const refresh = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; send(); });
  };
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.data?.type !== 'ds1-example-ready') return;
    for (const frame of frames) if (event.source === frame.contentWindow) send(frame);
  });
  new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  system.addEventListener('change', refresh);
  window.addEventListener('scaling-changed', refresh);
  window.addEventListener('resize', refresh);
  return send;
}

let sendTheme: ReturnType<typeof shareTheme>;
export function followPageTheme(frame: HTMLIFrameElement): void {
  if (frames.has(frame)) return;
  sendTheme ??= shareTheme();
  frames.add(frame);
  const update = () => sendTheme(frame);
  frame.addEventListener('load', update);
  if (frame.contentDocument?.readyState === 'complete' && frame.contentDocument.URL !== 'about:blank') update();
}

const roundingPixel = 1;

export function fitFrame(frame: HTMLIFrameElement): void {
  frame.setAttribute("scrolling", "no");
  const fit = () => {
    const doc = frame.contentDocument;
    if (!doc?.documentElement) return;
    const unit = 20 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ds-sf")) || 1);
    const height = frame.dataset.fit === "content" ? (doc.body?.scrollHeight ?? 0) : Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0);
    if (height) frame.style.height = `${Math.ceil((height - roundingPixel) / unit) * unit}px`;
  };
  const watch = () => {
    fit();
    if (frame.contentDocument?.body) new ResizeObserver(fit).observe(frame.contentDocument.body);
  };
  frame.addEventListener("load", watch);
  if (frame.contentDocument?.readyState === "complete" && frame.contentDocument.URL !== "about:blank") watch();
}
