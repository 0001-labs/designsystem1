export function docsThemeFromMessage(data: unknown): 'light' | 'dark' | null {
  if (!data || typeof data !== 'object') return null;
  const message = data as Record<string, unknown>;
  if (message.type !== 'ds1:docs-theme') return null;
  return message.theme === 'light' || message.theme === 'dark' ? message.theme : null;
}

function initializeDocsEmbed() {
  if (window.parent === window || new URLSearchParams(window.location.search).get('embed') !== 'docs') return;

  let parentRoot: HTMLElement;
  try { parentRoot = window.parent.document.documentElement; } catch { return; }
  const root = document.documentElement;
  root.dataset.docsEmbed = '';
  root.setAttribute('data-ds-scaling-managed', '');
  const follow = () => {
    const scale = getComputedStyle(parentRoot).getPropertyValue('--ds-sf').trim() || '1';
    root.style.setProperty('--ds-sf', scale);
    root.toggleAttribute('data-mobile', parentRoot.hasAttribute('data-mobile'));
  };
  follow();
  window.parent.addEventListener('scaling-changed', follow);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) window.parent.removeEventListener('scaling-changed', follow);
  });
  window.addEventListener('resize', follow);

  const applyTheme = (theme: 'light' | 'dark') => {
    root.dataset.docsTheme = theme;
    root.style.colorScheme = theme;
  };

  applyTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    const theme = docsThemeFromMessage(event.data);
    if (theme) applyTheme(theme);
  });
  window.parent.postMessage({ type: 'ds1:docs-ready' }, window.location.origin);
}

initializeDocsEmbed();
