import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { filesUnder } from './public-modules.mjs';

const source = 'packages/docs-kit';
const publicName = '@0001-labs/design-system-1/docs-kit';

export const docsKitDependencies = () => JSON.parse(readFileSync(join(source, 'package.json'), 'utf8')).dependencies;

export function stageDocsKit(directory) {
  const target = join(directory, 'docs-kit');
  rmSync(target, { recursive: true, force: true });
  for (const folder of ['src', 'layout']) cpSync(join(source, folder), join(target, folder), { recursive: true, dereference: true });
  for (const file of filesUnder(target, /\.tsx?$/)) {
    const path = join(target, file);
    writeFileSync(path, readFileSync(path, 'utf8')
      .replaceAll('@0001-labs/docs-kit', publicName)
      .replaceAll(/(["'])@ds1\//g, '$1@0001-labs/design-system-1/ds1/'));
  }
}
