import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const licensed = [/^ds1\/1-root\/fonts\/GT-/, /^website\/src\/assets\/fonts\/OlivettiDot-/, /^packages\/visual-kit\/private-assets\//];
const author = { GIT_AUTHOR_NAME: 'Jo4712', GIT_AUTHOR_EMAIL: '100180563+Jo4712@users.noreply.github.com', GIT_COMMITTER_NAME: 'Jo4712', GIT_COMMITTER_EMAIL: '100180563+Jo4712@users.noreply.github.com' };
const index = join(tmpdir(), `ds1-publish-${process.pid}`);
const git = (args, env = {}) => execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, ...env } }).trim();

if (git(['status', '--porcelain', '--untracked-files=no'])) throw new Error('Commit or set aside the changes first: GitHub gets the committed source.');
git(['fetch', '--quiet', 'origin', 'main']);
try {
  git(['read-tree', 'HEAD'], { GIT_INDEX_FILE: index });
  const dropped = git(['ls-files', '-z'], { GIT_INDEX_FILE: index }).split('\0').filter(file => licensed.some(pattern => pattern.test(file)));
  if (dropped.length) git(['rm', '-q', '--cached', '--', ...dropped], { GIT_INDEX_FILE: index });
  const tree = git(['write-tree'], { GIT_INDEX_FILE: index });
  if (tree === git(['rev-parse', 'origin/main^{tree}'])) {
    console.log('GitHub already has this source.');
  } else {
    const commit = git(['commit-tree', tree, '-p', 'origin/main', '-m', `source ${new Date().toISOString().slice(0, 10)}`], author);
    git(['push', 'origin', `${commit}:refs/heads/main`]);
    console.log(`Published ${commit.slice(0, 8)} to GitHub without ${dropped.length} licensed files.`);
  }
} finally {
  rmSync(index, { force: true });
}
