import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const library = fileURLToPath(new URL('../../', import.meta.url));
const changed = spawnSync('git', ['status', '--porcelain', '--untracked-files=no', '--', '.', ':(exclude,glob)**/AGENTS.md'], { cwd: library, encoding: 'utf8' }).stdout.trim();
if (changed) {
  console.error(`error: the site is built from ${library}, which has uncommitted changes. Commit them, or wait for the agent working there:\n${changed}`);
  process.exit(1);
}
