import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { build } from 'esbuild';
import { docsKitDependencies } from './stage-docs-kit.mjs';

const LIBRARY = '@0001-labs/design-system-1';

function link(consumer, name, from) {
  const target = join(consumer, 'node_modules', name);
  if (existsSync(target)) return;
  mkdirSync(dirname(target), { recursive: true });
  symlinkSync(realpathSync(join(from, 'node_modules', name)), target, 'dir');
}

export async function checkDocsKit(consumer) {
  const installed = join(consumer, 'node_modules', LIBRARY);
  const kit = join(installed, 'docs-kit');
  for (const file of readdirSync(kit, { recursive: true }).filter(name => /\.tsx?$/.test(name))) {
    assert.doesNotMatch(readFileSync(join(kit, file), 'utf8'), /@0001-labs\/docs-kit|["']@ds1\//, `docs-kit/${file} names a package only this repository has`);
  }
  for (const name of Object.keys(docsKitDependencies())) link(consumer, name, 'packages/docs-kit');
  for (const name of ['tsx', 'vite', '@0001-labs/aa']) link(consumer, name, '.');

  const root = join(consumer, 'docs-site');
  for (const [file, text] of Object.entries({
    'docs.config.ts': `import { defineSite } from '${LIBRARY}/docs-kit';\nexport default defineSite({ site: 'https://example.com', title: 'Shop', docPage: './src/DocPage.tsx', sidebar: [{ label: 'Start', slug: '' }] });`,
    'src/DocPage.tsx': `export { default } from '${LIBRARY}/docs-kit/layout/DocPage';`,
    'src/content/docs/index.md': '---\ntitle: Start\n---\n\n## Lamps\n\n```ts\nconst lamp = 1\n```\n',
  })) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  execFileSync(process.execPath, [resolve('node_modules/tsx/dist/cli.mjs'), join(kit, 'src/cli.ts'), 'build', root], { cwd: consumer, stdio: 'pipe' });
  const page = readFileSync(join(root, 'dist/index.html'), 'utf8');
  assert.match(page, /<ds-app\b/, 'The docs kit lost its page frame');
  assert.match(page, /id="lamps"/, 'The docs kit lost its Markdown headings');
  const scripts = readdirSync(join(root, 'dist/assets')).filter(name => name.endsWith('.js')).map(name => readFileSync(join(root, 'dist/assets', name), 'utf8')).join('\n');
  for (const word of ['docs-sidebar-open', 'code-copy', 'ds-sidebar']) assert.ok(scripts.includes(word), `The docs kit lost a client script: ${word}`);

  const parts = join(consumer, 'docs-parts.ts');
  writeFileSync(parts, ['sidebar-divider', 'sidebar-navigation', 'docs-theme'].map(name => `export * from '${LIBRARY}/docs-kit/layout/${name}.ts';`).join('\n') + `\nimport '${LIBRARY}/docs-kit/layout/docs-tables.css';\nimport '${LIBRARY}/docs-kit/layout/docs-appearance.css';`);
  writeFileSync(join(consumer, 'editor.ts'), `export { DocsEditor } from '${LIBRARY}/docs-kit/editor';
export { default as voyage } from '${LIBRARY}/libraries/voyage.json';`);
  const { outputFiles } = await build({ absWorkingDir: consumer, entryPoints: [parts, 'editor.ts'], bundle: true, write: false, format: 'esm', outdir: 'out', external: ['lit', 'lit/*', '@lit-labs/signals'], loader: { '.woff2': 'file', '.svg': 'file' } });
  const output = extension => outputFiles.find(file => file.path.endsWith('/editor.' + extension)).text;
  assert.match(output('js'), /docs-editor/);
  assert.match(output('js'), /--brand-band/);
  assert.match(output('css'), /\.docs-canvas/);
  console.log('Docs kit checked: a site and its separate parts build from the packed package.');
}
