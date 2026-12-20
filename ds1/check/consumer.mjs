#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { typographyProblems, typographySource } from './typography.js';

const root = process.cwd();
const baselineFile = join(root, 'ds1-check.json');
const framePart = /\sslot\s*=\s*["'](?:nav|header|footer|sidebar|actions|brand)["']|\sdata-ds-overlay\s*=\s*["'](?:header|footer)["']|\sclass(?:Name)?\s*=\s*["'](?:[^"']*\s)?ds-(?:header|footer|sidebar|overlay|page|app)(?:__|--|[\s"'])/;
const files = execFileSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 50_000_000 })
  .split('\0').filter(path => (typographySource(path) || /\.(?:ya?ml|pbxproj)$/.test(path)) && existsSync(join(root, path)));
const failures = [];
const read = pattern => files.filter(path => pattern.test(path)).map(path => {
  const source = readFileSync(join(root, path), 'utf8');
  failures.push(...typographyProblems(path, source));
  return source;
}).join('\n');
const css = read(/\.css$/), markup = read(/\.(?:[cm]?[jt]sx?|html?|astro|vue|svelte)$/), swift = read(/\.swift$/);
read(/\.(?:scss|sass|less|svg)$/);
const count = (text, pattern) => text.match(pattern)?.length ?? 0;
const arrows = '\\u{2190}-\\u{21FF}\\u{27F0}-\\u{27FF}\\u{2900}-\\u{297F}\\u{2B00}-\\u{2BFF}';
const styles = css + markup;
const namesFace = index => { const open = styles.lastIndexOf('{', index); return open >= 0 && /@font-face\s*$/.test(styles.slice(Math.max(0, open - 40), open)); };
const definitions = new Map();
for (const [, name, value] of styles.matchAll(/(?:^|[;{\s])(--[\w-]+)\s*:\s*([^;}]+)/gm)) definitions.set(name, [...(definitions.get(name) ?? []), value.trim()]);
const startsWithArrows = (stack, seen = new Set()) => {
  if (/^(?:(?:\\?["']|&quot;|&#39;)?Inter Arrows\b|var\(--ds-|inherit|initial|unset|monospace)/.test(stack)) return true;
  const name = stack.match(/^var\((--[\w-]+)/)?.[1];
  if (!name || seen.has(name) || !definitions.has(name)) return false;
  seen.add(name);
  return definitions.get(name).every(value => startsWithArrows(value, seen));
};
const stacks = [...styles.matchAll(/font-family\s*:\s*((?:&#?\w+;|[^;}`\n])+)/g)].filter(match => !namesFace(match.index)).map(match => match[1].trim()).filter(stack => !/^(?:\$\{|\\s)/.test(stack));

const measured = {
  'colour values': count(css, /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/gi),
  'px values': count(css, /\b\d*\.?\d+px\b/g),
  'font sizes': count(css, /font-size\s*:/g),
  'own custom properties': count(css, /(?:^|[;{\s])--(?!ds-)[a-z][\w-]*\s*:/gm),
  'overridden ds tokens': count(css, /(?:^|[;{\s])--ds-[\w-]+\s*:/gm),
  'native controls': count(markup, /<(?:button|input|select|textarea|dialog)[\s>]/g),
  'own page chrome': [...markup.matchAll(/<(?:header|nav|footer)(?=[\s>])([^>]*)/g)].filter(([, attributes]) => !framePart.test(attributes)).length,
  'stacks without inter arrows': stacks.filter(stack => !startsWithArrows(stack)).length,
  'arrows in generated content': count(css, new RegExp(`content\\s*:\\s*["'][^"']*[${arrows}]`, 'gu')),
  'arrows in swift text': count(swift, new RegExp(`Text\\("[^"]*[${arrows}]`, 'gu')),
};
const annotations = count(markup + swift, /\bdata-id1\s*=|\bdataset\.id1\b|\bstatic\s+(?:let\s+)?id1\s*=/g);

const manifest = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : {};
for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
  const version = manifest[field]?.['@0001-labs/design-system-1'];
  if (version && !/^\d+\.\d+\.\d+$/.test(version)) failures.push(`${field} takes @0001-labs/design-system-1 as "${version}": install an exact npm version.`);
}
for (const path of files.filter(path => /\.(?:ya?ml|pbxproj|swift)$/.test(path))) {
  if (/Open source\/Design system 1/.test(readFileSync(join(root, path), 'utf8'))) failures.push(`${path} points at the Design system 1 source folder: take native/apple from node_modules/@0001-labs/design-system-1.`);
}

const report = { ...measured, 'id-1 annotations': annotations };
const hasBaseline = existsSync(baselineFile);
const baseline = hasBaseline ? JSON.parse(readFileSync(baselineFile, 'utf8')) : null;
if (hasBaseline) {
  for (const key of Object.keys(report)) {
    if (!Number.isSafeInteger(baseline?.[key]) || baseline[key] < 0) failures.push(`Invalid or missing limit for ${key}. Restore the recorded count.`);
  }
  for (const [key, value] of Object.entries(measured)) if (value > baseline?.[key]) failures.push(`${key} grew from ${baseline[key]} to ${value}. Use a Design system 1 component or token, or add what is missing to Design system 1.`);
  if (annotations < baseline?.['id-1 annotations']) failures.push(`id-1 annotations fell from ${baseline['id-1 annotations']} to ${annotations}.`);
}
for (const failure of failures) console.error('DS1 check: ' + failure);
if (failures.length) process.exit(1);
if (process.argv.includes('--update')) {
  writeFileSync(baselineFile, JSON.stringify(report, null, 2) + '\n');
  console.log('DS1 check: baseline written');
  process.exit(0);
}
console.log(baseline ? 'DS1 check: no drift' : 'DS1 check: no baseline yet, run ds1-check --update', JSON.stringify(report));
