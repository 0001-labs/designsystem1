import { PLAY_FILES } from './play-example';

const shell = /^([\s\S]*?<body>)([\s\S]*)(<\/body>\s*<\/html>\s*)$/i;
const scripts = (html: string) => html.match(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi) ?? [];
const examples = new Set(PLAY_FILES.map(file => scripts(file.content).join('\n')));

function updateOne(live: Node, before: Node, after: Node): boolean {
  if ((before.nodeType !== Node.DOCUMENT_FRAGMENT_NODE && live.nodeName !== before.nodeName) || before.nodeName !== after.nodeName) return false;
  if (after.nodeType === Node.TEXT_NODE) {
    if (live.nodeValue !== before.nodeValue) return false;
    live.nodeValue = after.nodeValue;
    return true;
  }
  if (before.childNodes.length !== after.childNodes.length) return false;
  let changed = -1;
  for (let i = 0; i < after.childNodes.length; i++) {
    if (before.childNodes[i].isEqualNode(after.childNodes[i])) continue;
    if (changed !== -1) return false;
    changed = i;
  }
  if (after.nodeType === Node.ELEMENT_NODE && !before.cloneNode().isEqualNode(after.cloneNode())) {
    if (changed !== -1) return false;
    const current = live as Element, old = before as Element, next = after as Element;
    for (const attr of old.attributes) if (!next.hasAttribute(attr.name)) current.removeAttribute(attr.name);
    for (const attr of next.attributes) if (old.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value);
    return true;
  }
  return changed !== -1 && !!live.childNodes[changed] &&
    updateOne(live.childNodes[changed], before.childNodes[changed], after.childNodes[changed]);
}

export function updatePreview(page: Document, before: string, after: string): boolean {
  const old = shell.exec(before), next = shell.exec(after);
  if (!old || !next || old[1] !== next[1] || old[3] !== next[3]) return false;
  const code = scripts(after).join('\n');
  if (!examples.has(code) || code !== scripts(before).join('\n')) return false;
  const parse = (body: string) => {
    const template = page.createElement('template');
    template.innerHTML = body;
    return template.content;
  };
  const source = parse(old[2]), target = parse(next[2]);
  if (target.querySelectorAll('script').length !== source.querySelectorAll('script').length) return false;
  if (source.isEqualNode(target)) return true;
  if (updateOne(page.body, source, target)) return true;
  if (target.querySelector('script')) return false;
  page.body.replaceChildren(target);
  return true;
}
