import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const blocks = ['U+2190-21FF', 'U+27F0-27FF', 'U+2900-297F', 'U+2B00-2BFF'];
const faces = /@font-face\s*\{((?:[^{}]|\$\{[^{}]*\})*)\}/gi;
const arrows = /^["']?Inter Arrows["']?\s*(?:,|$)/i;
const token = /^var\(--(?:ds-typeface-(?:regular(?:-jp|-zh(?:-hans|-hant)?)?|medium|compressed|mono|canon)|docs-font(?:-mono)?|docs-code-mono|dial-sans|serif|hand|typewriter|ch-serif)\)$/;
const declaration = /(?<![\w/-])(font-family|font|--[\w-]*typeface[\w-]*|--[\w-]*font(?:-family)?|--font-(?:regular|medium|mono)|--docs-font-mono|--docs-code-mono|--(?:ch-)?serif|--hand|--typewriter|--dial-sans)\s*:\s*((?:\$\{[^}]*\}|[^;{}<>`])+)/gi;
const assignment = /(?:\b(fontFamily|font-family|\.font)["']?\s*[:=]|\.setProperty\(\s*["'](font-family|font|--[\w-]*typeface[\w-]*)["']\s*,)\s*(["'`])([^\n]*?)\3/g;

function family(value) {
  const parts = value.match(/\$\{[^}]+\}px|[\w-]+\((?:[^()]|\([^()]*\))*\)|"[^"]*"|'[^']*'|\/|[^\s/]+/g) ?? [];
  while (/^(?:normal|italic|oblique|small-caps|bold(?:er)?|lighter|\d+|var\(--[\w-]*weight[\w-]*\))$/i.test(parts[0])) parts.shift();
  parts.shift();
  if (parts[0] === '/') parts.splice(0, 2);
  return parts.join(' ');
}

function arrowFaces(css) {
  return [...css.matchAll(faces)].map(match => match[1]).filter(body => /font-family\s*:\s*["']?Inter Arrows["']?\s*;/i.test(body));
}

function checkFace(body) {
  const ranges = body.match(/unicode-range\s*:\s*([^;}]+)/i)?.[1].toUpperCase().split(/\s*,\s*/);
  const expanded = ranges?.map(range => range.includes('?') ? `${range.replaceAll('?', '0')}-${range.slice(2).replaceAll('?', 'F')}` : range);
  assert.deepEqual(expanded, blocks, 'Inter Arrows must cover exactly the four arrow blocks');
  assert.match(body, /font-display:\s*swap/i);
  assert.match(body, /local\(["']?Inter[- ]Regular/i);
  return expanded;
}

export function checkStacks(file, source) {
  const mask = text => text.replace(/[^\n]/g, ' ');
  const css = source.replace(/\/\*[\s\S]*?\*\//g, mask);
  const definitions = arrowFaces(css);
  if (definitions.length) {
    assert.equal(definitions.length, 1, file);
    checkFace(definitions[0]);
    assert.match(file, /\/inter-arrows\.(css|ts)$/, 'Import inter-arrows.css instead of copying the face');
  }
  const text = css.replace(faces, mask).replace(/@font-face\s*\{[^{}]*?font-family\s*:[^;]+;/gi, mask);
  function check(index, key, value) {
    const raw = value.trim().replace(/\s*!important$/i, '');
    if (raw === 'inherit' || (raw === 'Record' && key === 'font')) return;
    const stack = key === 'font' ? family(raw) : raw;
    if (arrows.test(stack)) return;
    if (token.test(stack) && (!file.startsWith('ds1/') || key.startsWith('--') || stack === 'var(--ch-serif)')) return;
    if (file === 'ds1/extensions/mailkit/index.ts' && stack === '${font}') return;
    if (file === 'scripts/example-libraries.mjs' && stack.startsWith('${lib.typeface')) return;
    throw new Error(`${file}:${text.slice(0, index).split('\n').length}: start ${key} with "Inter Arrows", before the text face. Found ${raw.slice(0, 90)}`);
  }
  for (const match of text.matchAll(declaration)) check(match.index, match[1].toLowerCase(), match[2]);
  for (const match of text.matchAll(assignment)) check(match.index, match[1] === '.font' ? 'font' : match[1] ?? match[2], match[4]);
  if (file === 'scripts/example-libraries.mjs') {
    for (const match of text.matchAll(/(?:typeface(?:Medium)?:|const mono =)\s*'([^']+)'/g)) check(match.index, 'typeface', match[1]);
  }
  if (file.endsWith('/mailkit/index.ts')) check(0, 'font-family', text.match(/export const font = "([^"]+)"/)?.[1] ?? '');
}

export function checkBuiltArrows(css, bytes) {
  const definitions = arrowFaces(css);
  assert.equal(definitions.length, 1, 'Expected one Inter Arrows face in the built CSS');
  const ranges = checkFace(definitions[0]).map(block => block.slice(2).split('-').map(hex => parseInt(hex, 16)));
  const data = definitions[0].match(/src:\s*url\(["']?data:font\/woff2;base64,([\w+/=]+)/)?.[1];
  assert.equal(data, bytes.toString('base64'), 'The CSS must embed the packaged Inter subset');
  for (const [name, face] of [['compressed', 'GT-America-Compressed-Regular'], ['canon', 'GT-Canon-M-Standard-Medium']]) {
    const value = css.match(new RegExp(`--ds-typeface-${name}:\\s*([^;}]+)`))?.[1];
    assert.ok(value, `Missing ${name} stack`);
    const stack = value.split(',').map(part => part.trim().replace(/["']/g, ''));
    assert.equal(stack[0], 'Inter Arrows');
    const resolve = point => ranges.some(([lo, hi]) => point >= lo && point <= hi) ? stack[0] : stack[1];
    for (const ch of '←↑→↓⟶⤓⬆') assert.equal(resolve(ch.codePointAt(0)), 'Inter Arrows');
    for (const ch of 'A26.2%') assert.equal(resolve(ch.codePointAt(0)), face);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  execFileSync(process.execPath, ['scripts/fonts/embed-arrows.mjs', '--check'], { stdio: 'inherit' });
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'ds1.css', 'ds1', 'host', 'packages', 'shared', 'website', 'scripts/example-libraries.mjs'], { encoding: 'utf8' });
  for (const path of paths.split('\0')) {
    if (/\.(?:css|[mc]?[jt]sx?|html|mdx?|svg)$/.test(path) && existsSync(path)) checkStacks(path, readFileSync(path, 'utf8'));
  }
}
