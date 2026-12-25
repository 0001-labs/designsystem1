#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { ownMotion, sizesOffGrid } from './drawing.js';
import { shorthandFamily, typographyProblems, typographySource } from './typography.js';

const root = process.cwd();
const baselineFile = join(root, 'ds1-check.json');
const framePart = /\sslot\s*=\s*["'](?:nav|header|footer|sidebar|actions|brand)["']|\sdata-ds-overlay\s*=\s*["'](?:header|footer)["']|\sclass(?:Name)?\s*=\s*["'](?:[^"']*\s)?ds-(?:header|footer|sidebar|overlay|page|app)(?:__|--|[\s"'])/;
const files = execFileSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 50_000_000 })
  .split('\0').filter(path => (typographySource(path) || /\.(?:ya?ml|pbxproj)$/.test(path)) && existsSync(join(root, path)));
const failures = [];
const embedded = [];
const markupFile = /\.(?:[cm]?[jt]sx?|html?|astro|vue|svelte)$/;
const sheets = /(?<![\w.-])css\s*`((?:\\[\s\S]|[^\\`])*)`|<style(?:\s[^>]*)?>([\s\S]*?)<\/style\s*>/gi;
const factories = new Map();
const callers = new Map();
const elementCalls = /(?<![.\w$])([\w$]+)\s*\(\s*(["'\x60])(button|input|select|textarea|dialog|header|nav|footer)\2\s*[,)]/g;
function readFactories(path, source) {
  const typedTag = /(?:^|\n)\s*(export\s+)?function\s+([\w$]+)\s*<\s*(\w+)\s+extends\s+keyof\s+HTMLElementTagNameMap\s*>\s*\(\s*([\w$]+)\s*:\s*\3\b/g;
  for (const match of source.matchAll(typedTag)) {
    const [, exported, name, , parameter] = match;
    const body = source.slice(match.index + match[0].length);
    const first = /^[^;]*?\)\s*(?::\s*HTMLElementTagNameMap\[\w+\]\s*)?\{\s*(?:(?:const|let)\s+[\w$]+\s*=\s*|return\s+)document\.createElement\(\s*([\w$]+)\s*\)/.exec(body);
    if (first?.[1] !== parameter) continue;
    if (!factories.has(path)) factories.set(path, new Map());
    factories.get(path).set(name, Boolean(exported));
  }
  const calls = [...source.matchAll(elementCalls)].filter(match => match[1] !== 'createElement');
  if (calls.length) callers.set(path, { source, calls });
}
function factoryTags() {
  const tags = [];
  for (const [file, { source, calls }] of callers) {
    const names = new Set(factories.get(file)?.keys());
    for (const [, members, relative] of source.matchAll(/\bimport\s*\{([^{}]*)\}\s*from\s*["'](\.[^"']+)["']/g)) {
      const path = posix.join(posix.dirname(file), relative.replace(/\.js$/, '.ts'));
      const helpers = factories.get(path) ?? factories.get(path + '.ts') ?? factories.get(path + '.tsx') ?? factories.get(path + '/index.ts');
      if (!helpers) continue;
      for (const member of members.split(',')) {
        const [name, alias = name] = member.trim().split(/\s+as\s+/);
        if (helpers.get(name)) names.add(alias);
      }
    }
    for (const [, name, , tag] of calls) if (names.has(name)) tags.push(tag);
  }
  return tags;
}
const calcLengths = new Set(`
  01 025 05 08 1 12 2 4 8 app-bar app-top avatar-size bento-inset-bottom
  bento-inset-end bento-inset-start bento-inset-top bento-padding bento-reach bento-unit button-inset
  calendar-day calendar-day-height calendar-mark calendar-week calendar-weekdays card-corner-size
  card-media-height card-padding card-padding-override card-side-padding card-side-padding-override
  card-text-inset-min card-text-padding card-text-side-padding carousel-after carousel-before chart-unit
  choice-unit code-text-size color-unit context-row control-height control-size corner-size
  display-text-size display-text-tracking flag-box flag-size gap-row-space gap-size grid-line-offset
  grid-origin-x grid-origin-y grid-scroll-x grid-scroll-y grid-top grid-unit heading-text-size icon-box
  icon-size item-height item-width menu-row overlay-gap overlay-handle-height overlay-inner overlay-line
  overlay-padding overlay-safe-side overlay-sheet-gap overlay-viewport-height overlay-width
  overlay-within page-bleed page-gap page-measure prose-h2-size prose-h2-tracking prose-h3-size
  radius-card row-fill-overhang row-height row-overhang row-padding row-size select-unit small-text-size
  stat-size stroke table-cell table-index table-row text-leading text-size text-tracking toast-gap
  toast-offset tooltip-shift type-lineheight-default type-size-display unit
