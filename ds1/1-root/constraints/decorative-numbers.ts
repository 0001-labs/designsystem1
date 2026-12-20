import type { Finding } from './constraints';
import { composedChildren } from './word-wrap';
import { numberedContent, numberedLabel, numberingMessage } from './numbering.js';

const heading = 'h1,h2,h3,h4,h5,h6,[role="heading"],ds-text[size="heading"],ds-text[size="display"]';
const label = 'span,small,strong,b,i,em,div,p,dt,li,ol,a,button,label,figcaption,header,footer,ds-text,ds-tag,ds-button,ds-card,section,article';
const skip = 'script,style,template,noscript,pre,code,kbd,samp,time,data,output,input,textarea,select,table,[contenteditable]:not([contenteditable="false"]),[role="grid"],[role="timer"],[role="spinbutton"],ds-calendar,ds-number,ds-table,ds-progress';

export function numberLabels(root: ParentNode) {
  const labels: { element: Element; numbered: boolean }[] = [];
  function visit(node: Node, inHeading: boolean) {
    if (node.nodeType !== 1) {
      for (const child of composedChildren(node)) visit(child, inHeading);
      return;
    }
    const element = node as Element;
    if (element.matches(skip)) return;
    const view = element.ownerDocument.defaultView!;
    const style = view.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return;
    const title = inHeading || element.matches(heading);
    const nodes = composedChildren(element);
    if (title || element.localName === 'slot' || element.matches(label)) {
      const first = nodes.find(child => child.nodeType === 1 || child.nodeValue?.trim());
      const text = first?.nodeType === 3 ? first.nodeValue!.trim() : '';
      const generated = (element.localName === 'ol' && style.listStyleType === 'decimal-leading-zero') || ['::before', '::after'].some(pseudo => {
        const part = view.getComputedStyle(element, pseudo);
        return part.display !== 'none' && part.visibility !== 'hidden' && part.opacity !== '0' && numberedContent(part.content, title);
      });
      if (text || generated) labels.push({ element, numbered: generated || numberedLabel(text, title) });
    }
    for (const child of nodes) if (child.nodeType === 1) visit(child, title);
  }
  visit(root as Node, false);
  return labels;
}

export function inspectDecorativeNumbers(root: ParentNode): Finding[] {
  return numberLabels(root).filter(label => label.numbered).map(({ element }) => ({ element, message: numberingMessage }));
}
