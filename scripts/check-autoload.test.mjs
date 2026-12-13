import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';

test('coalesce component aliases and concurrent scans, retry failures and observe each root once', async () => {
  const result = await build({
    entryPoints: ['ds1/autoload.ts'], format: 'esm', bundle: true, write: false,
    define: { 'import.meta.glob': 'globalThis.modulesForTest' },
  });
  let attempts = 0;
  const observers = [];
  const registered = new Set();
  globalThis.customElements = { get: tag => registered.has(tag) };
  globalThis.Element = class {
    constructor(localName, children = []) { Object.assign(this, { localName, children }); }
    querySelectorAll() { return this.children; }
  };
  globalThis.MutationObserver = class {
    constructor(callback) { observers.push(callback); }
    observe() {}
  };
  globalThis.modulesForTest = () => ({
    './4-page/ds-page.ts': async () => {
      registered.add('ds-view');
      registered.add('ds-page');
    },
    './3-unit/ds-chart.ts': async () => {
      if (++attempts === 1) throw new Error('offline');
      registered.add('ds-bars');
    },
  });
  const { autoloadComponents, loadComponent } = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'));
  const view = loadComponent('ds-view');
  assert.ok(view);
  await view;
  assert.ok(registered.has('ds-view') && registered.has('ds-page'));
  const root = new Element('section', [new Element('ds-bars'), new Element('ds-spark'), new Element('ds-bars')]);
  const pending = loadComponent('ds-chart');
  assert.equal(loadComponent('ds-range'), pending);
  assert.equal(loadComponent('ds-ratio'), pending);
  const scan = autoloadComponents(root);
  await assert.rejects(pending, /offline/);
  assert.deepEqual((await scan).map(entry => entry.status), ['rejected']);
  assert.equal(attempts, 1);
  const next = autoloadComponents(root);
  assert.equal(observers.length, 1);
  observers[0]([{ addedNodes: root.children }]);
  await next;
  assert.equal(attempts, 2);
  assert.equal(loadComponent('ds-bars'), undefined);
  assert.equal(loadComponent('ds-unknown'), undefined);
});
