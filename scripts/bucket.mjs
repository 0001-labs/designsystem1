import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../host/services', import.meta.url));
const address = key => `ds-one-libraries/${key}`;
const wrangler = (action, key, ...args) =>
  execFileSync('vp', ['exec', 'wrangler', 'r2', 'object', action, address(key), '--remote', '--config', '../wrangler.jsonc', ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });

function withFile(use) {
  const folder = mkdtempSync(join(tmpdir(), 'ds1-bucket-'));
  try { return use(join(folder, 'object')); }
  finally { rmSync(folder, { recursive: true, force: true }); }
}

export const readJson = key => withFile(file => {
  wrangler('get', key, '--file', file);
  return JSON.parse(readFileSync(file, 'utf8'));
});
export const writeJson = (key, value) => withFile(file => {
  writeFileSync(file, JSON.stringify(value));
  wrangler('put', key, '--file', file, '--content-type', 'application/json');
});
export const remove = key => { wrangler('delete', key); };
