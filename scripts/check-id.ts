import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { directoryHealth, hardcodedCodes, readDirectory, recordHealth, writeDirectory } from '@0001-labs/id-1';
import { ALL_LAYERS, COMPONENTS, hasOwnGuide } from '../shared/component-directory';

const NS = 'DS';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');
const generatedIds = 'ds1/1-root/component-ids.ts';
const text = read('.id');
const directory = readDirectory(text);
const pattern = directory.taxonomies.find(entry => entry.name === 'Component')!.pattern;
const claims = new Map((directory.allocations ?? []).filter(entry => entry.namespace === NS).map(entry => [entry.key, entry.code]));
const paths = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 20_000_000 }).split('\0');
const sources = new Map(paths.filter(path => /\.(?:[cm]?[jt]sx?|swift|css|html|json)$/.test(path) && existsSync(resolve(root, path))).map(path => [path, read(path)]));

const directoryEntries = ALL_LAYERS.flatMap(layer => layer.entries);
const isElement = (tag?: string): tag is string => Boolean(tag?.startsWith('ds-'));
const pageKey = (href: string) => `component:${href}`;
const keyOfTag = (tag: string) => {
  const page = directoryEntries.find(entry => entry.tag === tag);
  const claimed = [`ds1-tag-${tag}`, `component:${tag}`, page && pageKey(page.href)].find(key => key && claims.has(key));
  const pageFolder = [...claims.keys()].find(key => key.startsWith('component:/') && key.endsWith(`/${tag.slice(3)}/`));
  return claimed ?? pageFolder ?? (page ? pageKey(page.href) : `ds1-tag-${tag}`);
};
const masterTagOf = (path: string) => `ds-${basename(path, '.ts').replace(/^ds-/, '')}`;

const registered = [...sources].flatMap(([path, source]) => /^ds1\/.*\.ts$/.test(path) ? [...source.matchAll(/\bdefine\(['"](ds-[\w-]+)['"]/g)].map(match => ({ path, tag: match[1]! })) : []);
const elementTags = [...new Set(registered.map(({ tag }) => tag))].sort();
const entriesWithoutElement = directoryEntries.filter(entry => !isElement(entry.tag));
const componentsByKey = new Map<string, string>();
for (const tag of elementTags) if (!componentsByKey.has(keyOfTag(tag))) componentsByKey.set(keyOfTag(tag), tag);
for (const entry of directoryEntries) {
  const key = isElement(entry.tag) ? keyOfTag(entry.tag) : pageKey(entry.href);
  if (!componentsByKey.has(key)) componentsByKey.set(key, entry.name);
}

const problems = [...directoryHealth(directory), ...(directory.unread ?? []).map(line => `Unread line in .id: ${line}`)];
if (text !== writeDirectory(directory)) problems.push('.id holds five shape lines, then the namespace, taxonomies, IDs and junctions, without blank lines');
if (directory.namespaces.length !== 1) problems.push(`.id declares ${NS} alone: it owns every component ID, and an alias such as DC is not a namespace`);
for (const [key, what] of componentsByKey) if (!claims.has(key)) problems.push(`${what} has no ID. Run system id allocate ${NS} ${key} ${pattern}, then vp run id`);
for (const [path, source] of sources) {
  if (!/^ds1\/.*\.ts$/.test(path) || path === 'ds1/1-root/define.ts') continue;
  for (const match of source.matchAll(/customElements\.define\(\s*['"](ds-[\w-]+)['"]/g)) problems.push(`${path} registers ${match[1]} itself: call define('${match[1]}', …) from ds1/1-root/define so the element carries its ID on the page`);
}
problems.push(...recordHealth(directory, [...componentsByKey.keys()].filter(key => claims.has(key)).map(key => ({ key, code: claims.get(key)!, namespace: NS, pattern }))));

const codesFile = 'shared/component-codes.json';
const guides = new Map(COMPONENTS.filter(hasOwnGuide).map(record => [claims.get(isElement(record.tag) ? keyOfTag(record.tag) : pageKey(record.href)), record]));
const catalogue = (JSON.parse(read(codesFile)) as { id: string; id1: string; label: string; url: string }[]).filter(entry => guides.has(entry.id1) || elementTags.some(tag => claims.get(keyOfTag(tag)) === entry.id1) || !entry.url.includes('/extensions/applike/'));
for (const entry of catalogue) {
  const guide = guides.get(entry.id1);
  if (guide) Object.assign(entry, { label: guide.name, url: `https://designsystem1.com${guide.href}` });
}
const codesText = `${JSON.stringify(catalogue, null, 2)}\n`;
if (process.argv.includes('--write')) writeFileSync(resolve(root, codesFile), codesText);
else if (read(codesFile) !== codesText) problems.push(`${codesFile} is stale: run vp run id`);
for (const entry of catalogue) {
  const code = claims.get(entry.id);
  if (!code) problems.push(`shared/component-codes.json lists ${entry.id} without an ID. Run system id allocate ${NS} ${entry.id} ${pattern}, then write the code into its id1`);
  else if (entry.id1 !== code) problems.push(`shared/component-codes.json gives ${entry.id} ${entry.id1}, but .id gives ${code}`);
}

const junctions = new Set((directory.junctions ?? []).filter(entry => entry.namespace === NS).map(entry => entry.chain.join(' ')));
for (const { path, tag } of registered) {
  const master = masterTagOf(path);
  const holder = claims.get(keyOfTag(master)), held = claims.get(keyOfTag(tag));
  if (tag === master || !holder || !held || holder === held || !registered.some(other => other.path === path && other.tag === master)) continue;
  if (!junctions.has(`${holder} ${held}`)) problems.push(`Add the junction line ${NS} ${holder} ${held} to .id (${master} holds ${tag})`);
}

problems.push(...hardcodedCodes(Object.fromEntries([...sources].filter(([path]) => path !== generatedIds)))
  .filter(found => found.code.startsWith(`${NS} `))
  .map(found => `${found.path}:${found.line} writes ${found.code} into source: read it from .id`));

if (elementTags.every(tag => claims.has(keyOfTag(tag)))) {
  const elementIds = `export const componentIds: Readonly<Record<string, string>> = {\n${elementTags.map(tag => `  '${tag}': '${NS} ${claims.get(keyOfTag(tag))}',`).join('\n')}\n};\n`;
  if (process.argv.includes('--write')) writeFileSync(resolve(root, generatedIds), elementIds);
  else if (!existsSync(resolve(root, generatedIds)) || read(generatedIds) !== elementIds) problems.push(`${generatedIds} is stale: run vp run id`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
const components = new Set([...componentsByKey.keys()].map(key => claims.get(key)));
const elements = new Set(elementTags.map(tag => claims.get(keyOfTag(tag))));
const reserved = [...claims.values()].filter(code => code.startsWith(pattern.slice(0, 2)) && !components.has(code));
console.log(`.id: ${components.size} components have one ID each: ${elements.size} elements under ${elementTags.length} tags and ${entriesWithoutElement.length} directory entries without one. ${catalogue.length} catalogue entries match; ${reserved.length} more component IDs stay reserved; healthy.`);
