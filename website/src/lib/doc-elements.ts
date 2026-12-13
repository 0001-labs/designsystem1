import { loadComponent } from '../../../ds1/autoload';

const extensions = import.meta.glob('../../../ds1/extensions/applike/{2-core,3-unit,4-page}/ds-*.ts');
const appLike = new Map(
  Object.entries(extensions).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1, -3), load]),
);

export function loadComponents(names: Iterable<string>) {
  const pending = new Set<Promise<unknown>>();
  for (const name of names) {
    const load = appLike.get(name);
    const request = load && !customElements.get(name) ? load() : loadComponent(name);
    if (request) pending.add(request);
  }
  return Promise.all(pending);
}

export function loadDocElements(root: ParentNode) {
  return loadComponents(new Set(Array.from(root.querySelectorAll(':not(:defined)'), node => node.localName)));
}
