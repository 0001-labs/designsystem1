import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, matchesGlob } from 'node:path/posix';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const LIBRARY = '@0001-labs/design-system-1';
const RUNS = /^(?!import\b|export\b|(?:async )?function\b|class\b|(?:var|let|const)\b|\/\/|[\s})\]"'`])\S.*/m;
const FOR_EFFECT = /^import "(\.[^"]+)";$/gm;
const COMMENT = /^\/\*[\s\S]*?\*\//gm;
const LARGEST = {
  'whole library': { js: 90_000, css: 15_500 },
  'one element': { js: 55_000, css: 10_000 },
  'words only': { js: 13_500, css: 0 },
};

function checkSideEffects(installed) {
  const { sideEffects } = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
  const patterns = sideEffects.map(pattern => pattern.replace(/^\.\//, ''));
  const files = readdirSync(installed, { recursive: true }).map(file => String(file).replaceAll('\\', '/'));
  const listed = file => patterns.some(pattern => matchesGlob(file, pattern));
  const read = file => readFileSync(join(installed, file), 'utf8').replace(COMMENT, '');
  const starts = file => Array.from(read(file).matchAll(FOR_EFFECT), ([, target]) => join(dirname(file), target)).filter(target => listed(target) || starts(target).length);
  for (const pattern of patterns) assert.ok(files.some(file => matchesGlob(file, pattern)), `sideEffects lists ${pattern}, which matches no packaged file`);
  for (const file of files.filter(name => /^dist\/.+\.js$/.test(name))) {
    const [line] = RUNS.exec(read(file)) ?? [];
    assert.ok(!line || listed(file), `${file} runs "${line}" when it loads. List it in sideEffects so bundlers keep it.`);
    for (const target of starts(file)) assert.ok(listed(target), `${file} imports ${target} for what it starts. List it in sideEffects so bundlers keep it.`);
  }
}

async function firstLoad(consumer, name, files) {
  const root = join(consumer, 'sites', name);
  const { body, ...rest } = files;
  const page = `<!doctype html><html lang="en"><body>${body}<script type="module" src="./main.js"></script></body></html>`;
  for (const [file, text] of Object.entries({ 'package.json': '{ "type": "module" }', 'index.html': page, ...rest })) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  const { default: designSystem } = await import(pathToFileURL(join(consumer, 'node_modules', LIBRARY, 'ds1/vite.mjs')).href);
  const { output } = await build({
    root, configFile: false, logLevel: 'silent', plugins: [designSystem()],
    build: { write: false, rolldownOptions: { external: [/^lit(\/|$)/, /^@lit-labs\//] } },
  });
  const chunks = output.filter(file => file.type === 'chunk');
  const names = chunks.map(chunk => chunk.name);
  assert.deepEqual(names.filter((other, index) => names.indexOf(other) !== index), [], `${name}: files that share a name`);
  const first = chunks.filter(chunk => chunk.isEntry);
  for (const chunk of first) first.push(...chunks.filter(other => chunk.imports.includes(other.fileName) && !first.includes(other)));
  const sheets = new Set(first.flatMap(chunk => [...chunk.viteMetadata.importedCss]));
  const js = first.map(chunk => chunk.code).join('\n');
  const css = output.filter(file => sheets.has(file.fileName)).map(file => String(file.source)).join('\n');
  const parts = first.flatMap(chunk => Object.keys(chunk.modules)).join('\n');
  const later = chunks.flatMap(chunk => Object.keys(chunk.modules)).join('\n');
  const most = LARGEST[name];
  if (most) {
    console.log(`  ${name}: ${js.length} bytes of JavaScript and ${css.length} of styles on first load`);
    assert.ok(js.length <= most.js, `${name}: ${js.length} bytes of JavaScript on first load, over ${most.js}`);
    assert.ok(css.length <= most.css, `${name}: ${css.length} bytes of styles on first load, over ${most.css}`);
  }
  return { css, js, later, parts };
}

export async function checkPackageUse(consumer) {
  checkSideEffects(join(consumer, 'node_modules', LIBRARY));

  const whole = await firstLoad(consumer, 'whole library', {
    body: '<ds-button>Save</ds-button><p class="ds-text">Hello</p>',
    'main.js': `import '${LIBRARY}/styles';\nimport '${LIBRARY}';`,
  });
  assert.match(whole.parts, /\/ds-button\.js$/m, 'An element on the page is in the first load');
  assert.doesNotMatch(whole.parts, /\/ds-calendar\.js$/m, 'An element the site never names stays out of the first load');
  assert.match(whole.later, /\/ds-calendar\.js$/m, 'An element the site never names can still load');
  assert.match(whole.css, /\.ds-text\b/, 'Styles the page names stay');
  assert.match(whole.css, /--ds-switch-[\w-]+:/, 'Tokens stay for elements that load later');
  assert.doesNotMatch(whole.css, /--ds-stealth:/, 'A token nothing reads goes');

  const element = await firstLoad(consumer, 'one element', {
    body: '<ds-button><ds-icon type="settings"></ds-icon></ds-button>',
    'main.js': `import '${LIBRARY}/styles';\nimport '${LIBRARY}/ds1/2-core/ds-button';\nimport '${LIBRARY}/ds1/2-core/ds-icon';`,
  });
  assert.match(element.css, /--ds-accent-color:/, 'A token the element reads stays');
  assert.doesNotMatch(element.css, /\}\.ds-(?:card|input)\b|--ds-overlay-/, 'Styles nothing names go');
  assert.match(element.js, /ds-icon-box/, 'An element keeps its own styles');
  assert.doesNotMatch(element.parts, /\/x-icon\/wifi\.js$/m, 'An icon nothing names stays out of the first load');

  const names = Object.keys((await import(pathToFileURL(join(consumer, 'node_modules', LIBRARY, 'dist/2-core/generated/icons-extra.js')).href)).icons);
  const many = await firstLoad(consumer, 'many icons', {
    body: names.slice(0, 60).map(name => `<ds-icon type="${name}"></ds-icon>`).join(''),
    'main.js': `import '${LIBRARY}/ds1/2-core/ds-icon';`,
  });
  assert.doesNotMatch(many.parts, /\/icons-extra\.js/m, 'A large set of icons stays out of the first load');
  assert.match(many.later, /\/icons-extra\.js\?named$/m, 'The icons a site names load together');
  assert.match(many.later, /\/ds-icon-map\.js$/m, 'Every other icon can still load');

  await firstLoad(consumer, 'words only', { body: '', 'main.js': `import { getText } from '${LIBRARY}/ds1/1-root/i18n';\ndocument.title = getText('save');` });

  const { css } = await firstLoad(consumer, 'one class', { body: '', 'main.js': `import { Overlay } from '${LIBRARY}';\ndocument.body.append(new Overlay());` });
  assert.match(css, /ds-overlay/, 'An element used only through its class keeps its styles');

  const namespace = await firstLoad(consumer, 'whole namespace', { body: '', 'main.js': `import * as $ds from '${LIBRARY}/ds1/index.js';\ndocument.title = $ds.Calendar.name;` });
  assert.match(namespace.parts, /\/ds-calendar\.js$/m, 'Importing everything under one name keeps every export');

  const other = files => ({ 'node_modules/other/package.json': '{ "name": "other", "version": "1.0.0", "main": "index.js" }', ...files });
  const mixed = await firstLoad(consumer, 'mixed sources', {
    body: '<ds-cycle type="accent-color"></ds-cycle>',
    'main.js': `import '${LIBRARY}/styles';\nimport '${LIBRARY}/ds1/1-root/controls.css';\nimport '${LIBRARY}/ds1/2-core/ds-cycle';\nimport 'other/look.css';\nimport own from './own.module.css';\nimport('${LIBRARY}/ds1/1-root/feedback').then(({ confirm }) => confirm(own.send));`,
    'own.module.css': '.send{composes:ds-button ds-button--primary from global;color:red}',
    ...other({ 'node_modules/other/look.css': '.ds-cell{color:red}' }),
  });
  assert.match(mixed.later, /\/feedback-overlays\.js$/m, 'A module that passes exports on keeps them');
  assert.match(mixed.css, /\[data-ds-overlay/, 'Attributes the library writes from a list keep their styles');
  assert.match(mixed.css, /\.ds-button--primary/, 'A class composed from global keeps its styles');
  assert.match(mixed.css, /\.ds-cell/, 'A sheet from another package stays whole');
  assert.match(mixed.css, /--ds-apple-green:/, 'Colours the library picks by name stay');

  const shared = await firstLoad(consumer, 'one library', {
    body: '', 'main.js': "import 'editor';",
    'node_modules/editor/package.json': '{ "name": "editor", "version": "1.0.0", "exports": { "design-system-1": "./shared.js", "import": "./alone.js" } }',
    'node_modules/editor/shared.js': "document.title = 'shares the library';",
    'node_modules/editor/alone.js': "document.title = 'brings its own';",
  });
  assert.match(shared.js, /shares the library/, 'A package that can share the library uses the copy the site installed');

  for (const [name, text, lost] of [
    ['unread class', `import '${LIBRARY}/ds1/1-root/controls.css';\ndocument.body.innerHTML = '<p class="ds-card">Hi</p>';`, /uses ds-card,/],
    ['unread token', "document.body.style.color = 'var(--ds-stealth)';", /uses --ds-stealth,/],
  ]) await assert.rejects(firstLoad(consumer, name, { body: '', 'main.js': `import '${LIBRARY}/styles';\nimport 'other';`, ...other({ 'node_modules/other/index.js': text }) }), lost, 'Styles left out for a file the build cannot read must fail it');
  console.log('Partial use checked: side effects, first loads within budget, elements on demand and a failing build for unread names.');
}
