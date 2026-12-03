import { readFileSync } from 'node:fs';
import { expect, test } from 'vite-plus/test';
import { dark, families, palette, paletteSheet, pastel, dim, renamed, scale, steps, toOklch, tokenName } from '../ds1/1-root/palette';

const sheet = readFileSync(new URL('../ds1/1-root/palette.css', import.meta.url), 'utf8');
const tokens = new Map([...sheet.matchAll(/^\s*(--ds-palette-[a-z0-9-]+): (.+);$/gm)].map(([, name, value]) => [name, value]));
const resolve = (value: string): string => {
  const alias = /^var\((--ds-palette-[a-z0-9-]+)\)$/.exec(value);
  return alias ? resolve(tokens.get(alias[1])!) : value;
};

const before: [string, string][] = [
  ['Tuned red', '#ff5f5f'], ['Signal red', '#ff4438'], ['Red for blood', '#de0331'], ['Dark red variant', '#c50124'],
  ['Orange', '#fec20d'], ['Old gold', '#b69e55'], ['Sand', '#dbc88f'], ['Drip yellow', '#fde70c'], ['Yellow', '#eaff00'],
  ['Every green', '#979441'], ['Chartreuse', '#ccff4d'], ['Apple green', '#99ff73'], ['Metal green', '#026d5b'],
  ['Hysteric blue', '#69d8fb'], ['Winning blue', '#0275fa'], ['Sharp blue', '#594dff'], ['Purple', '#e63aaf'], ['Pink', '#f5aad1'],
  ['White', '#ffffff'], ['Egg', '#f9f6ef'], ['Light grey', '#e8e8e8'], ['Darker grey', '#797979'],
  ['Stealth', '#554455'], ['Slate dark', '#3c3c3c'], ['Ink', '#2c2c2b'], ['Black', '#2a2a2a'], ['Slate', '#1e1e1e'],
];

test('every colour is named with one word', () => {
  for (const colour of palette()) expect(colour.name).toMatch(/^[A-Z][a-z]+$/);
});

test('each family keeps its trademark colours exactly on their steps and darkens step by step', () => {
  for (const family of families) {
    const tones = scale(family);
    for (const [step, hex] of Object.entries(family.tones)) expect(tones[Number(step) as keyof typeof tones]).toBe(hex);
    expect(family.tones[family.core]).toBeDefined();
    const lightness = steps.map(step => toOklch(tones[step])[0]);
    lightness.slice(1).forEach((value, i) => expect(value).toBeLessThan(lightness[i]));
  }
});

test('palette.css is written from palette.ts', () => {
  expect(sheet).toBe(paletteSheet());
});

test('the old names keep their exact old values in both themes', () => {
  for (const [name, hex] of before) {
    expect(resolve(tokens.get(tokenName(name))!)).toBe(`light-dark(${hex}, ${dark(hex)})`);
    const light = ({ Chartreuse: '#f2ffcf', 'Sharp blue': '#ccccff' } as Record<string, string>)[name] ?? pastel(hex);
    if (tokens.has(`${tokenName(name)}-pastel`)) expect(resolve(tokens.get(`${tokenName(name)}-pastel`)!)).toBe(`light-dark(${light}, ${dim(hex)})`);
  }
  expect(resolve(tokens.get('--ds-palette-zenith-blue')!)).toBe('light-dark(#ccccff, #1d1a4c)');
  expect(resolve(tokens.get('--ds-palette-comfortable-green')!)).toBe('light-dark(#f2ffcf, #3e4c1a)');
  for (const old of Object.keys(renamed)) expect(tokens.has(tokenName(old))).toBe(true);
});

test('a card takes every colour family as its tone', () => {
  const card = readFileSync(new URL('../ds1/1-root/card.css', import.meta.url), 'utf8');
  for (const colour of palette().filter(c => !c.ink)) expect(card).toContain(`[data-tone="${tokenName(colour.name).replace('--ds-palette-', '')}"]`);
});
