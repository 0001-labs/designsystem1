import type { Finding } from './constraints';

const viewport = 'ds-window,ds-device-bezel,[data-ds-showcase]';
const bars = ['macos', 'macos-compact', 'safari', 'chrome', 'edge', 'chrome-android', 'safari-ios', 'figma', 'claude', 'codex'];
const chrome = bars.map(kind => 'ds-app-chrome[kind="' + kind + '"]').join(',');
const kitDocument = Symbol.for('ds1.viskit.document');
const messages = new Set(['apple-mail', 'instagram', 'linkedin-message', 'instagram-message', 'facebook-message', 'x-post']);

function hasText(element: Element) {
  return Array.from(element.childNodes).some(node => node.nodeType === 3 && node.textContent?.trim());
}

export function showcases(root: ParentNode) {
  const frames = new Set(root.querySelectorAll<Element>(viewport));
  for (const bar of root.querySelectorAll<Element>(chrome)) {
    const host = bar.parentNode;
    if (bar.children.length || hasText(bar)) frames.add(bar);
    if (host?.nodeType === 1 && (host.children.length > 1 || hasText(host as Element))) frames.add(host as Element);
  }
  return [...frames].filter(frame => {
    const child = frame.children[0];
    return frame.localName !== 'ds-device-bezel' || frame.children.length !== 1 || hasText(frame)
      || child?.localName !== 'ds-app-chrome' || !messages.has(child.getAttribute('kind') ?? '');
  });
}

function appAddress(value: string | null) {
  if (!value?.trim() || value.trim().startsWith('#')) return false;
  try {
    const url = new URL(value, 'https://example.org/');
    return /^https?:$/.test(url.protocol) && !/\.(?:avif|gif|jpe?g|png|svg|webp|mp4|mov|webm)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

function application(node: Element, fallback: boolean): boolean {
  if (node.localName === 'iframe') {
    if (!node.hasAttribute('srcdoc')) return appAddress(node.getAttribute('src'));
    const source = (node as HTMLIFrameElement & { [kitDocument]?: string })[kitDocument];
    return !!source && source === node.getAttribute('srcdoc') && node.getAttribute('sandbox') === 'allow-scripts';
  }
  if (node.localName === 'a') return fallback && !node.children.length && !node.hasAttribute('role') && !node.hasAttribute('onclick')
    && !!node.textContent?.trim() && appAddress(node.getAttribute('href'));
  if (node.localName === 'ds-window' || node.localName === 'ds-device-bezel') return true;
  if (!['div', 'section', 'main', 'figure'].includes(node.localName) || node.hasAttribute('role') || node.hasAttribute('onclick')) return false;
  return containsApp(node, false);
}

function containsApp(frame: Element, fallback: boolean): boolean {
  if (hasText(frame)) return false;
  const content = Array.from(frame.children).filter(child =>
    !(child.getAttribute('slot') === 'tool-icon' && ['ds-icon', 'span', 'img', 'svg'].includes(child.localName)) &&
    !(child.localName === 'ds-app-chrome' && !child.children.length && !hasText(child)));
  return content.length === 1 && application(content[0]!, fallback);
}

export function inspectShowcases(root: ParentNode): Finding[] {
  return showcases(root).filter(frame => !containsApp(frame, true)).map(element => ({
    element,
    message: 'Load the app URL in an iframe or use VisKit’s appFrame with the production entry point. Keep presentation controls outside the app.',
  }));
}
