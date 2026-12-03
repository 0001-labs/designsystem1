import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const output = new URL('../dist/app/', import.meta.url);
const entries = [
  { name: 'app shell', file: 'index.html', bytes: 170_000, requests: 8 },
];

for (const entry of entries) {
  const page = readFileSync(new URL(entry.file, output), 'utf8');
  const files = new Set(Array.from(page.matchAll(/(?:src|href)="\/app\/(assets\/[^"]+\.(?:js|css))"/g), match => match[1]));
  const bytes = [...files].reduce((total, name) => total + gzipSync(readFileSync(new URL(name, output))).length, 0);
  console.log(`${entry.name}: ${files.size} startup assets, ${bytes} gzip bytes`);
  if (!files.size || files.size > entry.requests || bytes > entry.bytes) {
    throw new Error(`${entry.name} must stay within ${entry.requests} startup assets and ${entry.bytes} gzip bytes`);
  }
}
