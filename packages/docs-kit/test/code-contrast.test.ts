import { readFileSync } from 'node:fs';
import { expect, test } from 'vite-plus/test';
import { markdownPlugin } from '../src/markdown';

const palette = readFileSync(new URL('../../../ds1/1-root/palette.css', import.meta.url), 'utf8');
const appearance = readFileSync(new URL('../layout/docs-appearance.css', import.meta.url), 'utf8');
const colours = new Map([...palette.matchAll(/--ds-palette-([a-z-]+-\d+): (#[\da-f]{6});/g)].map(([, name, hex]) => [name, hex]));

function luminance(hex: string) {
  const channels = hex.slice(1).match(/../g)!.map(value => parseInt(value, 16) / 255);
  return channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

test('code colours read on their solid palette ground in both designs', () => {
  const tones = new Map([...appearance.matchAll(/--docs-code-(\w+): light-dark\(var\(--ds-palette-([a-z-]+-\d+)\), var\(--ds-palette-([a-z-]+-\d+)\)\);/g)].map(([, role, light, dark]) => [role, [light, dark]]));
  expect(tones.size).toBe(7);
  const paper = tones.get('paper')!;
  for (const [role, pair] of tones) {
    if (role === 'paper') continue;
    pair.forEach((ink, shade) => {
      const [high, low] = [luminance(colours.get(ink)!), luminance(colours.get(paper[shade])!)].sort((a, b) => b - a);
      expect((high + 0.05) / (low + 0.05), `${role} ${ink}`).toBeGreaterThanOrEqual(4.5);
    });
  }
});

test('the documentation renderer uses palette roles and keeps the original code in the copy button', async () => {
  const plugin = markdownPlugin({} as never) as unknown as { transform(source: string, id: string): Promise<{ code: string }> };
  const snippet = '<a href="https://example.com">A link</a>';
  const fence = '\x60\x60\x60';
  const { code } = await plugin.transform(`${fence}html\n${snippet}\n${fence}`, 'example.md');
  for (const role of ['ink', 'tag', 'keyword', 'string']) expect(code).toContain(`var(--docs-code-${role})`);
  expect(code).toContain(JSON.stringify(snippet));
  expect(code).toContain('code-copy');
});
