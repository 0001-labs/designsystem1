const modules = import.meta.glob(['../../../ds1/{2-core,3-unit,4-page}/ds-*.ts', '../../../ds1/extensions/applike/{2-core,3-unit,4-page}/ds-*.ts']);
const registrations = new Map(
  Object.entries(modules).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1, -3), load]),
);
for (const alias of ['ds-spark', 'ds-bars', 'ds-ratio', 'ds-range']) {
  registrations.set(alias, registrations.get('ds-chart')!);
}

export function loadDocElements(root: ParentNode) {
  const pending = new Set<() => Promise<unknown>>();
  for (const { localName } of root.querySelectorAll('*')) {
    const load = registrations.get(localName);
    if (load && !customElements.get(localName)) pending.add(load);
  }
  return Promise.all([...pending].map(load => load()));
}
