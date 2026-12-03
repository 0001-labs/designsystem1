const modules = import.meta.glob(["./2-core/ds-*.ts", "./3-unit/ds-*.ts", "./4-page/ds-*.ts", "!./**/*.test.ts"]);
const SHARED_FILES: Readonly<Record<string, string>> = { "ds-spark": "ds-chart", "ds-bars": "ds-chart", "ds-ratio": "ds-chart", "ds-range": "ds-chart" };

const loaders = new Map<string, () => Promise<unknown>>(
  Object.entries(modules).map(([path, load]) => [path.slice(path.lastIndexOf("/") + 1, -3), load]),
);
const asked = new Set<string>();

export const autoloadedTags = (): string[] => [...loaders.keys(), ...Object.keys(SHARED_FILES)].sort();

export function loadComponent(tag: string): Promise<unknown> | undefined {
  if (asked.has(tag) || customElements.get(tag)) return undefined;
  const load = loaders.get(SHARED_FILES[tag] ?? tag);
  if (!load) return undefined;
  asked.add(tag);
  return load().catch((error: unknown) => {
    asked.delete(tag);
    throw error;
  });
}

function scan(root: ParentNode): Promise<unknown>[] {
  const found = [...root.querySelectorAll(":not(:defined)")];
  if (root instanceof Element && !customElements.get(root.localName)) found.push(root);
  return found.flatMap(element => loadComponent(element.localName) ?? []);
}

export function autoloadComponents(root: Document | Element = document): Promise<unknown> {
  const started = scan(root);
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) if (node instanceof Element) scan(node);
  }).observe(root, { childList: true, subtree: true });
  return Promise.allSettled(started);
}
