// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { expect, test } from 'vite-plus/test';

const repo = process.cwd();
const STATIC = /(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s*)?["']([^"']+)["']/g;

function closure(entry: string): string[] {
  const seen = new Set<string>();
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(STATIC)) {
      if (!specifier.startsWith('.')) continue;
      const target = resolve(dirname(file), specifier.replace(/\?inline$/, ''));
      const ts = existsSync(target + '.ts') ? target + '.ts' : target;
      if (ts.endsWith('.ts') && existsSync(ts)) walk(ts);
    }
  };
  walk(resolve(repo, 'ds1', entry));
  return [...seen].map(file => file.slice(resolve(repo, 'ds1').length + 1));
}

test('the CDN entry loads no component up front', () => {
  expect(closure('cdn.ts').filter(file => /^(2-core|3-unit|4-page)\/ds-/.test(file))).toEqual([]);
});

test('every component the index exports can be loaded by its tag', async () => {
  const { autoloadedTags } = await import('../ds1/autoload');
  const tags = autoloadedTags();
  const index = readFileSync(resolve(repo, 'ds1/index.ts'), 'utf8');
  for (const [, file] of index.matchAll(/from "\.\/(?:2-core|3-unit|4-page)\/(ds-[a-z-]+)"/g)) expect(tags, file).toContain(file);
});

test('a page loads the components it uses, including ones added later', async () => {
  const { autoloadComponents } = await import('../ds1/autoload');
  document.body.innerHTML = '<ds-tag>New</ds-tag>';
  await autoloadComponents();
  expect(customElements.get('ds-tag')).toBeTruthy();
  expect(customElements.get('ds-calendar')).toBeUndefined();
  document.body.insertAdjacentHTML('beforeend', '<ds-swatch></ds-swatch>');
  await new Promise(resolve => setTimeout(resolve, 50));
  await customElements.whenDefined('ds-swatch');
  expect(customElements.get('ds-swatch')).toBeTruthy();
});
