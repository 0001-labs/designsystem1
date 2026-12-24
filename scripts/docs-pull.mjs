#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson, remove, writeJson } from './bucket.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const content = join(root, 'website/src/content/docs');
const nameOf = path => (path === '/' ? 'index-page' : path.slice(1, -1));
const field = (frontmatter, name, value) => {
  const line = `${name}: ${/[:#"']/.test(value) ? JSON.stringify(value) : value}`;
  const pattern = new RegExp(`^${name}:.*$`, 'm');
  return pattern.test(frontmatter) ? frontmatter.replace(pattern, line) : `${frontmatter}\n${line}`;
};

const clear = process.argv[2] === '--clear' ? process.argv[3] : null;
const edited = readJson('docs/pages/edited.json');
if (clear) {
  remove(`docs/pages/${nameOf(clear)}.json`);
  writeJson('docs/pages/edited.json', edited.filter(path => path !== clear));
  console.log(`Cleared ${clear}`);
} else {
  for (const path of edited) {
    const edit = readJson(`docs/pages/${nameOf(path)}.json`);
    const built = JSON.parse(readFileSync(join(root, 'website/dist/docs-pages', `${nameOf(path)}.json`), 'utf8'));
    const base = createHash('sha256').update(`${built.title}\n${built.description}\n${built.source}`).digest('hex').slice(0, 16);
    if (edit.base !== base) { console.log(`Left alone, its source moved on: ${path}`); continue; }
    const file = join(content, built.file), text = readFileSync(file, 'utf8');
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    const frontmatter = field(field(match?.[1] ?? '', 'title', edit.title), 'description', edit.description);
    writeFileSync(file, `---\n${frontmatter}\n---\n\n${edit.source.trim()}\n`);
    console.log(`Wrote ${built.file}`);
  }
  if (!edited.length) console.log('Nothing saved in Consistency.');
}
