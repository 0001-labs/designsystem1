import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renamed, tokenName } from '../ds1/1-root/coaFqi-colours/palette';
import { oldTokens, renameTokens } from '../ds1/1-root/renamed-tokens';

const slug = (name: string) => tokenName(name).replace(/^--[a-z]+-(?:palette-)?/, '');
const skip = /^(node_modules|dist|vendor|generated|Generated|build|\.build|DerivedData|Pods|coverage|\.git|\.npm-package|\.astro|\.wrangler)$/;
const kinds = /\.(css|ts|tsx|js|mjs|mdx|md|html|astro|json|svelte|vue)$/;

const rules: [RegExp, string][] = Object.entries(renamed)
  .sort(([a], [b]) => b.length - a.length)
  .flatMap(([old, [family, step]]) => {
    const from = slug(old);
    const to = slug(family);
    const bare = step === undefined ? to : step === 'pastel' ? `${to}-pastel` : `${to}-${step}`;
    return [
      [new RegExp(`--one-${from}-pastel\\b`, 'g'), `--one-${to}-pastel`],
      [new RegExp(`--one-${from}\\b(?!-)`, 'g'), `--one-${bare}`],
      [new RegExp(`(?<![\\[\\w-])((?:data-)?tone=\\\\?["'])${from}(\\\\?["'])`, 'g'), `$1${to}$2`],
      [new RegExp(`(tone:\\s*["'])${from}(["'])`, 'g'), `$1${to}$2`],
    ] as [RegExp, string][];
  });

export function rename(text: string): string {
  return renameTokens(rules.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), text));
}

function* files(path: string): Generator<string> {
  let stat;
  try { stat = statSync(path); } catch { return; }
  if (stat.isFile()) { if (kinds.test(path) && !/palette\.css$|renamed-tokens\.ts$|rename-tokens\.ts$/.test(path)) yield path; return; }
  for (const entry of readdirSync(path)) if (!skip.test(entry)) yield* files(join(path, entry));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const roots = process.argv.slice(2).filter(arg => arg !== '--check');
  if (process.argv.includes('--check')) {
    const found = roots.flatMap(root => [...files(root)]).map(file => [file, oldTokens(readFileSync(file, 'utf8'))] as const).filter(([, names]) => names.length);
    for (const [file, names] of found) console.log(`${file}: ${names.join(' ')}`);
    process.exit(found.length ? 1 : 0);
  }
  const changed = roots.flatMap(root => [...files(root)]).filter(file => {
    const text = readFileSync(file, 'utf8');
    const next = rename(text);
    if (next !== text) writeFileSync(file, next);
    return next !== text;
  });
  console.log(changed.join('\n') || 'Nothing to rename');
}
