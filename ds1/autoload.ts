const modules = import.meta.glob(["./2-core/ds-*.ts", "./3-unit/ds-*.ts", "./4-page/ds-*.ts"]);
const SHARED_FILES: Readonly<Record<string, string>> = { "ds-view": "ds-page", "ds-spark": "ds-chart", "ds-bars": "ds-chart", "ds-ratio": "ds-chart", "ds-range": "ds-chart" };

const loaders = new Map<string, () => Promise<unknown>>(
  Object.entries(modules).map(([path, load]) => [path.slice(path.lastIndexOf("/") + 1, -3), load]),
);
const pending = new Map<string, Promise<unknown>>();
const observed = new WeakSet<ParentNode>();

export const autoloadedTags = (): string[] => [...loaders.keys(), ...Object.keys(SHARED_FILES)].sort();

export function loadComponent(tag: string): Promise<unknown> | undefined {
  if (customElements.get(tag)) return undefined;
  const key = SHARED_FILES[tag] ?? tag;
  const load = loaders.get(key);
  if (!load) return undefined;
  let request = pending.get(key);
  if (!request) {
    request = load().finally(() => pending.delete(key));
    pending.set(key, request);
  }
  return request;
}

function scan(roots: Iterable<ParentNode>) {
  const requests = new Set<Promise<unknown>>();
  function add(element: Element) {
    const request = loadComponent(element.localName);
    if (request) requests.add(request);
  }
  for (const root of roots) {
    if (root instanceof Element) add(root);
    root.querySelectorAll(":not(:defined)").forEach(add);
  }
  return Promise.allSettled(requests);
}

export function autoloadComponents(root: Document | Element = document): Promise<unknown> {
  if (!observed.has(root)) {
    new MutationObserver(records => {
      const added = new Set<Element>();
      for (const record of records) for (const node of record.addedNodes) if (node instanceof Element) added.add(node);
      if (added.size) void scan(added);
    }).observe(root, { childList: true, subtree: true });
    observed.add(root);
  }
  return scan([root]);
}
