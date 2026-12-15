import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const output = new URL('../dist/app/', import.meta.url);
const entries = [
  { name: 'app shell', file: 'index.html', bytes: 170_000, requests: 8 },
];

for (const entry of entries) {
  const page = readFileSync(new URL(entry.file, output), 'utf8');
  const files = new Set(Array.from(page.matchAll(/(?:src|href)="\/app\/(assets\/[^"]+\.(?:js|css))"/g), match => match[1]));
  const bytes = [...files].reduce((total, name) => total + gzipSync(readFileSync(new URL(name, output))).length, 0);
  const startup = [...files].filter(name => name.endsWith('.js')).map(name => readFileSync(new URL(name, output), 'utf8'));
  for (const marker of ['data-desktop-aligned', 'data-ds-grid-ready']) {
    if (!startup.some(source => source.includes(marker))) throw new Error(`${entry.name} is missing ${marker} at startup`);
  }
  console.log(`${entry.name}: ${files.size} startup assets, ${bytes} gzip bytes`);
  if (!files.size || files.size > entry.requests || bytes > entry.bytes) {
    throw new Error(`${entry.name} must stay within ${entry.requests} startup assets and ${entry.bytes} gzip bytes`);
  }
  const script = page.match(/<script[^>]+src="\/app\/(assets\/[^"]+\.js)"/)?.[1];
  assert.ok(script);
  await checkScaleBeforeFirstMeasurement(new URL(script, output));
}

async function checkScaleBeforeFirstMeasurement(script) {
  const measured = new Error('first measurement');
  const values = new Map();
  const set = (key, value) => values.set(key, value);
  const root = {
    dataset: {}, style: { setProperty: set }, setAttribute: set, toggleAttribute: set,
    hasAttribute(key) {
      if (key === 'data-ds-scaling-managed') throw measured;
      return values.has(key);
    },
  };
  const parent = Object.assign(new EventTarget(), { document: { documentElement: { hasAttribute: () => true } }, postMessage() {} });
  globalThis.window = Object.assign(new EventTarget(), { parent, location: { search: '?embed=docs' }, matchMedia: () => ({ matches: false }) });
  globalThis.document = { documentElement: root, createElement: () => ({ relList: { supports: () => true } }) };
  globalThis.getComputedStyle = () => ({ getPropertyValue: key => key === '--ds-sf' ? '1.393' : '' });
  await assert.rejects(import(script.href), error => error === measured);
  assert.ok(values.has('data-ds-scaling-managed'));
  assert.equal(values.get('--ds-sf'), '1.393');
  assert.equal(values.get('data-mobile'), true);
}
