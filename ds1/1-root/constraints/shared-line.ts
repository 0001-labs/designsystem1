import type { Finding } from './constraints';
import { measures } from '../measures';

const CONTROLS = 'ds-switch, ds-button, ds-tag, ds-checkbox, ds-select, ds-input, ds-number, .ds-switch, .ds-button, .ds-checkbox, .ds-radio, .ds-select, .ds-input';
const ROWS = '.ds-table tr, .ds-row, ds-row';
const PRESSABLE = 'a.ds-row, button.ds-row, .ds-row__target';
const WORDS_INSET = 4;

type Piece = { element: Element; box: DOMRect; control: boolean };

const viewOf = (element: Element) => element.ownerDocument.defaultView ?? window;

export function sharedRows(root: ParentNode): HTMLElement[] {
  const within = (scope: ParentNode): HTMLElement[] => [
    ...scope.querySelectorAll<HTMLElement>(ROWS),
    ...Array.from(scope.querySelectorAll('ds-table, ds-sidebar')).flatMap(host => host.shadowRoot ? within(host.shadowRoot) : []),
  ];
  return within(root).filter(row => row.getBoundingClientRect().height > 0 && !row.matches('[stacked], .ds-row--stacked, .gap'));
}

function lineOf(node: Node): DOMRect | undefined {
  if (node.nodeType === Node.TEXT_NODE) {
    if (!node.textContent?.trim()) return undefined;
    const range = node.ownerDocument!.createRange();
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()].filter(line => line.width && line.height);
    return lines.length === 1 ? lines[0] : undefined;
  }
  for (const child of [...((node as Element).shadowRoot?.childNodes ?? []), ...node.childNodes]) {
    if (child.nodeName === 'STYLE') continue;
    const line = lineOf(child);
    if (line) return line;
  }
  return undefined;
}

function pieces(row: Element): Piece[] {
  const holders = row.localName === 'tr' ? [...row.children].flatMap(cell => cell.childElementCount ? [...cell.children] : [cell]) : [...row.children];
  return holders.flatMap(element => {
    const style = viewOf(element).getComputedStyle(element);
    if (style.position === 'absolute' || style.visibility === 'hidden') return [];
    const control = element.matches(CONTROLS);
    const box = control ? element.getBoundingClientRect() : lineOf(element);
    return box?.width && box.height ? [{ element, box, control }] : [];
  });
}

const middle = (box: DOMRect) => (box.top + box.bottom) / 2;

function fillFinding(row: HTMLElement, scale: number): Finding[] {
  const target = row.shadowRoot?.querySelector<HTMLElement>('.target') ?? (row.matches(PRESSABLE) ? row : row.querySelector<HTMLElement>(':scope > .ds-row__target'));
  const words = target && lineOf(row);
  if (!target || !words || viewOf(row).getComputedStyle(target).direction === 'rtl') return [];
  const left = parseFloat(viewOf(row).getComputedStyle(target, '::after').left);
  if (!Number.isFinite(left)) return [];
  const gap = words.left - row.getBoundingClientRect().left - left * scale;
  return gap < WORDS_INSET * scale - 1 ? [{ element: row, message: `The row's fill starts ${Math.round(gap)}px before its words. Leave ${WORDS_INSET}px at each side.` }] : [];
}

export function inspectSharedLines(root: ParentNode): Finding[] {
  return sharedRows(root).flatMap(row => {
    const scale = parseFloat(viewOf(row).getComputedStyle(row).getPropertyValue('--ds-sf')) || 1;
    const box = row.getBoundingClientRect();
    const findings = fillFinding(row, scale);
    const found = pieces(row);
    const words = found.filter(piece => !piece.control);
    const title = words.find(piece => piece.box.height > measures.square * scale);
    if (box.height > (title ? 2 : 1) * measures.square * scale + 2) return findings;
    const line = title ?? words[0];
    for (const { element, box: face, control } of found) {
      if (control && row.localName === 'tr' && face.bottom > box.bottom - 0.5) findings.push({ element, message: 'The control reaches the line under its cell. Keep it inside the cell.' });
      if (line && Math.abs(middle(face) - middle(line.box)) > scale) findings.push({ element, message: `It stands ${Math.abs(middle(face) - middle(line.box)).toFixed(1)}px off the middle of the words beside it.` });
    }
    return findings;
  });
}
