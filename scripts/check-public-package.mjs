import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, realpathSync, rmSync, mkdirSync, writeFileSync, renameSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { build as viteBuild } from 'vite';
import { checkDocsKit } from './check-docs-kit.mjs';
import { checkPackageUse } from './check-package-use.mjs';
import { checkPageGrid } from './check-page-grid.mjs';
import { checkBuiltArrows, checkBuiltFace } from './check-arrows.mjs';
import { publicModules } from './public-modules.mjs';
execFileSync(process.execPath, ['scripts/fonts/embed-arrows.mjs', '--check'], { stdio: 'inherit' });
execFileSync(process.execPath, ['--test', 'scripts/check-autoload.test.mjs'], { stdio: 'inherit' });
const directory = mkdtempSync(join(tmpdir(), 'ds1-package-'));
try {
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { stdio: 'pipe' });
  const archive = join(directory, readdirSync(directory).find(file => file.endsWith('.tgz')));
  const consumer = join(directory, 'consumer');
  const scope = join(consumer, 'node_modules/@0001-labs');
  mkdirSync(scope, { recursive: true });
  execFileSync('tar', ['-xzf', archive, '-C', scope]);
  renameSync(join(scope, 'package'), join(scope, 'design-system-1'));
  const installed = join(scope, 'design-system-1');
  const files = readdirSync(installed, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => 'package/' + join(entry.parentPath, entry.name).slice(installed.length + 1).replaceAll('\\', '/'));
  const installedFile = path => join(installed, path.slice('package/'.length));
  const read = path => readFileSync(installedFile(path), 'utf8');
  const packed = statSync(archive).size;
  const unpacked = files.reduce((sum, file) => sum + statSync(installedFile(file)).size, 0);
  if (files.some(file => file.endsWith('.map'))) throw new Error('Omit source maps from the public package.');
  const source = files.filter(file => /^package\/ds1\/.+\.tsx?$/.test(file));
  if (source.length) throw new Error(`Component source in the public package: ${source.slice(0, 5).join(', ')}. Consumers load dist.`);
  for (const file of ['fonts.css', 'component-tokens.css', 'inter-arrows.css', 'fonts/Inter-Arrows.woff2', 'fonts/Inter-LICENSE.md']) {
    if (!files.includes(`package/ds1/1-root/${file}`)) throw new Error(`Missing public typography asset: ${file}`);
  }
  if (files.some(file => /GT-(?:America|Canon).*\.(?:woff2?|ttf|otf)$/i.test(file))) {
    throw new Error('Studio font file in the public package.');
  }
  const manifest = JSON.parse(read('package/package.json'));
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
  const stray = files.filter(file => /(^|\/)\.DS_Store$|OlivettiDot-.*\.woff2$/i.test(file) ||
    (file.endsWith('.swift') && file !== focusVision && !file.startsWith(apple)));
  if (stray.length) throw new Error(`Files only the Mac uses in the public package: ${stray.join(', ')}`);
  if (files.some(file => /\.min\.js$/.test(file))) throw new Error('A second, minified copy of the bundle in the public package.');
  const convexImport = /(?:from|import\s*\(?)\s*["']convex(?:\/[^"']*)?["']/;
  for (const file of files.filter(path => /\.(?:m?js|ts|css)$/.test(path))) {
    const code = read(file);
    if (convexImport.test(code)) throw new Error(`The package imports convex: ${file}`);
    if (code.includes('# sourceMappingURL=')) throw new Error(`Dangling source map in ${file}`);
    if (file.startsWith('package/dist/') && /consistency-editor|private-consistency/.test(code)) throw new Error(`Workspace code bundled in ${file}`);
  }
  for (const [name, target] of Object.entries(manifest.exports)) {
    for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
      const [start, end] = `package/${file.replace(/^\.\//, '')}`.split('*');
      const exists = end === undefined ? files.includes(start) : files.some(path => path.length > start.length + end.length && path.startsWith(start) && path.endsWith(end));
      if (!exists) throw new Error(`Export ${name} matches no packaged file: ${file}`);
    }
  }
  for (const file of ['applike/index.js', 'viskit/index.js', 'mailkit/index.js', 'flair/index.js']) {
    if (!files.includes(`package/dist/extensions/${file}`)) throw new Error(`Missing public extension: ${file}`);
  }
  const fonts = ['fonts.css', 'component-tokens.css'].map(sheet => read(`package/ds1/1-root/${sheet}`)).join('\n');
  if (/url\([^)]*GT-(?:America|Canon)/i.test(fonts)) throw new Error('Studio font URL in the public stylesheet.');
  for (const face of ['GT-America-Standard-Regular', 'GT-America-Standard-Medium', 'GT-America-Compressed-Regular', 'GT-Canon-M-Standard-Medium']) {
    if (!new RegExp(`"${face}"[^;]*(?:system-ui|serif|var\\(--ds-typeface-)`).test(fonts)) throw new Error(`The public stylesheet must keep "${face}" before its fallback, so the hosted licensed faces apply.`);
  }
  const internal = /(?:packages\/app|\/app\/src|\/website\/|\/convex\/|\/services\/)/;
  const leaked = files.filter(file => internal.test(file) || /adapters\/consistency|packages\/visual-kit|private-consistency|private-assets|bezel-imports/.test(file));
  if (files.some(file => file.endsWith('/one.semantic.css'))) throw new Error('Retired classless stylesheet in public package.');
  if (leaked.length) throw new Error(`Internal App files in public package: ${leaked.join(', ')}`);
  if (!files.includes('package/dist/design-system-1.bundle.js')) throw new Error('Build the public package before checking it.');
  for (const name of ['lit', '@lit-labs/signals', 'vite-plus']) {
    mkdirSync(dirname(join(consumer, 'node_modules', name)), { recursive: true });
    symlinkSync(realpathSync(join('node_modules', name)), join(consumer, 'node_modules', name), 'dir');
  }

  await checkPageGrid(consumer);
  await checkPackageUse(consumer);
  await checkDocsKit(consumer);

  const { inspectLinkFocus } = await import(pathToFileURL(join(installed, 'dist/1-root/constraints/field-focus.js')).href);
  const link = { matches: selector => selector.includes('a[href]') && selector.includes(':focus-visible') };
  const style = { getPropertyValue: () => '', outlineStyle: 'auto', outlineWidth: '3px', boxShadow: 'none', textDecorationLine: 'none' };
  const rules = [];
  const focusPage = {
    documentElement: {}, querySelectorAll: () => [], styleSheets: [{ cssRules: rules }],
    activeElement: { shadowRoot: { activeElement: link } },
    defaultView: { matchMedia: () => ({ matches: false }), getComputedStyle: () => style },
  };
  assert.equal(inspectLinkFocus(focusPage).length, 1, 'Native link outline in a shadow root');
  style.outlineStyle = 'none';
  assert.equal(inspectLinkFocus(focusPage).length, 1, 'Missing focus indicator');
  style.textDecorationLine = 'underline';
  assert.deepEqual(inspectLinkFocus(focusPage), []);
  style.textDecorationLine = 'none';
  style.boxShadow = 'rgb(0, 0, 0) 0px 2px 0px 0px';
  assert.deepEqual(inspectLinkFocus(focusPage), []);
  style.boxShadow = 'rgb(0, 0, 0) 0px 0px 0px 2px';
  assert.equal(inspectLinkFocus(focusPage).length, 1, 'Boxed shadow around a wordmark');
  focusPage.activeElement = null;
  rules.push({ selectorText: '.wordmark:focus-visible', style: { ...style, boxShadow: 'none', filter: 'brightness(0.6)' } });
  assert.equal(inspectLinkFocus(focusPage).length, 1, 'Wordmark darkening without moving focus');
  focusPage.defaultView.matchMedia = () => ({ matches: true });
  assert.deepEqual(inspectLinkFocus(focusPage), [], 'Keep the system focus indicator in forced colours');

  const iconModule = 'dist/2-core/generated/icons-extra.js';
  const chunk = files.find(file => /^package\/dist\/icons-extra-[\w-]+\.js$/.test(file));
  assert.ok(chunk, 'Missing deferred icon chunk');
  const { icons } = await import(pathToFileURL(join(installed, iconModule)).href);
  assert.strictEqual(icons, (await import(pathToFileURL(installedFile(chunk)).href)).icons, 'Two copies of the deferred icon table');
  assert.deepEqual(icons, (await import(pathToFileURL(resolve(iconModule)).href)).icons, 'Deferred icon data changed in the package');

  const subset = readFileSync(join(installed, 'ds1/1-root/fonts/Inter-Arrows.woff2'));
  const portable = await import(pathToFileURL(join(installed, 'dist/1-root/portable.js')).href);
  checkBuiltFace(portable.page, subset);
  assert.match(portable.page, /--ds-typeface-regular:\s*["']?Inter Arrows/);
  assert.match(portable.controls, /\.ds-button:focus-visible/);
  assert.match(portable.controls, /\.ds-input/);
  assert.match(portable.controls, /\.ds-select/);
  assert.match(portable.table, /\.ds-table-scroll/);
  assert.match(portable.header, /\.ds-header__brand/);
  for (const sheet of Object.values(portable)) {
    assert.doesNotMatch(sheet, /@import|url\((?!["']?data:)|<\/style/i, 'Static pages must work offline');
  }

  const modules = publicModules('ds1');
  for (const module of modules) {
    for (const file of [`${module}.js`, `${module}.d.ts`]) {
      if (!files.includes(`package/dist/${file}`)) throw new Error(`Module not compiled for consumers: dist/${file}`);
    }
    const region = readFileSync(join(installed, 'dist', `${module}.js`), 'utf8').match(/^\/\/#region (\S+)/m)?.[1];
    if (region && !region.startsWith(`ds1/${module}.`)) throw new Error(`dist/${module}.js holds ${region}, not ds1/${module}`);
  }
  const compiled = files.filter(file => /^package\/dist\/.+\.(?:js|d\.ts)$/.test(file) && !/bundle/.test(file)).map(installedFile);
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

  const specifiers = ['', '/ds1.js', '/ds1.css', '/styles', '/ds1/2-core/ds-button', '/ds1/2-core/ds-button.js', '/ds1/2-core/ds-stat', '/ds1/3-unit/ds-stat', '/ds1/3-unit/ds-select', '/ds1/3-unit/ds-calendar', '/ds1/3-unit/ds-sidebar', '/ds1/4-page/ds-app', '/ds1/4-page/ds-overlay', '/ds1/2-core/ds-message', '/ds1/1-root/feedback', '/ds1/1-root/i18n', '/ds1/1-root/theme-bootstrap.js', '/ds1/1-root/one.css', '/ds1/1-root/component-tokens.css', '/ds1/1-root/translations/en.json', '/ds1/x-icon/check.svg', '/extensions/applike', '/extensions/viskit', '/extensions/mailkit', '/extensions/flair', '/extensions/applike/mcp-surface', '/extensions/applike/2-core/ds-loading', '/dist/design-system-1.bundle.js'].map(path => `@0001-labs/design-system-1${path}`);
  const resolved = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `console.log(JSON.stringify(${JSON.stringify(specifiers)}.map(s => import.meta.resolve(s))))`], { cwd: consumer, encoding: 'utf8' }));
  resolved.forEach((url, index) => {
    if (!existsSync(new URL(url))) throw new Error(`Node resolves ${specifiers[index]} to a missing file`);
  });

  const browserSpecifiers = specifiers.filter(specifier => !/\.json$|\.svg$|mailkit|bundle/.test(specifier));
  for (const [name, imports] of Object.entries({
    button: ['ds1/2-core/ds-button', 'styles'],
    sample: browserSpecifiers.map(specifier => specifier.slice('@0001-labs/design-system-1/'.length)),
    applike: ['extensions/applike/2-core/ds-loading', 'extensions/applike/2-core/ds-spacing-handle', 'extensions/applike/2-core/ds-badge', 'extensions/applike/3-unit/ds-token-field', 'extensions/applike/4-page/ds-grid'],
    chat: ['extensions/applike/mcp-surface'],
    viskit: ['extensions/viskit'],
    mailkit: ['extensions/mailkit'],
    flair: ['extensions/flair'],
  })) {
    writeFileSync(join(consumer, `${name}.ts`), imports.map((path, index) => `${/css$|styles$/.test(path) ? 'import' : `export * as part${index} from`} '@0001-labs/design-system-1${path ? `/${path}` : ''}';`).join('\n'));
    const result = await build({ absWorkingDir: consumer, entryPoints: [`${name}.ts`], bundle: true, write: false, metafile: true, format: 'esm', outdir: 'out', external: ['lit', 'lit/*', '@lit-labs/signals'], loader: { '.woff': 'file', '.woff2': 'file', '.svg': 'file' } });
    if (name === 'button') {
      checkBuiltArrows(result.outputFiles.find(file => file.path.endsWith('.css')).text, subset);
      if (!subset.equals(readFileSync(join(installed, 'native/apple/Sources/DS1/Resources/Fonts/Inter-Arrows.woff2')))) throw new Error('Swift and web arrow fonts differ');
    }
    const inputs = Object.keys(result.metafile.inputs);
    if (name === 'button' && inputs.some(path => /(?:ds1|dist)\/extensions\/|convex/.test(path))) throw new Error('A plain component loads an optional extension.');
    if (name === 'chat' && !inputs.some(path => path.endsWith('/mcp-surface.js'))) throw new Error('The chat adapter was not bundled.');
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

  const browserSheet = await viteBuild({ root: installed, configFile: false, logLevel: 'silent', build: { write: false, rolldownOptions: { input: join(installed, 'ds1.css') } } });
  const css = browserSheet.output.find(file => file.fileName.endsWith('.css'));
  checkBuiltArrows(String(css.source), readFileSync(join(installed, 'ds1/1-root/fonts/Inter-Arrows.woff2')));

  writeFileSync(join(consumer, 'types.ts'), [
    "import { Button } from '@0001-labs/design-system-1/ds1/2-core/ds-button';",
    "import { getText } from '@0001-labs/design-system-1/ds1/1-root/i18n';",
    "import * as core from '@0001-labs/design-system-1';",
    "import * as select from '@0001-labs/design-system-1/ds1/3-unit/ds-select';",
    "import * as applike from '@0001-labs/design-system-1/extensions/applike';",
    "import * as viskit from '@0001-labs/design-system-1/extensions/viskit';",
    "import { escapeHtml } from '@0001-labs/design-system-1/extensions/mailkit';",
    "import * as flair from '@0001-labs/design-system-1/extensions/flair';",
    "import { defineConfig, type Plugin } from 'vite-plus';",
    "import designSystem from '@0001-labs/design-system-1/vite';",
    "const element: HTMLElement = new Button();",
    "const words: string = getText('save') + escapeHtml('<b>');",
    "export const parts = [element, words, core, select, applike, viskit, flair];",
    "const beside = (): Plugin => ({ name: 'beside' });",
    "export const config = defineConfig({ plugins: [designSystem(), beside(), { name: 'own', apply: 'build', load(id) { return id.trim(); } }] });",
  ].join('\n'));
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: true, noEmit: true, skipLibCheck: true, types: [] }, files: ['types.ts'] }));
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '-p', join(consumer, 'tsconfig.json')], { stdio: 'inherit' });

  console.log(`Public package checked: ${packed} bytes packed, ${unpacked} bytes unpacked, ${files.length} files, ${modules.length} compiled modules; Node, esbuild, Vite and TypeScript consumers pass.`);
} finally { rmSync(directory, { recursive: true, force: true }); }
