import { filesUnder, publicPath } from './scripts/public-modules.mjs';
import { build as bundleNativeClient } from 'esbuild';
import { resolve as resolveNativeClient } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { join, posix } from 'node:path';
import { componentGraph } from './scripts/component-graph.mjs';
import { applePackage } from './scripts/native-apple.mjs';
import { libraryPin, pinnedFiles, pinnedLibrary } from './scripts/library-pin.mjs';

const rootStyles = ['one.css', 'grid.css', 'text.css', 'component-tokens.css', 'component-metrics.css', 'component-appearance.css', 'fonts.css', 'palette.css', 'page-navigation.css'];
const importsText = ['one.css', 'controls.css'];
const oneImports = ['fonts.css', 'palette.css', 'page-navigation.css'];
const controlSheets = ['table.css', 'empty.css', 'notice.css', 'overlay.css', 'header.css', 'footer.css', 'document.css', 'bento.css', 'carousel.css', 'card.css', 'figures.css', 'progress.css', 'row.css', 'context.css', 'native-controls.css'];
const writingSheets = { prose: 'prose.css', cjk: 'cjk.css', material: 'material.css' };
const askedSheets = options => Object.entries(writingSheets).filter(([flag]) => options[flag]).map(([, file]) => file);
const rootFonts = ['GT-America-Standard-Regular.woff2', 'GT-America-Standard-Medium.woff2', 'GT-America-Compressed-Regular.woff2', 'GT-Canon-M-Standard-Medium-Trial.woff2', 'Inter-Arrows.woff2', 'Iosevka-Regular.woff2', 'Inter-LICENSE.md', 'Iosevka-LICENSE.md'];
const rootModules = {
  grid: ['grid.ts', 'constraints/layout-inspector.ts', 'constraints/grid-fit.ts', 'constraints/constraint-panel.ts', 'constraints/constraint-shortcut.ts', 'constraints/constraint-site.ts', 'constraints/constraints.ts', 'constraints/fault-lines.ts', 'constraints/button-label.ts', 'constraints/tag-label.ts', 'constraints/text-contrast.ts', 'constraints/word-wrap.ts', 'constraints/window-shape.ts', 'scaling.ts', 'constraints/contrast-watch.ts', 'constraints/contrast-selectors.ts', 'failures.ts'],
  'grid-fit': ['constraints/grid-fit.ts'],
  'layout-inspector': ['constraints/layout-inspector.ts'],
  constraints: ['constraints/constraint-panel.ts', 'constraints/constraint-shortcut.ts', 'constraints/constraint-site.ts', 'constraints/constraints.ts', 'constraints/fault-lines.ts', 'constraints/button-label.ts', 'constraints/tag-label.ts', 'constraints/text-contrast.ts', 'constraints/word-wrap.ts', 'constraints/window-shape.ts', 'scaling.ts', 'constraints/contrast-watch.ts', 'constraints/contrast-selectors.ts', 'failures.ts'],
  'contrast-watch': ['constraints/contrast-watch.ts', 'constraints/contrast-selectors.ts', 'constraints/text-contrast.ts', 'failures.ts'],
  scaling: ['scaling.ts'],
  'theme-bootstrap': ['theme-bootstrap.js'],
  tooltips: ['tooltips.ts'],
  keys: ['keys.ts'],
  'overlay-swipe': ['overlay-swipe.ts'],
  header: ['header.ts', 'attach-overlay.ts'],
  'app-banner': ['app-banner.ts', 'scaling.ts'],
  bento: ['bento.ts'],
  focus: ['focus.ts', 'focus-vision.swift'],
  carousel: ['carousel.ts'],
  'cut-fade': ['cut-fade.ts'],
  'face-correction': ['face-correction.ts', 'google-face-metrics.json'],
  theme: ['theme.ts', 'theme-bootstrap.js', 'preference-options.ts'],
};

