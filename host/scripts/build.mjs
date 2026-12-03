import { spawnSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const library = fileURLToPath(new URL('../../', import.meta.url));
function run(cwd, args) {
  const result = spawnSync('vp', args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run(library, ['run', 'site:build']);
rmSync(new URL('../dist', import.meta.url), { recursive: true, force: true });
cpSync(new URL('../../website/dist', import.meta.url), new URL('../dist', import.meta.url), { recursive: true });
run(`${root}/app`, ['run', 'build']);
