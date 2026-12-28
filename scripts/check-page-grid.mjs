import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { build } from 'esbuild';

export async function checkPageGrid(consumer) {
  const prefix = '@0001-labs/design-system-1';
  const entries = ['', '/ds1.js', '/ds1/1-root/scaling', '/ds1/1-root/grid', '/ds1/1-root/device', '/ds1/4-page/app-scale', '/ds1/4-page/ds-app', '/ds1/2-core/ds-button'];
  const bundle = (path, options) => build({
    absWorkingDir: consumer, bundle: true, write: false, outdir: 'page',
    stdin: { contents: `export * from "${prefix}${path}"`, resolveDir: consumer },
    ...options,
  });
  for (const path of entries) {
    const { outputFiles } = await bundle(path, { format: 'esm', splitting: true, external: ['lit', 'lit/*', '@lit-labs/signals'] });
    const entry = outputFiles.find(file => file.path.endsWith('/stdin.js')).text;
    const chunks = new Map(outputFiles.map(file => [file.path.split('/').pop(), file.text]));
    const startup = new Set();
    function follow(code) {
      if (startup.has(code)) return;
      startup.add(code);
      for (const [, name] of code.matchAll(/(?:from\s*|import\s*)["']\.\/([^"']+\.js)["']/g)) follow(chunks.get(name));
    }
    follow(entry);
    for (const marker of ['data-desktop-aligned', 'data-ds-grid-ready']) {
      assert.ok([...startup].some(source => source.includes(marker)), `${prefix}${path} must start scaling and the grid together`);
    }
  }

  class Element {
    attributes = new Set();
    values = new Map();
    style = {
      setProperty: (key, value) => this.values.set(key, value),
      getPropertyValue: key => this.values.get(key) ?? '',
      removeProperty: key => this.values.delete(key),
    };
    setAttribute(key) { this.attributes.add(key); }
    hasAttribute(key) { return this.attributes.has(key); }
    toggleAttribute(key, on) { if (on) this.attributes.add(key); else this.attributes.delete(key); }
    attachShadow() { return { querySelector: () => new Element() }; }
  }
  const root = Object.assign(new Element(), { clientWidth: 1447, clientHeight: 900, classList: { toggle() {} } });
  const overlays = [];
  const document = Object.assign(new EventTarget(), {
    documentElement: root, readyState: 'loading', createTreeWalker: () => ({}), createElement: () => new Element(), querySelectorAll: () => [],
  });
  const window = Object.assign(new EventTarget(), { location: { search: '' }, matchMedia: () => new EventTarget(), scrollX: 0, scrollY: 0 });
  Object.assign(root, { ownerDocument: Object.assign(document, { defaultView: window }) });
  const navigator = { userAgent: 'Desktop' };
  class Observer { observe() {} disconnect() {} }
  const context = { document, window, navigator, HTMLElement: Element, CustomEvent, URLSearchParams, performance, ResizeObserver: Observer, MutationObserver: Observer };
  const runtime = async path => {
    const result = await bundle(path, { format: 'iife', globalName: 'api', define: { 'import.meta.env': '{}' } });
    return runInNewContext(result.outputFiles[0].text + '\napi', context);
  };
  const { getSquareSize, setSquareSize, squareSizes, startScaling } = await runtime('/ds1/1-root/scaling');
  const scale = () => Number(root.values.get('--ds-sf'));
  const aligned = (width, columns) => {
    assert.ok(root.hasAttribute('data-desktop-aligned'));
    assert.equal(Number(root.values.get('--ds-grid-columns')), columns);
    assert.equal(scale(), width / (columns * 20));
    const rows = Math.floor(900 / (20 * scale()));
    assert.equal(Number(root.values.get('--ds-grid-rows')), rows);
    assert.ok(Math.abs(parseFloat(root.values.get('--ds-grid-bottom')) - (900 - rows * 20 * scale())) < 0.001);
  };
  aligned(1447, 72);
  document.body = { appendChild(element) { element.isConnected = true; overlays.push(element); } };
  document.dispatchEvent(new Event('DOMContentLoaded'));
  const press = (key, target = root) => window.dispatchEvent(Object.assign(new Event('keydown'), { key, composedPath: () => [target] }));
  const five = target => { for (let i = 0; i < 5; i++) press('g', target); };
  root.matches = () => false;
  const visible = async on => {
    await new Promise(setImmediate);
    assert.ok(overlays.length <= 1);
    assert.equal(overlays.some(overlay => !overlay.hidden), on);
    assert.equal(root.hasAttribute('data-ds-grid-visible'), on);
  };
  five(Object.assign(new Element(), { matches: () => true }));
  await visible(false);
  assert.equal(overlays.length, 0, 'The overlay waits for the first toggle');
  for (let i = 0; i < 4; i++) press('g');
  await visible(false);
  press('G');
  await visible(true);
  const { startAppScale } = await runtime('/ds1/4-page/app-scale');
  startAppScale();
  const device = await runtime('/ds1/1-root/device');
  device.setScalingConfig({ mode: 'fixed', snap: 'pixel', desktop: undefined });
  aligned(1447, 72);
  startScaling({ mode: 'fixed', snap: 'pixel' })();
  root.clientWidth = 1453;
  window.dispatchEvent(new Event('resize'));
  aligned(1453, 73);
  assert.equal(device.getScalingFactor(), scale());
  await visible(true);
  five();
  await visible(false);
  five();
  await visible(true);
  press('Escape');
  await visible(false);
  const surface = Object.assign(new Element(), { clientWidth: 375 });
  const stop = startScaling({ surface });
  assert.equal(surface.values.get('--ds-sf'), '1.339');
  aligned(1453, 73);
  stop();
  root.clientWidth = 390;
  navigator.userAgent = 'Mobile';
  window.dispatchEvent(new Event('orientationchange'));
  assert.equal(scale(), 1.393);
  assert.ok(root.hasAttribute('data-mobile') && !root.hasAttribute('data-desktop-aligned'));
  assert.ok(!root.values.has('--ds-grid-columns'));
  for (const [size, factor] of [[16, 1.083], [24, 1.625], [28, 1.95], [20, 1.393]]) {
    setSquareSize(size);
    assert.equal(scale(), factor, `A ${size}px square on a 390px phone`);
  }
  navigator.userAgent = 'Desktop';
  window.dispatchEvent(new Event('resize'));
  aligned(390, 20);
  root.clientWidth = 1440;
  for (const [size, columns] of [[16, 90], [24, 60], [28, 51], [20, 72]]) {
    assert.ok(squareSizes.includes(size));
    setSquareSize(size);
    assert.equal(getSquareSize(), size);
    aligned(1440, columns);
  }
  setSquareSize(22);
  assert.equal(getSquareSize(), 20, 'Only the offered sizes are taken');
  console.log('Page grid checked across package entries, first load, five-G toggles, resize, phone and surface.');
}
