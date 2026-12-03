const guide = /^\/(?:$|(?:1-root|2-core|3-unit|4-page|start-here|advanced|getting-started|colours|email|visual-kit)\/)/;

export function prefetchDocLinks() {
  const warmed = new Set<string>();
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const linkIn = (event: Event) => event.composedPath().find(node => node instanceof HTMLAnchorElement);
  const warm = (anchor: HTMLAnchorElement | undefined) => {
    if (warmed.size >= 4 || connection?.saveData) return;
    if (!anchor || anchor.target || anchor.download) return;
    const url = new URL(anchor.href);
    if (url.origin !== location.origin || url.search || url.pathname === location.pathname || !guide.test(url.pathname)) return;
    url.hash = '';
    if (warmed.has(url.href)) return;
    warmed.add(url.href);
    if (HTMLScriptElement.supports?.('speculationrules')) {
      const rules = document.createElement('script');
      rules.type = 'speculationrules';
      rules.textContent = JSON.stringify({ prefetch: [{ urls: [url.href] }] });
      document.head.append(rules);
    } else {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url.href;
      document.head.append(link);
    }
  };
  let hover: ReturnType<typeof setTimeout>;
  document.addEventListener('pointerover', event => {
    clearTimeout(hover);
    const anchor = linkIn(event);
    if (anchor) hover = setTimeout(() => warm(anchor), 80);
  }, { passive: true });
  document.addEventListener('pointerout', () => clearTimeout(hover), { passive: true });
  document.addEventListener('focusin', event => warm(linkIn(event)));
  document.addEventListener('pointerdown', event => warm(linkIn(event)), { passive: true });
  document.addEventListener('ds-page-drawer', async event => {
    if (!(event as CustomEvent<{ open: boolean }>).detail.open) return;
    const sidebar = document.querySelector('ds-sidebar#docs-navigation');
    await sidebar?.updateComplete;
    const links = Array.from(sidebar?.shadowRoot?.querySelectorAll<HTMLAnchorElement>('a[data-item]') ?? []);
    const current = links.findIndex(link => link.getAttribute('aria-current') === 'page');
    if (current < 0) return;
    warm(links[current + 1]);
    warm(links[current - 1]);
  });
}
