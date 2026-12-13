#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const baselineFile = join(root, 'ds1-check.json');
const skip = /(?:^|\/)(?:node_modules|dist|build|vendor|generated|\.pages)\//;
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 50_000_000 })
  .split('\n').filter(path => path && !skip.test(path) && /\.(?:css|[cm]?[jt]sx?|html|swift|ya?ml|pbxproj)$/.test(path) && existsSync(join(root, path)));
const read = pattern => files.filter(path => pattern.test(path)).map(path => readFileSync(join(root, path), 'utf8')).join('\n');
const css = read(/\.css$/), markup = read(/\.(?:[cm]?[jt]sx?|html)$/), swift = read(/\.swift$/);
const count = (text, pattern) => text.match(pattern)?.length ?? 0;
const arrows = '\\u{2190}-\\u{21FF}\\u{27F0}-\\u{27FF}\\u{2900}-\\u{297F}\\u{2B00}-\\u{2BFF}';
const stacks = [...(css + markup).matchAll(/font-family\s*:\s*([^;}`\n]+)/g)].map(match => match[1].trim());

const measured = {
  'colour values': count(css, /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/gi),
  'px values': count(css, /\b\d*\.?\d+px\b/g),
  'font sizes': count(css, /font-size\s*:/g),
  'own custom properties': count(css, /(?:^|[;{\s])--(?!ds-)[a-z][\w-]*\s*:/gm),
  'overridden ds tokens': count(css, /(?:^|[;{\s])--ds-[\w-]+\s*:/gm),
  'native controls': count(markup, /<(?:button|input|select|textarea|dialog)[\s>]/g),
  'own page chrome': count(markup, /<(?:header|nav|footer)[\s>]/g),
  'stacks without inter arrows': stacks.filter(stack => !/^(?:["']Inter Arrows["']|var\(--ds-|inherit|initial|unset|monospace)/.test(stack)).length,
  'arrows in generated content': count(css, new RegExp(`content\\s*:\\s*["'][^"']*[${arrows}]`, 'gu')),
  'arrows in swift text': count(swift, new RegExp(`Text\\("[^"]*[${arrows}]`, 'gu')),
};
const annotations = count(markup + swift, /\bdata-id1\s*=|\bdataset\.id1\b|\bstatic\s+(?:let\s+)?id1\s*=/g);

const failures = [];
const manifest = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : {};
for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
  const version = manifest[field]?.['@0001-labs/design-system-1'];
  if (version && !/^\d+\.\d+\.\d+$/.test(version)) failures.push(`${field} takes @0001-labs/design-system-1 as "${version}": install an exact npm version.`);
}
for (const path of files.filter(path => /\.(?:ya?ml|pbxproj|swift)$/.test(path))) {
  if (/Open source\/Design system 1/.test(readFileSync(join(root, path), 'utf8'))) failures.push(`${path} points at the Design system 1 source folder: take native/apple from node_modules/@0001-labs/design-system-1.`);
}

const report = { ...measured, 'id-1 annotations': annotations };
if (process.argv.includes('--update')) {
  writeFileSync(baselineFile, JSON.stringify(report, null, 2) + '\n');
  console.log('DS1 check: baseline written');
  process.exit(failures.length ? 1 : 0);
}
const baseline = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : null;
if (baseline) {
  for (const [key, value] of Object.entries(measured)) if (value > (baseline[key] ?? Infinity)) failures.push(`${key} grew from ${baseline[key]} to ${value}. Use a Design system 1 component or token, or add what is missing to Design system 1.`);
  if (annotations < (baseline['id-1 annotations'] ?? 0)) failures.push(`id-1 annotations fell from ${baseline['id-1 annotations']} to ${annotations}.`);
}
for (const failure of failures) console.error('DS1 check: ' + failure);
if (failures.length) process.exit(1);
console.log(baseline ? 'DS1 check: no drift' : 'DS1 check: no baseline yet, run ds1-check --update', JSON.stringify(report));
