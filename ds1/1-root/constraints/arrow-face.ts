import type { Finding } from './constraints';

const ARROWS = /[\u{2190}-\u{21FF}\u{27F0}-\u{27FF}\u{2900}-\u{297F}\u{2B00}-\u{2BFF}]/u;
const SKIP = new Set(['script', 'style', 'template', 'noscript', 'canvas']);

type ArrowText = { element: Element; text: string; family: string };

const styleOf = (element: Element, pseudo?: string) => element.ownerDocument.defaultView!.getComputedStyle(element, pseudo);
const firstFace = (family: string) => family.split(',')[0]!.trim().replace(/^["']|["']$/g, '');

export function arrowTexts(root: ParentNode): ArrowText[] {
  const found: ArrowText[] = [];
  const visit = (node: Node, parent: Element | null) => {
    if (node.nodeType === 3) {
      const text = node.nodeValue ?? '';
      const drawn = (node as Text).assignedSlot ?? parent;
      if (drawn && ARROWS.test(text)) found.push({ element: parent!, text, family: styleOf(drawn).fontFamily });
      return;
    }
    let element = parent;
    if (node.nodeType === 1) {
      element = node as Element;
      if (SKIP.has(element.localName)) return;
      const style = styleOf(element);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      for (const pseudo of ['::before', '::after']) {
        const generated = styleOf(element, pseudo);
        if (generated.content.startsWith('"') && ARROWS.test(generated.content)) found.push({ element, text: generated.content, family: generated.fontFamily });
      }
      if (element.localName === 'input' || element.localName === 'textarea') {
        const field = element as HTMLInputElement;
        const text = field.value || field.placeholder;
        if (ARROWS.test(text)) found.push({ element, text, family: style.fontFamily });
      }
      if (element.shadowRoot) visit(element.shadowRoot, element);
    }
    for (const child of Array.from(node.childNodes)) visit(child, element);
  };
  visit(root as Node, (root as Node).nodeType === 1 ? root as Element : null);
  return found;
}

export function inspectArrowFaces(root: ParentNode): Finding[] {
  return arrowTexts(root).flatMap(({ element, text, family }) => {
    const face = firstFace(family);
    if (face === 'Inter Arrows') return [];
    const arrow = text.match(ARROWS)![0];
    return [{ element, message: `“${arrow}” is drawn in ${face || 'the default face'}; start this font stack with "Inter Arrows" so arrows stay in Inter.` }];
  });
}