function moduleGraph(read, entry) {
  const imports = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s*|@import\s*)["'](\.[^"']+)["']/gm;
  const exists = path => { try { read(`ds1/${path}`); return true; } catch { return false; } };
  const files = new Map();
  const visit = file => {
    if (files.has(file)) return;
    const content = read(`ds1/${file}`);
    files.set(file, content);
    if (!/\.(ts|css)$/.test(file)) return;
    for (const match of String(content).matchAll(imports)) {
      const base = posix.normalize(posix.join(posix.dirname(file), match[1].split('?')[0]));
      if (base.startsWith('..')) throw new Error(`Dependency outside DS1: ${match[1]} in ${file}`);
      const dependency = [base, `${base}.ts`, `${base}.json`, `${base}/index.ts`].find(exists);
      if (!dependency) throw new Error(`Unresolved ${match[1]} in ${file}`);
      visit(dependency);
    }
  };
  visit(entry);
  return files;
}

function bundleFiles(read, entry, as = 'design-system-1.js') {
  const dist = posix.dirname(entry);
  const strip = text => String(text).replace(/\n?\/\/# sourceMappingURL=\S*\s*$/, '\n');
  const files = new Map();
  const queue = [[posix.basename(entry), as]];
  while (queue.length) {
    const [name, target] = queue.shift();
    if (files.has(target)) continue;
    const text = strip(read(`${dist}/${name}`));
    files.set(target, text);
    for (const [, chunk] of text.matchAll(/(?:from\s*|import\s*\(\s*|import\s*)["']\.\/([^"']+\.js)["']/g)) queue.push([chunk, chunk]);
  }
  return files;
}

export default {
  exports: {
    bundle: {
      owned: true,
      build: ({ run }) => run('vp', ['run', 'build:bundle']),
      files({ read, exists, options }) {
        const entry = 'dist/design-system-1.bundle.js';
        if (!exists(entry)) throw new Error('Design system 1 is not built: run vp run build:bundle');
        if (options.entry !== undefined && !/^[a-z0-9][a-z0-9.-]*\.js$/.test(String(options.entry))) throw new Error('"entry" is a file name ending in .js: "entry": "components.js"');
        return bundleFiles(read, entry, options.entry);
      },
    },
    'library-prepare': {
      async files() {
        const script = await bundleNativeClient({ absWorkingDir: import.meta.dirname, entryPoints: [resolveNativeClient(import.meta.dirname, 'packages/css-validate/src/prepare-library-cli.ts')], bundle: true,
          alias: { 'css-tree': createRequire(resolveNativeClient(import.meta.dirname, 'packages/css-validate/package.json')).resolve('css-tree') }, format: 'esm', platform: 'node', target: 'node20', write: false, banner: { js: '#!/usr/bin/env node' } });
        return { 'prepare-library.mjs': script.outputFiles[0].text };
      },
    },
    'device-artwork': {
      files({ read, options }) {
        if (options.bezels !== undefined && !Array.isArray(options.bezels)) throw new Error('Name the extra bezels to copy: "bezels": ["ipad-pro-11-space-gray"]');
        const bezels = (options.bezels ?? []).map(bezel => `${bezel}.png`);
        return Object.fromEntries(['iphone-17-pro-max-deep-blue.png','status-wifi.svg','status-battery.svg',...bezels].map(file=>[file,read(`packages/visual-kit/private-assets/${file}`)]));
      },
    },
    library: {
      async files({ read, options }) {
        const files = options.styles === false ? {} : { 'library-styles.ts': read('ds1/1-root/library-styles.ts') };
        const pin = libraryPin(options);
        if (!pin) {
          if (options.styles === false) throw new Error('Name the library to pin ("id" and "version"), or copy library-styles.ts');
          return files;
        }
        return { ...files, ...pinnedFiles(pin, await pinnedLibrary(pin)) };
      },
    },
    root: {
      files({ read, options, source }) {
        const paths = new Map(filesUnder(join(source, 'ds1/1-root'), /\.(css|ts|js|json|swift)$/).map(path => [publicPath(path), path]));
        const readRoot = file => {
          const actual = paths.get(file) ?? file;
          return String(read(`ds1/1-root/${actual}`)).replace(/(["'])(\.{1,2}\/[^"'\s]+)\1/g, (_match, quote, address) => {
            const target = publicPath(posix.normalize(posix.join(posix.dirname(actual), address)));
            const relative = posix.relative(posix.dirname(file), target);
            return quote + (relative.startsWith('.') ? relative : './' + relative) + quote;
          });
        };
        const files = {};
        const styles = [...(options.styles ?? rootStyles), ...askedSheets(options)];
        for (const file of styles) {
          if (file !== 'inter-arrows.css' && !rootStyles.includes(file) && !Object.values(writingSheets).includes(file)) throw new Error(`Unknown root stylesheet: ${file}`);
          files[file] = readRoot(file);
        }
        if (options.nativeControls) for (const file of [...controlSheets, 'controls.css']) files[file] = readRoot(file);
        if (Object.keys(files).some(file => importsText.includes(file))) files['text.css'] = readRoot('text.css');
        if (files['one.css']) for (const file of oneImports) files[file] ??= readRoot(file);
        if (options.fonts !== false) for (const font of rootFonts) files[`fonts/${font}`] = read(`ds1/1-root/fonts/${font}`);
        for (const name of options.modules ?? []) {
          if (!Object.hasOwn(rootModules, name)) throw new Error(`Unknown page script: ${name}`);
          for (const file of rootModules[name]) files[posix.join(options.scriptsTo ?? '.', '1-root', file)] = readRoot(file);
        }
        return files;
      },
    },
    'docs-sidebar-divider': {
      files: ({ read }) => ({ 'sidebar-divider.ts': read('packages/docs-kit/layout/sidebar-divider.ts') }),
    },
    'docs-sidebar': {
      files: ({ read }) => Object.fromEntries(['sidebar-navigation.ts', 'open-sections.ts'].map(file => [file, read(`packages/docs-kit/layout/${file}`)])),
    },
    'docs-appearance': {
      files: ({ read }) => Object.fromEntries(['docs-appearance.css', 'docs-theme.ts', 'docs-tables.css'].map(file => [file, read(`packages/docs-kit/layout/${file}`)])),
    },
    documentation: {
      files({ tree, read }) {
        const files = new Map();
        for (const dir of ['src', 'layout']) for (const [file, content] of tree(`packages/docs-kit/${dir}`, { only: /^[^/]+\.(ts|tsx|css|md|svg)$/ })) files.set(`${dir}/${file}`, content);
        files.set('layout/docs-tables.css', read('ds1/1-root/cohNnH-table/table.css'));
        files.set('layout/code-copy.svg', read('ds1/x-icon/page.svg'));
        files.set('layout/code-copied.svg', read('ds1/x-icon/check.svg'));
        files.set('package.json', read('packages/docs-kit/package.json'));
        return files;
      },
    },
    components: {
      files({ source, options, git }) {
        if (!Array.isArray(options.components) || !options.components.length) throw new Error('Name the components to copy: "components": ["button", …]');
        if (options.react !== undefined) throw new Error('The React adapters are gone: remove "react" and use the ds-* elements in React');
        const { components, files } = componentGraph(join(source, 'ds1'), options.components, { nativeControls: options.nativeControls === true });
        const hashes = Object.fromEntries([...files].sort(([a], [b]) => a.localeCompare(b)).map(([file, content]) => [file, createHash('sha256').update(content).digest('hex')]));
        const tracked = [...files.keys()].filter(file => file !== 'components.ts').map(file => `ds1/${file}`);
        const commit = git(['log', '-1', '--format=%H', '--', ...tracked]) || git(['rev-parse', 'HEAD']);
        files.set('components-manifest.json', JSON.stringify({ source: 'Design system 1/DS1', commit, components, files: hashes }, null, 2) + '\n');
        return files;
      },
    },
    feedback: {
      files({ read, options }) {
        const files = moduleGraph(read, '1-root/feedback.ts');
        if (options.languages) for (const [file, content] of moduleGraph(read, '1-root/i18n.ts')) files.set(file, content);
        return files;
      },
    },
    email: {
      files({ read, options }) {
        return {
          [options.email ?? 'shared/design-system-1/email.ts']: read('ds1/extensions/mailkit/index.ts'),
          [options.font ?? 'public/fonts/GT-America-Standard-Regular.woff2']: read('ds1/1-root/fonts/GT-America-Standard-Regular.woff2'),
        };
      },
    },
    swift: {
      owned: true,
      files({ read, tree, options }) { return applePackage({ read, tree, fonts: options.fonts ?? [] }); },
    },
  },
};
