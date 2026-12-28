import type { Finding } from './constraints';

const NOT_PROSE = 'script,style,template,noscript,svg,math,pre,code,kbd,samp,textarea,select';
const LETTERS = '\\p{Script=Latin}\\p{Script=Greek}\\p{Script=Cyrillic}\\p{Script=Arabic}\\p{Script=Hebrew}\\p{M}\\p{Nd}\\u00ad';
const WORD = new RegExp(`[${LETTERS}]+(?:['’][${LETTERS}]+)*`, 'gu');
const ADDRESS = /(?:[a-z][a-z\d+.-]*:\/\/|www\.)\S+|(?:[\p{L}\p{N}._%+-]+@)?(?:[\p{L}\p{N}-]+\.)+[a-z]{2,}(?![\p{L}\p{N}])(?:[/?#:]\S*)?/gu;

type TextRun = { element: Element; text: string; parts: { node: Text; start: number }[] };

const styleOf = (element: Element) => element.ownerDocument.defaultView!.getComputedStyle(element);

export function composedChildren(node: Node): Node[] {
  if (node.nodeType === 1) {
    const element = node as Element;
    if (element.localName === 'slot') {
      const assigned = (element as HTMLSlotElement).assignedNodes({ flatten: true });
      if (assigned.length) return assigned;
    }
    if (element.shadowRoot) return Array.from(element.shadowRoot.childNodes);
  }
  return Array.from(node.childNodes);
}

function clippedAway(element: Element, style: CSSStyleDeclaration) {
  if (!/hidden|clip/.test(`${style.overflowX} ${style.overflowY}`)) return false;
  const box = element.getBoundingClientRect();
  return box.width <= 1 || box.height <= 1;
}

export function textRuns(root: ParentNode): TextRun[] {
  const runs: TextRun[] = [];
  let run: TextRun | undefined;
  function end() {
    if (run && run.text.search(WORD) >= 0) runs.push(run);
    run = undefined;
  }
  function visit(node: Node, block: Element) {
    if (node.nodeType === 3) {
      run ??= { element: block, text: '', parts: [] };
      run.parts.push({ node: node as Text, start: run.text.length });
      run.text += node.nodeValue ?? '';
      return;
    }
    if (node.nodeType !== 1) {
      for (const child of composedChildren(node)) visit(child, block);
      return;
    }
    const element = node as Element;
    if (element.matches(NOT_PROSE) || element.localName === 'br') { end(); return; }
    const style = styleOf(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return;
    const inline = style.display === 'inline' || style.display === 'contents';
    if (!inline) {
      end();
      if (clippedAway(element, style)) return;
    }
    for (const child of composedChildren(element)) visit(child, inline ? block : element);
    if (!inline) end();
  }
  visit(root as Node, (root as Document).documentElement ?? (root as Element));
  end();
  return runs;
}

function sameLine(a: DOMRect, b: DOMRect, vertical: boolean): boolean {
  const shared = vertical ? Math.min(a.right, b.right) - Math.max(a.left, b.left) : Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return shared > Math.min(vertical ? a.width : a.height, vertical ? b.width : b.height) / 2;
}

function crossesLines({ element, parts }: TextRun, start: number, end: number): boolean {
  const vertical = styleOf(element).writingMode.startsWith('vertical');
  let previous: DOMRect | undefined;
  for (const { node, start: offset } of parts) {
    const from = Math.max(start - offset, 0);
    const to = Math.min(end - offset, node.length);
    if (from >= to) continue;
    const range = node.ownerDocument.createRange();
    range.setStart(node, from);
    range.setEnd(node, to);
    for (const box of Array.from(range.getClientRects())) {
      if (!box.width || !box.height) continue;
      if (previous && !sameLine(previous, box, vertical)) return true;
      previous = box;
    }
  }
  return false;
}

export function proseWords(text: string): { word: string; start: number }[] {
  const addresses = Array.from(text.matchAll(ADDRESS), match => [match.index, match.index + match[0].length] as const);
  return Array.from(text.matchAll(WORD), match => ({ word: match[0], start: match.index }))
    .filter(({ start }) => !addresses.some(([from, to]) => start >= from && start < to));
}

export function inspectWordWrap(root: ParentNode): Finding[] {
  return textRuns(root).flatMap(run => {
    if (!crossesLines(run, 0, run.text.length)) return [];
    const broken = proseWords(run.text).find(({ word, start }) => crossesLines(run, start, start + word.length));
    return broken ? [{ element: run.element, message: `“${broken.word.replace(/\u00ad/g, '')}” breaks inside the word; give the text room, use a smaller size, or wrap between words with overflow-wrap: normal.` }] : [];
  });
}
