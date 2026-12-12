import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, mkdirSync, writeFileSync, renameSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { build as viteBuild } from 'vite';
import { publicModules } from './public-modules.mjs';
execFileSync(process.execPath, ['scripts/fonts/embed-arrows.mjs', '--check'], { stdio: 'inherit' });
const directory = mkdtempSync(join(tmpdir(), 'ds1-package-'));
try {
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { stdio: 'pipe' });
  const archive = join(directory, readdirSync(directory).find(file => file.endsWith('.tgz')));
  const files = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).trim().split('\n');
  for (const file of ['fonts.css', 'component-tokens.css', 'inter-arrows.css', 'fonts/Inter-Arrows.woff2', 'fonts/Inter-LICENSE.md']) {
    if (!files.includes(`package/ds1/1-root/${file}`)) throw new Error(`Missing public typography asset: ${file}`);
  }
  if (files.some(file => /GT-(?:America|Canon).*\.(?:woff2?|ttf|otf)$/i.test(file))) {
    throw new Error('Studio font file in the public package.');
  }
  const manifest = JSON.parse(execFileSync('tar', ['-xOzf', archive, 'package/package.json'], { encoding: 'utf8' }));
  const runtime = ['@lit-labs/signals', 'lit'];
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies', 'devDependencies']) {
    const extra = Object.keys(manifest[field] ?? {}).filter(name => !runtime.includes(name));
    if (extra.length) throw new Error(`Not a component dependency in public ${field}: ${extra.join(', ')}`);
  }
  if (files.some(file => file.startsWith('package/ds1/react/') || file.includes('/extensions/applike/react/'))) throw new Error('React adapters in the public package.');
  if (Object.keys(manifest.exports).some(name => name.startsWith('./DS1/'))) throw new Error('The uppercase DS1/ export paths are back; products import ds1/.');
  const focusVision = 'package/ds1/1-root/focus-vision.swift';
  if (!files.includes(focusVision)) throw new Error('Missing ds1/1-root/focus-vision.swift: build steps run it from the package to find photo focus points.');
  const apple = 'package/native/apple/';
  for (const path of ['Package.swift', 'Sources/DS1/DS1Scale.swift', 'Sources/DS1/Generated/Metrics.swift', 'Sources/DS1/Resources/Icons.xcassets/Contents.json', 'Sources/DS1/Resources/Fonts/Inter-Arrows.woff2']) {
    if (!files.includes(apple + path)) throw new Error(`Missing Swift package file: ${path}`);
  }
  const stray = files.filter(file => /(^|\/)\.DS_Store$|\/sync\.exports\.mjs$|OlivettiDot-.*\.woff2$/i.test(file) ||
    (file.endsWith('.swift') && file !== focusVision && !file.startsWith(apple)));
  if (stray.length) throw new Error(`Files only Sync 1 or the Mac uses in the public package: ${stray.join(', ')}`);
  if (files.some(file => /\.min\.js$/.test(file))) throw new Error('A second, minified copy of the bundle in the public package.');
  const unpacked = join(directory, 'unpacked');
  mkdirSync(unpacked);
  execFileSync('tar', ['-xzf', archive, '-C', unpacked]);
  const walk = folder => readdirSync(folder, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)]);
  const convexImport = /(?:from|import\s*\(?)\s*["']convex(?:\/[^"']*)?["']/;
  for (const file of walk(join(unpacked, 'package')).filter(path => /\.(?:js|mjs|ts|d\.ts)$/.test(path))) {
    if (convexImport.test(readFileSync(file, 'utf8'))) throw new Error(`The package imports convex: ${file.slice(unpacked.length + 1)}`);
  }
  const embedded = walk(join(unpacked, 'package')).filter(path => path.endsWith('.map') && 'sourcesContent' in JSON.parse(readFileSync(path, 'utf8')));
  if (embedded.length) throw new Error(`Source maps that carry the source again, which ships in ds1/: ${embedded.length}, such as ${embedded[0].slice(unpacked.length + 1)}`);
  for (const [name, target] of Object.entries(manifest.exports)) {
    for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
      const [start, end] = `package/${file.replace(/^\.\//, '')}`.split('*');
      const exists = end === undefined ? files.includes(start) : files.some(path => path.length > start.length + end.length && path.startsWith(start) && path.endsWith(end));
      if (!exists) throw new Error(`Export ${name} matches no packaged file: ${file}`);
    }
  }
  for (const file of ['applike/index.ts', 'viskit/index.ts', 'mailkit/index.ts', 'flair/index.ts']) {
    if (!files.includes(`package/ds1/extensions/${file}`)) throw new Error(`Missing public extension: ${file}`);
  }
  const fonts = ['fonts.css', 'component-tokens.css'].map(sheet => execFileSync('tar', ['-xOzf', archive, `package/ds1/1-root/${sheet}`], { encoding: 'utf8' })).join('\n');
  if (/url\([^)]*GT-(?:America|Canon)/i.test(fonts)) throw new Error('Studio font URL in the public stylesheet.');
  for (const face of ['GT-America-Standard-Regular', 'GT-America-Standard-Medium', 'GT-America-Compressed-Regular', 'GT-Canon-M-Standard-Medium']) {
    if (!new RegExp(`"${face}"[^;]*(?:system-ui|var\\(--ds-typeface-)`).test(fonts)) throw new Error(`The public stylesheet must keep "${face}" before system-ui, so the hosted licensed faces apply.`);
  }
  const internal = /(?:packages\/app|\/app\/src|\/website\/|\/convex\/|\/services\/)/;
  const leaked = files.filter(file => internal.test(file) || /adapters\/consistency|packages\/visual-kit|private-consistency|private-assets|bezel-imports/.test(file));
  if (files.some(file => file.endsWith('/one.semantic.css'))) throw new Error('Retired classless stylesheet in public package.');
  if (leaked.length) throw new Error(`Internal App files in public package: ${leaked.join(', ')}`);
  for (const file of files.filter(file => /bundle.*\.js$/.test(file))) {
    const source = execFileSync('tar', ['-xOzf', archive, file], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    const mapFile = `${file}.map`;
    if (files.includes(mapFile)) {
      const map = JSON.parse(execFileSync('tar', ['-xOzf', archive, mapFile], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }));
      if (map.sources.some(path => /extensions\/(applike|viskit|mailkit|flair)\//.test(path))) throw new Error(`Extension loaded by core bundle: ${file}`);
    }
    if (/consistency-editor|private-consistency/.test(source)) throw new Error(`Workspace code bundled in ${file}`);
  }
  if (!files.includes('package/dist/design-system-1.bundle.js')) throw new Error('Build the public package before checking it.');
  const consumer = join(directory, 'consumer');
  const scope = join(consumer, 'node_modules/@0001-labs');
  mkdirSync(scope, { recursive: true });
  execFileSync('tar', ['-xzf', archive, '-C', scope]);
  renameSync(join(scope, 'package'), join(scope, 'design-system-1'));
  const installed = join(scope, 'design-system-1');
  for (const name of ['lit', '@lit-labs/signals']) {
    mkdirSync(dirname(join(consumer, 'node_modules', name)), { recursive: true });
    symlinkSync(realpathSync(join('node_modules', name)), join(consumer, 'node_modules', name), 'dir');
  }

  const modules = publicModules('ds1');
  for (const module of modules) {
    for (const file of [`${module}.js`, `${module}.d.ts`]) {
      if (!files.includes(`package/dist/${file}`)) throw new Error(`Module not compiled for consumers: dist/${file}`);
    }
    const region = readFileSync(join(installed, 'dist', `${module}.js`), 'utf8').match(/^\/\/#region (\S+)/m)?.[1];
    if (region && !region.startsWith(`ds1/${module}.`)) throw new Error(`dist/${module}.js holds ${region}, not ds1/${module}`);
  }
  const compiled = files.filter(file => /^package\/dist\/.+\.(?:js|d\.ts)$/.test(file) && !/bundle|feedback\.js$/.test(file)).map(file => join(installed, file.slice('package/'.length)));
  const relativeImport = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s*)["'](\.{1,2}\/[^"']+)["']/gm;
  for (const file of compiled) {
    const code = readFileSync(file, 'utf8');
    if (/\?(?:inline|raw|url)["']/.test(code)) throw new Error(`Bundler-only import left in ${file.slice(installed.length + 1)}`);
    for (const [, specifier] of code.matchAll(relativeImport)) {
      const target = resolve(dirname(file), specifier);
      const candidates = file.endsWith('.d.ts') ? [target, `${target}.d.ts`, target.replace(/\.js$/, '.d.ts'), join(target, 'index.d.ts')] : [target];
      if (!candidates.some(existsSync)) throw new Error(`${file.slice(installed.length + 1)} imports missing ${specifier}`);
    }
    if (/^ds1\/[^\n]+\.css\?inline$/.test(code.match(/^\/\/#region (\S+)/m)?.[1] ?? '')) {
      const sheet = (await import(pathToFileURL(file).href)).default;
      if (typeof sheet !== 'string' || !sheet.trim()) throw new Error(`Empty inlined stylesheet in ${file.slice(installed.length + 1)}`);
    }
  }

  const specifiers = ['', '/ds1.js', '/ds1.css', '/styles', '/ds1/2-core/ds-button', '/ds1/2-core/ds-button.js', '/ds1/3-unit/ds-select', '/ds1/3-unit/ds-calendar', '/ds1/3-unit/ds-sidebar', '/ds1/4-page/ds-app', '/ds1/4-page/ds-overlay', '/ds1/2-core/ds-toast', '/ds1/1-root/feedback', '/ds1/1-root/i18n', '/ds1/1-root/theme-bootstrap.js', '/ds1/1-root/one.css', '/ds1/1-root/component-tokens.css', '/ds1/1-root/translations/en.json', '/ds1/x-icon/check.svg', '/extensions/applike', '/extensions/viskit', '/extensions/mailkit', '/extensions/flair', '/extensions/applike/mcp-surface', '/extensions/applike/2-core/ds-loading', '/dist/design-system-1.bundle.js'].map(path => `@0001-labs/design-system-1${path}`);
  const resolved = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `console.log(JSON.stringify(${JSON.stringify(specifiers)}.map(s => import.meta.resolve(s))))`], { cwd: consumer, encoding: 'utf8' }));
  resolved.forEach((url, index) => {
    if (!existsSync(new URL(url))) throw new Error(`Node resolves ${specifiers[index]} to a missing file`);
  });

  const browserSpecifiers = specifiers.filter(specifier => !/\.json$|\.svg$|mailkit|bundle/.test(specifier));
  for (const [name, imports] of Object.entries({
    button: ['ds1/2-core/ds-button', 'styles'],
    sample: browserSpecifiers.map(specifier => specifier.slice('@0001-labs/design-system-1/'.length)),
    applike: ['extensions/applike/2-core/ds-loading', 'extensions/applike/2-core/ds-spacing-handle', 'extensions/applike/2-core/ds-ask', 'extensions/applike/2-core/ds-badge', 'extensions/applike/3-unit/ds-token-field', 'extensions/applike/4-page/ds-grid'],
    chat: ['extensions/applike/mcp-surface'],
    viskit: ['extensions/viskit'],
    mailkit: ['extensions/mailkit'],
    flair: ['extensions/flair'],
  })) {
    writeFileSync(join(consumer, `${name}.ts`), imports.map(path => `import '@0001-labs/design-system-1${path ? `/${path}` : ''}';`).join('\n'));
    const result = await build({ absWorkingDir: consumer, entryPoints: [`${name}.ts`], bundle: true, write: false, metafile: true, format: 'esm', outdir: 'out', external: ['lit', 'lit/*', '@lit-labs/signals'], loader: { '.woff': 'file', '.woff2': 'file', '.svg': 'file' } });
    const inputs = Object.keys(result.metafile.inputs);
    if (name === 'button' && inputs.some(path => /(?:ds1|dist)\/extensions\/|convex/.test(path))) throw new Error('A plain component loads an optional extension.');
    if (name === 'chat' && inputs.some(path => /(?:2-core|3-unit|4-page|modelcontextprotocol|convex)\//.test(path))) throw new Error('The chat adapter loads components or an application SDK.');
    if (name === 'button' && !result.outputFiles.some(file => file.path.endsWith('.js') && file.text.includes('--ds-button-width'))) throw new Error('esbuild consumer lost the button styles');
    const dependencies = Object.values(result.metafile.outputs).flatMap(output => output.imports).filter(item => item.external && item.kind !== "url-token").map(item => item.path);
    if (dependencies.some(path => !/^(?:lit(?:\/|$)|@lit-labs\/signals$)/.test(path))) throw new Error(`Unexpected runtime dependency: ${dependencies.join(', ')}`);
  }

  writeFileSync(join(consumer, 'index.html'), '<!doctype html><script type="module" src="./main.js"></script>');
  writeFileSync(join(consumer, 'main.js'), browserSpecifiers.map(specifier => `import '${specifier}';`).join('\n'));
  const vite = await viteBuild({ root: consumer, configFile: false, logLevel: 'silent', build: { outDir: join(consumer, 'vite-out'), write: false, rolldownOptions: { external: [/^lit(\/|$)/, /^@lit-labs\//] } } });
  const viteFiles = (Array.isArray(vite) ? vite : [vite]).flatMap(result => result.output);
  if (!viteFiles.some(file => file.type === 'chunk' && file.code.includes('--ds-button-width'))) throw new Error('Vite consumer lost the button styles');
  if (!viteFiles.some(file => file.type === 'asset' && file.fileName.endsWith('.css') && String(file.source).includes('ds-overlay'))) throw new Error('Vite consumer lost the overlay sheet');

  writeFileSync(join(consumer, 'types.ts'), [
    "import { Button } from '@0001-labs/design-system-1/ds1/2-core/ds-button';",
    "import { getText } from '@0001-labs/design-system-1/ds1/1-root/i18n';",
    "import * as core from '@0001-labs/design-system-1';",
    "import * as select from '@0001-labs/design-system-1/ds1/3-unit/ds-select';",
    "import * as applike from '@0001-labs/design-system-1/extensions/applike';",
    "import * as viskit from '@0001-labs/design-system-1/extensions/viskit';",
    "import { escapeHtml } from '@0001-labs/design-system-1/extensions/mailkit';",
    "import * as flair from '@0001-labs/design-system-1/extensions/flair';",
    "const element: HTMLElement = new Button();",
    "const words: string = getText('save') + escapeHtml('<b>');",
    "export const parts = [element, words, core, select, applike, viskit, flair];",
  ].join('\n'));
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: true, noEmit: true, skipLibCheck: true, types: [] }, files: ['types.ts'] }));
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '-p', join(consumer, 'tsconfig.json')], { stdio: 'inherit' });

  console.log(`Public package checked: ${files.length} files, ${modules.length} compiled modules; Node, esbuild, Vite and TypeScript consumers pass.`);
} finally { rmSync(directory, { recursive: true, force: true }); }
