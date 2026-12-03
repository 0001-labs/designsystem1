import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { CHOICE_HOSTS, boxedFieldSelectors } from '../ds1/1-root/constraints/field-focus';

const ds1 = join(import.meta.dirname, '..', 'ds1');
const cssFiles = (folder: string): string[] => readdirSync(folder).flatMap(name => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? (name === 'node_modules' ? [] : cssFiles(path)) : name.endsWith('.css') && !CHOICE_HOSTS.some(host => name === `${host}.css`) ? [path] : [];
});
const declaration = (body: string, property: string) => [...body.matchAll(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'g'))].at(-1)?.[1]?.replace(/!important/, '').trim() ?? '';

describe('field.focus-line', () => {
  it('a focused field shows its own line, never an outline or ring', () => {
    const boxed = cssFiles(ds1).flatMap(file => [...readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selector, body]) =>
      boxedFieldSelectors(selector!, declaration(body!, 'outline(?:-style)?'), declaration(body!, 'box-shadow')).map(each => `${relative(ds1, file)}: ${each}`)));
    expect(boxed).toEqual([]);
  });

  it('tells a ring from a line', () => {
    expect(boxedFieldSelectors('input:focus-visible', '2px solid black', '')).toEqual(['input:focus-visible']);
    expect(boxedFieldSelectors('.ds-input:focus', '', '0 0 0 2px red')).toEqual(['.ds-input:focus']);
    expect(boxedFieldSelectors(':host :is(input, textarea):focus', 'none', 'inset 0 -1px 0 black')).toEqual([]);
    expect(boxedFieldSelectors('::slotted(select:focus-visible)', 'none', 'inset 0 0 0 1px black')).toEqual([]);
    expect(boxedFieldSelectors('.ds-checkbox:focus-visible', '2px solid blue', '')).toEqual([]);
  });
});
