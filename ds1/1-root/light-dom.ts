export const isElement = (node: unknown): node is Element => node != null && typeof node === "object" && "nodeType" in node && node.nodeType === 1;
export const isHTMLElement = (node: unknown): node is HTMLElement => isElement(node) && node.namespaceURI === "http://www.w3.org/1999/xhtml";
export const isTag = <K extends keyof HTMLElementTagNameMap>(node: Node, tag: K): node is HTMLElementTagNameMap[K] => isHTMLElement(node) && node.localName === tag;

export class SlotContent {
  private readonly drawn = new Map<string, boolean>();
  private readonly host: Node & { requestUpdate(): void };

  constructor(host: Node & { requestUpdate(): void }) { this.host = host; }

  has(name: string): boolean {
    const filled = hasSlottedContent(this.host, name);
    this.drawn.set(name, filled);
    return filled;
  }

  readonly changed = (): void => {
    for (const [name, filled] of this.drawn) {
      if (hasSlottedContent(this.host, name) !== filled) { this.host.requestUpdate(); return; }
    }
  };
}

export function hasSlottedContent(host: Node, name: string): boolean {
  return [...host.childNodes].some(node => name
    ? isElement(node) && node.getAttribute("slot") === name
    : isElement(node) ? !node.hasAttribute("slot") : node.nodeType === 3 && Boolean(node.textContent?.trim()));
}
