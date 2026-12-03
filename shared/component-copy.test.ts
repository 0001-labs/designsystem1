import { fileURLToPath } from 'node:url';
import { expect, test } from 'vite-plus/test';
import { componentGraph } from '../scripts/component-graph.mjs';

const ds1 = fileURLToPath(new URL('../ds1', import.meta.url));
const copied = (names: string[], options?: { nativeControls?: boolean }) => [...componentGraph(ds1, names, options).files.keys()];

test('a component copy carries only the sheets its components import', () => {
  const files = copied(['cycle']);
  expect(files).toContain('1-root/component-tokens.css');
  expect(files).toContain('2-core/styles/ds-cycle.css');
  for (const sheet of ['controls', 'native-controls', 'row', 'table', 'progress', 'footer', 'overlay', 'notice']) expect(files).not.toContain(`1-root/${sheet}.css`);
});

test('a component keeps a root sheet it imports itself', () => {
  expect(copied(['page'])).toContain('1-root/overlay.css');
});

test('a copy that asks for native controls gets them', () => {
  const files = copied(['cycle'], { nativeControls: true });
  for (const sheet of ['controls', 'native-controls', 'row', 'table']) expect(files).toContain(`1-root/${sheet}.css`);
});