`.trim().split(/\s+/));
const cssLengths = /(?:^|[;{\x60]|\bstyle\s*=\s*["'])\s*(--ds-[\w-]+)\s*:\s*([^;}"'\x60]*)/gm;
const scriptLengths = /(?:\.setProperty\(\s*|[{,]\s*)["'](--ds-[\w-]+)["']\s*[:,]\s*["'\x60]?([^,;})"'\x60]+)/gm;
const unitlessZero = /^[+-]?(?:0+|0*\.0+)(?:e[+-]?\d+)?\s*(?:!\s*important)?$/i;
function checkLengths(path, source) {
  if (!source.includes('--ds-') || path.endsWith('.swift')) return;
  const text = source.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '));
  for (const match of [...text.matchAll(cssLengths), ...text.matchAll(scriptLengths)]) {
    const [, token, value] = match;
    if (!calcLengths.has(token.slice(5)) || !unitlessZero.test(value.trim())) continue;
    const line = text.slice(0, match.index + match[0].indexOf(token)).split('\n').length;
    failures.push(`${path}:${line} Set ${token} to 0px. DS1 uses this length in calc().`);
  }
}
const read = pattern => files.filter(path => pattern.test(path)).map(path => {
  const source = readFileSync(join(root, path), 'utf8');
  checkLengths(path, source);
  failures.push(...typographyProblems(path, source));
  if (/\.[cm]?[jt]sx?$/.test(path)) readFactories(path, source);
  if (markupFile.test(path)) {
    for (const [, literal, block] of source.matchAll(sheets)) embedded.push((literal ?? block).replace(/\/\*[\s\S]*?\*\//g, ""));
  }
  return source;
}).join('\n');
const css = read(/\.css$/), markup = read(markupFile), swift = read(/\.swift$/);
read(/\.(?:scss|sass|less|svg)$/);
const count = (text, pattern) => text.match(pattern)?.length ?? 0;
const arrows = '\\u{2190}-\\u{21FF}\\u{27F0}-\\u{27FF}\\u{2900}-\\u{297F}\\u{2B00}-\\u{2BFF}';
const styles = css + markup;
const namesFace = index => { const open = styles.lastIndexOf('{', index); return open >= 0 && /@font-face\s*$/.test(styles.slice(Math.max(0, open - 40), open)); };
const definitions = new Map();
for (const [, name, value] of styles.matchAll(/(?:^|[;{\s])(--[\w-]+)\s*:\s*([^;}]+)/gm)) definitions.set(name, [...(definitions.get(name) ?? []), value.trim()]);
const startsWithArrows = (stack, seen = new Set()) => {
  if (/^(?:(?:\\?["']|&quot;|&#39;)?Inter Arrows(?:\\?["']|&quot;|&#39;)?(?=\s*(?:,|!|$))|var\(--ds-typeface-(?:regular(?:-jp|-zh-hans|-zh-hant)?|medium|compressed|mono|canon|display|heading)(?=\s*[,)])|(?:inherit|initial|unset|monospace)\b)/.test(stack)) return true;
  const name = stack.match(/^var\((--[\w-]+)/)?.[1];
  if (!name || seen.has(name) || !definitions.has(name)) return false;
  seen.add(name);
  return definitions.get(name).every(value => startsWithArrows(value, seen));
};
const stacks = [...styles.matchAll(/font-family\s*:\s*((?:&#?\w+;|[^;}`\n])+)/g)].filter(match => !namesFace(match.index)).map(match => match[1].trim()).filter(stack => !/^(?:\$\{|\\s)/.test(stack));

const created = [...markup.matchAll(/\bcreateElement(?:NS\s*\(\s*[^,()]+,|\s*\()\s*(["'\x60])([a-z]+)\1\s*[,)]/g)].map(match => match[2]);
const shorthands = [...styles.matchAll(/(?<![-\w])font\s*:\s*((?:\$\{[^}]+\}|[^;{}\x60<>])+)/gi)]
  .map(match => shorthandFamily(match[1])).filter(Boolean);
const styleCounts = css => ({
  'colour values': count(css, /#[0-9a-f]{3,8}\b(?![^;{}$]*\{)|\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\(/gi),
  'px values': count(css, /\b\d*\.?\d+px\b/g),
  'font sizes': count(css, /font-size\s*:/g),
  'own custom properties': count(css, /(?:^|[;{\s])--(?!ds-)[a-z][\w-]*\s*:/gm),
  'overridden ds tokens': count(css, /(?:^|[;{\s])--ds-[\w-]+\s*:/gm),
});
const inline = embedded.join('\n');
const generated = css => count(css, new RegExp(`content\\s*:\\s*["'][^"']*[${arrows}]`, 'gu'));
const wrappedControl = /(<ds-(?:button|checkbox|color|file-picker|radio|select|switch)(?=[\s>])(?:"[^"]*"|'[^']*'|=>|[^>"'])*>\s*)<(?:button|input|select)(?=[\s/>])/g;
const ownMarkup = markup.replace(wrappedControl, '$1');
const isNativeControl = tag => /^(?:button|input|select|textarea|dialog)$/.test(tag);
const isPageChrome = tag => /^(?:header|nav|footer)$/.test(tag);
const viaHelpers = factoryTags();
const additionalMeasures = {
  'native controls in typed helpers': viaHelpers.filter(isNativeControl).length,
  'page chrome in typed helpers': viaHelpers.filter(isPageChrome).length,
  'arrows in embedded generated content': generated(inline),
  ...Object.fromEntries(Object.entries(styleCounts(inline)).map(([name, value]) => [name + ' in embedded styles', value])),
  'sizes off the grid': sizesOffGrid(css + inline).length,
  'motion outside the tokens': ownMotion(css).length + ownMotion(markup).length,
  'native controls in script': created.filter(isNativeControl).length,
  'page chrome in script': created.filter(isPageChrome).length,
  'font shorthands without inter arrows': shorthands.filter(stack => !startsWithArrows(stack)).length,
};
const measured = {
  ...additionalMeasures,
  ...styleCounts(css),
  'native controls': count(ownMarkup, /<(?:button|input|select|textarea|dialog)(?=[\s/>])/g),
  'own page chrome': [...markup.matchAll(/<(?:header|nav|footer)(?=[\s/>])([^>]*)/g)].filter(([, attributes]) => !framePart.test(attributes)).length,
  'stacks without inter arrows': stacks.filter(stack => !startsWithArrows(stack)).length,
  'arrows in generated content': generated(css),
  'arrows in swift text': count(swift, new RegExp(`Text\\("[^"]*[${arrows}]`, 'gu')),
};
const annotations = count(markup + swift, /\bdata-id1\s*=|\bdataset\.id1\b|\bstatic\s+(?:let\s+)?id1\s*=/g);

const nearestManifest = folder => {
  const path = join(folder, 'package.json');
  if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8'));
  return existsSync(join(folder, '.git')) || dirname(folder) === folder ? {} : nearestManifest(dirname(folder));
};
const manifest = nearestManifest(root);
const design = '@0001-labs/design-system-1';
const fields = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
if (!fields.some(field => Object.hasOwn(manifest[field] ?? {}, design))) failures.push('Declare an exact npm version of ' + design + ' in package.json.');
for (const field of fields) {
  for (const [name, version] of Object.entries(manifest[field] ?? {})) {
    if (name !== design && !/^@0001-labs\/(?:aa|drag|id-1|private)$/.test(name)) continue;
    if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) failures.push(`${field} takes ${name} as "${version}": install an exact npm version.`);
  }
}
for (const path of files.filter(path => /\.(?:ya?ml|pbxproj|swift)$/.test(path))) {
  if (/Open source\/Design system 1/.test(readFileSync(join(root, path), 'utf8'))) failures.push(`${path} points at the Design system 1 source folder: take native/apple from node_modules/@0001-labs/design-system-1.`);
}

const report = { ...measured, 'id-1 annotations': annotations };
const hasBaseline = existsSync(baselineFile);
const baseline = hasBaseline ? JSON.parse(readFileSync(baselineFile, 'utf8')) : null;
const update = process.argv.includes('--update');
const revision = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD:./ds1-check.json'], { cwd: root, encoding: 'utf8' });
if (revision.status !== 0 && revision.status !== 1) throw revision.error ?? new Error(revision.stderr);
const previous = revision.status === 0
  ? JSON.parse(execFileSync('git', ['cat-file', 'blob', revision.stdout.trim()], { cwd: root, encoding: 'utf8' }))
  : null;
if (previous && !hasBaseline) failures.push('Restore the committed ds1-check.json baseline.');
if (hasBaseline) {
  for (const [key, value] of Object.entries(report)) {
    const last = previous?.[key];
    const limit = baseline?.[key];
    if (Object.hasOwn(additionalMeasures, key) && last === undefined && limit === undefined) continue;
    if (!Number.isSafeInteger(limit) || limit < 0) {
      failures.push(`Invalid or missing limit for ${key}. Restore the recorded count.`);
      continue;
    }
    const floor = key === 'id-1 annotations';
    const worse = (a, b) => floor ? a < b : a > b;
    const strict = last !== undefined && worse(limit, last) ? last : limit;
    if (worse(value, strict)) failures.push(`${key} ${floor ? 'fell' : 'grew'} from ${strict} to ${value}. ${floor ? 'Keep the ID-1 annotations.' : 'Use a DS1 component or token, or add what is missing to DS1.'}`);
    else if (!update && strict !== limit) failures.push(`${key} loosened from ${strict} to ${limit}. Run ds1-check --update.`);
  }
}
for (const failure of failures) console.error('DS1 check: ' + failure);
if (failures.length) process.exit(1);
if (update) {
  writeFileSync(baselineFile, JSON.stringify(report, null, 2) + '\n');
  console.log('DS1 check: baseline written');
  process.exit(0);
}
if (baseline && Object.keys(additionalMeasures).some(key => !Object.hasOwn(baseline, key))) {
  console.warn('DS1 check: new style or script counts need a first baseline. Review the counts and run ds1-check --update.');
}
console.log(baseline ? 'DS1 check: no drift' : 'DS1 check: no baseline yet, run ds1-check --update', JSON.stringify(report));
