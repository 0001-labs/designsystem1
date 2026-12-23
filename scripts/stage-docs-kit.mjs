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
  for (const file of ['docs-editor.ts', 'docs-editor.css']) cpSync(join('website/src/lib', file), join(target, 'src', file));
  cpSync('shared/doc-heading.ts', join(target, 'src/doc-heading.ts'));
  const voyage = readFileSync('website/public/examples/libraries/voyage.css', 'utf8');
  const tokens = {};
  for (const rule of voyage.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!rule[1].split(',').some(selector => selector.trim() === ':root')) continue;
    for (const declaration of rule[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[declaration[1]] = declaration[2].trim();
  }
  writeFileSync(join(target, 'voyage.json'), JSON.stringify(tokens));
  for (const file of filesUnder(target, /\.tsx?$/)) {
    const path = join(target, file);
    writeFileSync(path, readFileSync(path, 'utf8')
      .replaceAll('../../../ds1/', '@ds1/')
      .replaceAll('../../../shared/doc-heading', './doc-heading')
      .replaceAll('@0001-labs/docs-kit', publicName)
      .replaceAll(/(["'])@ds1\//g, '$1@0001-labs/design-system-1/ds1/'));
  }
}
