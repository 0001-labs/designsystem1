import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { baseOverrides, type BaseOverride } from '../shared/base-sheet';
import { readJson } from './bucket.mjs';

const folder = new URL('../ds1/1-root/', import.meta.url);
const HOME = 'component-tokens.css';
const EDIT_BY_HAND: Record<string, string> = { 'palette.css': 'palette.ts', 'motion.css': 'motion.ts', 'component-metrics.css': 'component-metrics.css' };
const ROOT_BLOCK = /^:root(?:,[^{]*)? \{\n[\s\S]*?^\}/gm;

export function foldTokens(sheets: Record<string, string>, overrides: BaseOverride[]) {
  const next = { ...sheets };
  const left: string[] = [];
  for (const [name, value] of overrides) {
    const declaration = new RegExp(`(^\\s*${name}:)[^;]*;`, 'm');
    const holders = Object.keys(next).filter(file => next[file]!.match(ROOT_BLOCK)?.some(block => declaration.test(block)));
    const byHand = holders.find(file => EDIT_BY_HAND[file]);
    if (byHand) { left.push(`${name} comes from ${EDIT_BY_HAND[byHand]}`); continue; }
    for (const file of holders) next[file] = next[file]!.replace(ROOT_BLOCK, block => block.replace(declaration, (_all, lead: string) => `${lead} ${value};`));
    if (!holders.length) {
      let added = false;
      next[HOME] = next[HOME]!.replace(ROOT_BLOCK, block => added ? block : (added = true, block.replace(/\}$/, () => `  ${name}: ${value};\n}`)));
    }
  }
  return { sheets: next, left };
}

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  const { css, version } = readJson('base/state.json') as { css: string; version: number };
  const read = baseOverrides(css);
  if ('error' in read) throw new Error(read.error);
  const sheets = Object.fromEntries(readdirSync(folder).filter(file => file.endsWith('.css')).map(file => [file, readFileSync(new URL(file, folder), 'utf8')]));
  const folded = foldTokens(sheets, read.overrides);
  const changed = Object.keys(sheets).filter(file => folded.sheets[file] !== sheets[file]);
  if (!process.argv.includes('--dry-run')) for (const file of changed) writeFileSync(new URL(file, folder), folded.sheets[file]!);
  console.log(`Base version ${version}: ${read.overrides.map(([name, value]) => `${name}: ${value}`).join(', ') || 'no tokens changed'}`);
  console.log(changed.length ? `${process.argv.includes('--dry-run') ? 'Would write' : 'Wrote'} ${changed.join(', ')}` : 'The package already has these values.');
  for (const line of folded.left) console.log(`Left alone: ${line}`);
}
