import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDirectory, directoryHealth } from '@0001-labs/idv1';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = readDirectory(readFileSync(resolve(root, '.id'), 'utf8'));
const errors = directoryHealth(directory);
const allocations = new Map((directory.allocations ?? []).filter(x => x.namespace === 'DS').map(x => [x.code, x]));
const paths = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 20_000_000 }).split('\0');
const files = new Map([...new Set(paths)].filter(path => /\.(?:[cm]?[jt]sx?|css|mdx?|html|swift|json)$/.test(path) && existsSync(resolve(root, path))).map(path => [path, readFileSync(resolve(root, path), 'utf8')]));
type Reference = { path: string; line: number; kind: string; text?: string };
const references = new Map<string, Reference[]>();
const owners = new Map<string, string>();
const lineAt = (text: string, offset: number) => text.slice(0, offset).split('\n').length;
const add = (code: string, reference: Reference) => {
  if (!allocations.has(code)) errors.push(`${reference.path}:${reference.line}: unallocated DS ${code}`);
  const list = references.get(code) ?? [];
  if (!list.some(x => x.path === reference.path && x.line === reference.line && x.kind === reference.kind)) list.push(reference);
  references.set(code, list);
};
const keyName = (key: string) => /^(?:ds1-tag-|component:)ds-([\w-]+)$/.exec(key)?.[1] ?? /^component:\/(?:.+\/)?([\w-]+)\/$/.exec(key)?.[1];
const named = [...allocations.values()].flatMap(x => { const name = keyName(x.key); return name ? [{ code: x.code, name, tag: !x.key.startsWith('component:/') }] : []; })
  .sort((a, b) => b.name.length - a.name.length || Number(b.tag) - Number(a.tag));
const ownerOf = (path: string) => {
  if (!/^(?:ds1|native\/apple\/Sources\/DS1)\/.*\.(?:[cm]?[jt]sx?|css|swift)$/.test(path)) return undefined;
  const parts = path.split('/');
  const file = parts.pop()!.split('.')[0]!;
  const stem = (path.endsWith('.swift') ? file.replace(/^DS1/, '').replace(/(?<!^)(?=[A-Z])/g, '-').toLowerCase() : file).replace(/^ds-/, '');
  return (named.find(x => !x.tag && parts.includes(x.name)) ?? named.find(x => stem === x.name || stem.startsWith(`${x.name}-`)))?.code;
};
for (const [path] of files) {
  const code = ownerOf(path);
  if (code) { owners.set(path, code); add(code, { path, line: 1, kind: 'owns' }); }
}
const catalogue = JSON.parse(files.get('shared/component-codes.json')!) as { id: string; idv1: string }[];
for (const entry of catalogue) {
  const allocation = [...allocations.values()].find(x => x.key === entry.id);
  if (!allocation || entry.idv1 !== allocation.code) errors.push(`Catalogue reference does not match .id: ${entry.id}`);
  else add(allocation.code, { path: 'shared/component-codes.json', line: lineAt(files.get('shared/component-codes.json')!, files.get('shared/component-codes.json')!.indexOf(JSON.stringify(entry.id))), kind: 'record' });
}
for (const [path, source] of files) {
  if (/^ds1\/.*\.ts$/.test(path) && /\bdefine\(['"]ds-/.test(source) && !owners.has(path)) errors.push(`${path}: component implementation needs a file or folder named after its .id key`);
  if (/^ds1\/.*\/styles\/ds-[\w-]+\.css$/.test(path) && !owners.has(path)) errors.push(`${path}: dedicated component styles need a file or folder named after its .id key`);
}
const args = process.argv.slice(2);
const requested = args.filter(x => !x.startsWith('--')).join(' ').replace(/^DS /, '');
if (requested && !allocations.has(requested)) errors.push(`Unknown component: ${requested}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (!requested) {
  const uncovered = [...allocations.values()].filter(x => !x.key.startsWith('components-ds1-layer-') && !references.has(x.code));
  console.log(`${owners.size} owned files; ${references.size} referenced DS identities; ${catalogue.length} catalogue references checked.`);
  const catalogueOnly = [...references].filter(([, refs]) => refs.every(ref => ref.kind === 'record')).map(([code]) => `DS ${code} (${allocations.get(code)!.key})`);
  if (catalogueOnly.length) console.log('Catalogue records without matching source: ' + catalogueOnly.join(', '));
  if (uncovered.length) console.log('Reserved identities without current source: ' + uncovered.map(x => `DS ${x.code} (${x.key})`).join(', '));
  process.exit(0);
}
const allocation = allocations.get(requested)!;
const owned = [...owners].filter(([, code]) => code === requested).map(([path]) => path);
const direct = references.get(requested) ?? [];
const dependencies: Reference[] = [];
const removed = new Set(args.includes('--simulate-removal') ? owned : []);
const danglingImports: Reference[] = [];
const tags = new Set(owned.flatMap(path => [...files.get(path)!.matchAll(/\bdefine\(['"](ds-[\w-]+)['"]/g)].map(x => x[1]!)));
const needles = [...tags, allocation.key, ...owned.map(path => path.replace(/^ds1\//, '').replace(/\.(?:ts|js)$/, ''))];
for (const [path, source] of files) {
  if (owned.includes(path) || path === 'scripts/component-ownership.ts') continue;
  for (const [index, line] of source.split('\n').entries()) {
    if (needles.some(needle => line.includes(needle))) dependencies.push({ path, line: index + 1, kind: 'review', text: line.trim().slice(0, 180) });
  }
  for (const match of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s*(?:url\(\s*)?)["'](\.[^"']+)["']/g)) {
    const base = relative(root, resolve(root, dirname(path), match[1]!.split('?')[0]!));
    const target = [base, base + '.ts', base + '.css', base.replace(/\.js$/, '.ts'), base + '/index.ts'].find(candidate => files.has(candidate));
    if (target && owned.includes(target)) {
      const reference = { path, line: lineAt(source, match.index!), kind: 'import', text: match[0] };
      dependencies.push(reference);
      if (removed.has(target)) danglingImports.push(reference);
    }
  }
}
const unique = [...new Map(dependencies.map(x => [`${x.path}:${x.line}:${x.kind}`, x])).values()];
const report = {
  id: `DS ${requested}`, key: allocation.key,
  ownedFiles: owned,
  relatedIdentities: [...references].flatMap(([code, refs]) => code === requested ? [] : refs.filter(ref => owned.includes(ref.path)).map(ref => ({ id: `DS ${code}`, ...ref }))),
  records: direct.filter(x => x.kind === 'record'),
  uses: unique,
  removal: { simulated: args.includes('--simulate-removal'), deletedFiles: 0, virtuallyRemovedFiles: [...removed], danglingImports, remainingReferences: unique.length, safeToRemove: false },
  limits: 'Files and folders named after an .id key are owned; other matches require editing and review. Imports and literal tags are scanned in this checkout; dynamic references, generated output, live editor pages and other repositories require separate review. Keep the .id allocation reserved after removal.',
};
console.log(JSON.stringify(report, null, 2));
