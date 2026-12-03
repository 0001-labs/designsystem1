import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vite-plus/test';

const repo = fileURLToPath(new URL('..', import.meta.url));
const source = (path: string) => resolve(repo, 'ds1', path);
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
  walk(source(entry));
  return [...seen].map((file) => relative(resolve(repo, 'ds1'), file)).sort();
}

test('a plain ds-button imports neither the language system nor the split button', () => {
  const modules = closure('2-core/ds-button.ts');
  expect(modules).toContain('2-core/ds-text.ts');
  expect(modules).not.toContain('1-root/i18n.ts');
  expect(modules).not.toContain('2-core/button-split.ts');
  expect(modules).not.toContain('2-core/ds-icon.ts');
});

test('a plain ds-text imports no language system', () => {
  expect(closure('2-core/ds-text.ts')).not.toContain('1-root/i18n.ts');
});

test('the split segments and the words load through dynamic imports', () => {
  expect(readFileSync(source('2-core/ds-button.ts'), 'utf8')).toMatch(/import\("\.\/button-split"\)/);
  expect(readFileSync(source('2-core/ds-text.ts'), 'utf8')).toMatch(/import\("\.\.\/1-root\/i18n"\)/);
});

test('components that only look up words leave the language system out until a page asks for it', () => {
  for (const entry of ['2-core/ds-message.ts', '2-core/ds-tooltip.ts', '2-core/ds-input.ts', '2-core/ds-empty.ts', '3-unit/ds-table.ts', '3-unit/ds-table-of-contents.ts', '4-page/ds-app.ts', '4-page/ds-page.ts', '4-page/ds-header.ts']) {
    expect(closure(entry), entry).not.toContain('1-root/i18n.ts');
  }
  expect(readFileSync(source('1-root/words.ts'), 'utf8')).toMatch(/import\("\.\/i18n"\)/);
});
