import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { build } from 'esbuild';
import sync from '../sync.exports.mjs';
import { portableArrows } from './public-fonts.mjs';
import { checkBuiltArrows, checkStacks } from './check-arrows.mjs';

const sheet = 'ds1/1-root/inter-arrows.css';
const face = readFileSync(sheet, 'utf8');

test('face descriptors and inherited strings are not font stacks', () => {
  checkStacks(sheet, face);
  checkStacks('ds1/example.ts', `@font-face{font-family:Example;src:local("Example")}
    :host {font:inherit; font-family:"Inter Arrows",var(--ds-typeface-regular)}
    h1 {font:500 calc(2 * var(--size)) / 1 "Inter Arrows", Georgia, serif}`);
});

test('a missing block, extra block or unbounded face fails', () => {
  for (const change of [face.replace('21FF', '21FE'), face.replace('2BFF', '2BFF,U+0041'), face.replace(/unicode-range:[^;]+;/, '')]) {
    assert.throws(() => checkStacks(sheet, change), /four arrow blocks/);
  }
});

test('unprotected stacks fail in tokens, Lit, shorthands, SVG and canvas', () => {
  for (const fixture of [
    ':root { --ds-typeface-compressed: Impact, sans-serif; }',
    ':root { --ds-button-typeface: Georgia, "Inter Arrows"; }',
    'static styles = css`:host { font-family: Georgia, serif; }`',
    'h1 {font: italic 500 16px/1.5 Georgia, "Inter Arrows", serif}',
    'h1 {font-family:var(--ds-typeface-regular)}',
    '<text font-family="Arial">→</text>',
    'label.style.fontFamily = "Georgia"',
    'const styles = {fontFamily: "Arial"}',
    'ctx.font = "12px monospace"',
    'label.style.setProperty("font-family", "Arial")',
  ]) assert.throws(() => checkStacks('ds1/broken.ts', fixture), /start .* with "Inter Arrows"/, fixture);
});

test('the built condensed and serif stacks use the bundled Inter arrows and keep letters and figures', async () => {
  const { outputFiles } = await build({
    entryPoints: ['ds1/1-root/one.css'], bundle: true, write: false, outdir: 'out', external: ['./fonts/GT-*.woff2'], loader: { '.woff2': 'file' },
  });
  const css = outputFiles.find(file => file.path.endsWith('.css')).text;
  const bytes = readFileSync('ds1/1-root/fonts/Inter-Arrows.woff2');
  checkBuiltArrows(css, bytes);
  assert.throws(() => checkBuiltArrows(css.replace(/--ds-typeface-canon:\s*"Inter Arrows",/, '--ds-typeface-canon:'), bytes));
});

test('tokens alone include the face, file and licence, even without studio fonts', () => {
  const files = sync.exports.root.files({ read: readFileSync, options: { styles: ['component-tokens.css'], fonts: false } });
  assert.match(String(files['component-tokens.css']), /@import "\.\/inter-arrows\.css"/);
  assert.equal(String(files['inter-arrows.css']), face);
  assert.ok(files['fonts/Inter-Arrows.woff2']);
  assert.ok(files['fonts/Inter-LICENSE.md']);
  assert.doesNotMatch(portableArrows(face), /url\(["']?\./);
  assert.match(portableArrows(face), /data:font\/woff2/);
});
