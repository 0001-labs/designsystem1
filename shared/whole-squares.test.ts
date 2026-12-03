import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vite-plus/test';
import { wholeSquares } from '../ds1/1-root/whole-squares';

const sheet = (name: string) => readFileSync(new URL(`../ds1/2-core/styles/${name}`, import.meta.url), 'utf8');

test('a width rounds up to whole squares', () => {
  expect(wholeSquares(35.4, 20)).toBe(2);
  expect(wholeSquares(40, 20)).toBe(2);
  expect(wholeSquares(40.01, 20)).toBe(2);
  expect(wholeSquares(40.5, 20)).toBe(3);
  expect(wholeSquares(52.17, 17.39)).toBe(3);
});

test('a button without calc-size stands on its measured squares', () => {
  expect(sheet('ds-button.css')).toContain('min-width: var(--_ds-hug, max-content);');
  expect(sheet('ds-button-host.css')).toContain('var(--ds-button-min-width, var(--_ds-hug, max-content))');
});

test('a slotted button centres its label in the rounded width', () => {
  const selector = ':host([control="slotted"]:not([icon]):not([split]):not([menu-item]):not([role="option"]):not([role^="menuitem"])) ::slotted(:is(button, a))';
  const rule = sheet('ds-button-host.css').split(selector)[1]?.split('}')[0];
  expect(rule).toContain('justify-content: var(--ds-button-align, center) !important;');
});

test('every calc-size stands inside @supports, so a browser without it keeps the max-content width', () => {
  const root = new URL('../ds1/', import.meta.url);
  const sheets = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.css'));
  const guard = /@supports \(width: calc-size\(max-content, round\(up, size, 20px\)\)\) \{(?:[^{}]|\{[^{}]*\})*\}/g;
  expect(sheets.length).toBeGreaterThan(0);
  const unguarded = sheets.filter(name => readFileSync(new URL(name, root), 'utf8').replace(guard, '').includes('calc-size('));
  expect(unguarded, 'Put calc-size under @supports after a rule with a max-content width.').toEqual([]);
  for (const name of ['native-controls.css', 'progress.css']) {
    expect(readFileSync(new URL(`1-root/${name}`, root), 'utf8')).toContain('width: max-content;');
  }
});
