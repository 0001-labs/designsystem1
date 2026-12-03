import { readFileSync } from 'node:fs';
import { expect, test } from 'vite-plus/test';

const root = new URL('../ds1/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const components = ['2-core/ds-message', '3-unit/ds-calendar', '3-unit/ds-carousel', '4-page/ds-footer', '4-page/ds-header', '4-page/ds-page', '4-page/ds-app'];

test('the inner control sheet is what scripts/inner-controls.mjs writes from the source sheets (run vp run generate:inner-controls)', async () => {
  const { innerControls, INNER_RULES } = await import('../scripts/inner-controls.mjs');
  expect(INNER_RULES.length).toBeGreaterThan(50);
  expect(read('1-root/inner-controls.css')).toBe(innerControls());
});

test('the seven components draw their inner controls from the small sheet', () => {
  for (const name of components) {
    const source = read(`${name}.ts`);
    expect(source, name).toContain('1-root/inner-controls.css?inline');
    expect(source, name).not.toMatch(/1-root\/(native-)?controls\.css\?inline/);
  }
});
