import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDirectory } from '@0001-labs/id-1';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = resolve(root, 'ds1/1-root/component-ids.ts');
const allocations = (readDirectory(readFileSync(resolve(root, '.id'), 'utf8')).allocations ?? []).filter(x => x.namespace === 'DS');
const tagKey = (key: string) => /^(?:ds1-tag-|component:)(ds-[\w-]+)$/.exec(key)?.[1];
const folderKey = (key: string) => /^component:\/(?:.+\/)?([\w-]+)\/$/.exec(key)?.[1];
const sources = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'ds1'], { cwd: root, encoding: 'utf8' }).split('\n').filter(path => path.endsWith('.ts') && existsSync(resolve(root, path)));
const tags = [...new Set(sources.flatMap(path => [...readFileSync(resolve(root, path), 'utf8').matchAll(/\bdefine\(['"](ds-[\w-]+)['"]/g)].map(match => match[1]!)))].sort();
const codeOf = (name: string) => {
  const tag = name === 'ds-view' ? 'ds-page' : name;
  return allocations.find(x => tagKey(x.key) === tag)?.code ?? allocations.find(x => folderKey(x.key) === tag.slice(3))?.code;
};
const missing = tags.filter(tag => !codeOf(tag));
if (missing.length) { console.error('Components without a DS code in .id: ' + missing.join(', ') + '. Claim one with: id1 allocate DS ds1-tag-<tag> coLLLL'); process.exit(1); }
const body = `export const componentIds: Readonly<Record<string, string>> = {\n${tags.map(tag => `  '${tag}': 'DS ${codeOf(tag)}',`).join('\n')}\n};\n`;
if (process.argv.includes('--check')) {
  if (!existsSync(target) || readFileSync(target, 'utf8') !== body) { console.error('ds1/1-root/component-ids.ts is stale: run vp exec tsx scripts/write-component-ids.ts'); process.exit(1); }
  console.log(`${tags.length} components carry their DS code.`);
} else writeFileSync(target, body);
