import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { build } from 'esbuild';
import { portableArrows } from './public-fonts.mjs';
import { checkBuiltArrows, checkStacks } from './check-arrows.mjs';

const sheet = 'ds1/1-root/inter-arrows.css';
const face = readFileSync(sheet, 'utf8');

test('face descriptors and inherited strings are not font stacks', () => {
  checkStacks(sheet, face);
  checkStacks('ds1/example.ts', `@font-face{font-family:Example;src:local("Example")}
    :host {font:inherit; font-family:"Inter Arrows",var(--ds-typeface-regular)}
    h2 {font:400 calc(14px * var(--sf)) / var(--line, calc(20px * var(--sf))) "Inter Arrows", Georgia}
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
  assert.throws(() => checkBuiltArrows(css.replace(/--ds-typeface-compressed:\s*"Inter Arrows",/, '--ds-typeface-compressed:'), bytes));
});

test('tokens alone bring the face, file and licence', () => {
  assert.match(readFileSync('ds1/1-root/component-tokens.css', 'utf8'), /@import "\.\/inter-arrows\.css"/);
  assert.ok(existsSync('ds1/1-root/fonts/Inter-Arrows.woff2'));
  assert.ok(existsSync('ds1/1-root/fonts/Inter-LICENSE.md'));
  assert.doesNotMatch(portableArrows(face), /url\(["']?\./);
  assert.match(portableArrows(face), /data:font\/woff2/);
});

test('typed element factories count local controls and named imports separately from direct calls', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'design-check-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  assert.equal(spawnSync('git', ['init', '-q'], { cwd }).status, 0);
  const update = () => spawnSync(process.execPath, [resolve('ds1/check/consumer.mjs'), '--update'], { cwd, encoding: 'utf8' });
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({ dependencies: { '@0001-labs/design-system-1': '0.6.72' } }));
  const view = join(cwd, 'view.ts');
  const factory = 'export function node<K extends keyof HTMLElementTagNameMap>(tag: K, props = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] { const el = document.createElement(tag); el.append(...children); return el; }';
  writeFileSync(join(cwd, 'dom.ts'), factory + ' node("input", {}); node("ds-button");');
  writeFileSync(join(cwd, 'unrelated.ts'), 'function node(key: string) { return key; } node("input");');
  const source = 'import { node as build } from "./dom.js"; build("button", {}); other.build("textarea"); build("header"); document.createElement("select");';
  writeFileSync(view, source);
  assert.equal(update().status, 0);
  const baseline = join(cwd, 'ds1-check.json');
  const saved = readFileSync(baseline, 'utf8');
  const counts = JSON.parse(saved);
  assert.equal(counts['native controls in script'], 1);
  assert.equal(counts['native controls in typed helpers'], 2);
  assert.equal(counts['page chrome in typed helpers'], 1);
  for (const [tag, label] of [['dialog', 'native controls'], ['nav', 'page chrome']]) {
    writeFileSync(view, source + ` build("${tag}");`);
    const result = update();
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(label + ' in typed helpers grew'));
    assert.equal(readFileSync(baseline, 'utf8'), saved);
  }
});

test('consumer updates reject drift before writing and keep the ID floor', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'design-check-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  assert.equal(spawnSync('git', ['init', '-q'], { cwd }).status, 0);
  const manifest = join(cwd, 'package.json');
  const dependency = '@0001-labs/design-system-1';
  const install = version => writeFileSync(manifest, JSON.stringify({ dependencies: { [dependency]: version } }));
  install('0.6.60');
  const file = join(cwd, 'café.astro');
  const baseline = join(cwd, 'ds1-check.json');
  const update = () => spawnSync(process.execPath, [resolve('ds1/check/consumer.mjs'), '--update'], { cwd, encoding: 'utf8' });
  const view = '<ds-app data-id1="pgAbCd"></ds-app>';
  writeFileSync(file, view + '<button>Open</button>');
  assert.equal(update().status, 0);
  assert.equal(JSON.parse(readFileSync(baseline))['native controls'], 1);
  writeFileSync(file, view);
  assert.equal(update().status, 0);
  const saved = readFileSync(baseline, 'utf8');
  writeFileSync(file, view + '<ds-button control="slotted" .onpress=${() => open()}>\n<button type="submit">Save</button></ds-button><ds-checkbox><input type="checkbox"></ds-checkbox><ds-select fit><select></select></ds-select>');
  assert.equal(update().status, 0);
  assert.equal(readFileSync(baseline, 'utf8'), saved);
  for (const [markup, reason] of [
    [view + '<ds-button text="Save"></ds-button><button>Open</button>', /native controls grew/],
    [view + '<ds-checkbox><input type="checkbox"></ds-checkbox><input>', /native controls grew/],
    [view + '<input>', /native controls grew/],
    [view + '<style>#feed:hover{border:solid #123}</style>', /colour values in embedded styles grew/],
    [view + 'css`#feed {background:#abcd ${position}}`', /colour values in embedded styles grew/],
    [view + 'css`b{color:color(display-p3 1 0 0)}`', /colour values in embedded styles grew/],
    [view + 'css`b{color:oklab(0.6 0 0)}`', /colour values in embedded styles grew/],
    [view + 'static styles = css`div { color: #bad; }`', /colour values in embedded styles grew/],
    [view + 'css`div { width: 12px; }`', /px values in embedded styles grew/],
    [view + '<style scoped>p { font-size: var(--size) }</style>', /font sizes in embedded styles grew/],
    [view + '<style>:root{--local: 1}</style>', /own custom properties in embedded styles grew/],
    [view + 'css`:host{--ds-sf: 1}`', /overridden ds tokens in embedded styles grew/],
    [view + '<style>b::before{content: "→"}</style>', /arrows in embedded generated content grew/],
    [view + '<style>b {font: 400 calc(14px * var(--sf)) / var(--lh, calc(20px * var(--sf))) serif}</style>', /font shorthands without inter arrows grew/],
    [view + '<input/>', /native controls grew/],
    [view + '<nav/>', /own page chrome grew/],
    [view + 'document.createElement("button")', /native controls in script grew/],
    [view + 'document.createElementNS(ns, "textarea")', /native controls in script grew/],
    [view + 'doc.createElement ("nav")', /page chrome in script grew/],
    [view + '<style>h1 {font: italic 500 24px/1.5 Georgia, serif}</style>', /font shorthands without inter arrows grew/],
    [view + '<style>h2 {font-family:var(--ds-made-up, serif)}</style>', /stacks without inter arrows grew/],
    [view + '<style>p {font-family:Inter Arrows Fake, serif}</style>', /stacks without inter arrows grew/],
    [view + '<header data-ds-test></header>', /own page chrome grew/],
    [view + '<footer data-slot="footer"></footer>', /own page chrome grew/],
    ['<ds-app></ds-app>', /annotations fell/],
  ]) {
    writeFileSync(file, markup);
    const result = update();
    assert.equal(result.status, 1);
    assert.match(result.stderr, reason);
    assert.equal(readFileSync(baseline, 'utf8'), saved);
  }
  writeFileSync(file, view + '<style>h1 {font: italic 500 var(--ds-type-size-default)/1.5 "Inter Arrows", Georgia}</style>');
  assert.equal(update().status, 0);
  writeFileSync(file, view + 'const url = `path.css`; const drawing = "#123"; const sizes = `12px`; const styles = css`/* remove 7px */ #feed, #abc.selected:hover {color: var(--ds-text-color)}`');
  assert.equal(update().status, 0);
  const old = JSON.parse(saved);
  delete old['native controls in script'];
  writeFileSync(baseline, JSON.stringify(old));
  assert.equal(update().status, 0);
  assert.equal(readFileSync(baseline, 'utf8'), saved);
  for (const version of [undefined, '', '^0.6.60', 'file:local']) {
    install(version);
    assert.match(update().stderr, /exact npm version/);
    assert.equal(readFileSync(baseline, 'utf8'), saved);
  }
  install('0.6.60');
  writeFileSync(baseline, '{}');
  assert.match(update().stderr, /missing limit/);
  assert.equal(readFileSync(baseline, 'utf8'), '{}');
});

test('a nested consumer cannot reset the committed ceilings or ID floor', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'design-check-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => assert.equal(spawnSync('git', args, { cwd }).status, 0);
  git('init', '-q');
  mkdirSync(join(cwd, 'app'));
  const app = join(cwd, 'app');
  const check = (...args) => spawnSync(process.execPath, [resolve('ds1/check/consumer.mjs'), ...args], { cwd: app, encoding: 'utf8' });
  const file = join(app, 'view.ts');
  const baseline = join(app, 'ds1-check.json');
  writeFileSync(join(app, 'package.json'), JSON.stringify({ dependencies: { '@0001-labs/design-system-1': '0.6.60' } }));
  writeFileSync(file, 'const view = `<ds-app data-id1="pgAbCd"></ds-app>`');
  assert.equal(check('--update').status, 0);
  const saved = JSON.parse(readFileSync(baseline, 'utf8'));
  git('add', 'app');
  git('-c', 'user.name=Example', '-c', 'user.email=example@example.org', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'record initial limits');
  const { 'native controls in script': count, ...partial } = saved;
  assert.equal(count, 0);
  writeFileSync(baseline, JSON.stringify(partial));
  assert.match(check('--update').stderr, /missing limit/);
  writeFileSync(baseline, JSON.stringify({ ...saved, 'native controls': 5, 'id-1 annotations': 0 }));
  assert.equal(check().status, 1);
  writeFileSync(file, 'const view = `<button>New</button>`');
  assert.equal(check('--update').status, 1);
  rmSync(baseline);
  assert.equal(check('--update').status, 1);
  assert.equal(existsSync(baseline), false);
});
