import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { Script } from 'node:vm';
import { inspectPage } from '../packages/docs-kit/src/inspect';
import { gzipSync } from 'node:zlib';
import { createSourceFile, isExportDeclaration, isImportDeclaration, isStringLiteral, ScriptTarget } from 'typescript';
import { docRefusal, fromEditable, renderDoc, toEditable, type DocPage } from '../shared/doc-pages';
import { isPublicComponent } from '../ds1/1-root/component-visibility';

const root = resolve(import.meta.dirname, '..'), built = join(root, 'website/dist/docs-pages');
const walk = (directory: string): string[] => readdirSync(directory).flatMap(name => {
  const path = join(directory, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const SHELLS = new Set(['/libraries/design-system-1/', '/libraries/playground/', '/extensions/native/android/']);
const ANDROID_NOTICE = new Set(['/extensions/', '/extensions/native/', '/extensions/native/android/']);
const COVERED: Record<string, string> = { activity: '/2-core/loading/', window: '/visual-kit/', 'device-bezel': '/visual-kit/', 'app-chrome': '/visual-kit/' };
const MIN_WORDS = 60;
const MAX_WORDS = 1000;
const LONGER = JSON.parse(readFileSync(join(root, 'scripts/longer-guides.json'), 'utf8')) as Record<string, number>;

const pages = walk(built).filter(file => !file.endsWith('pages.json')).map(file => JSON.parse(readFileSync(file, 'utf8')) as DocPage);
const failures: string[] = [];
const fail = (page: string, why: string) => failures.push(`${page.padEnd(36)} ${why}`);

const dist = join(root, 'website/dist');
const cache = new Map<string, { bytes: number; imports: URL[]; grid: boolean }>();
function asset(url: URL) {
  const cached = cache.get(url.pathname);
  if (cached) return cached;
  const file = readFileSync(join(dist, url.pathname));
  const imports: URL[] = [];
  if (url.pathname.endsWith('.js')) {
    const source = createSourceFile(url.pathname, file.toString(), ScriptTarget.Latest);
    for (const statement of source.statements) {
      if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) continue;
      const specifier = statement.moduleSpecifier;
      if (specifier && isStringLiteral(specifier)) imports.push(new URL(specifier.text, url));
    }
  }
  const result = { bytes: gzipSync(file).byteLength, imports, grid: file.includes('data-ds-grid-ready') };
  cache.set(url.pathname, result);
  return result;
}

function startup(assets: string[], scripts: string[]) {
  const visited = new Set<string>();
  let css = 0, js = scripts.length ? gzipSync(scripts.join('\n')).length : 0;
  function add(url: URL) {
    if (url.origin !== 'https://designsystem1.com' || visited.has(url.pathname)) return;
    if (!/^\/assets\/.*\.(css|js)$/.test(url.pathname)) return;
    visited.add(url.pathname);
    const { bytes, imports } = asset(url);
    if (url.pathname.endsWith('.js')) js += bytes;
    else css += bytes;
    imports.forEach(add);
  }
  assets.forEach(href => add(new URL(href, 'https://designsystem1.com')));
  return { css, js, visited };
}

for (const file of walk(dist).filter(file => file.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes('src="/assets/')) continue;
  const scripts = [...html.matchAll(/<script[^>]* src="(\/assets\/[^"]+\.js)"/g)].map(match => match[1]!);
  if (!scripts.length) continue;
  const { visited } = startup(scripts, []);
  if (![...visited].some(path => cache.get(path)?.grid) || !html.includes('blocking="render"')) {
    fail(relative(dist, file), 'Load the shared page scale and five-G grid in the first module.');
  }
}

const play = inspectPage(readFileSync(join(dist, 'play/index.html'), 'utf8'));
const editor = startup(play.assets, play.scripts);
if (!editor.js || editor.js > 270_000) fail('/play/', `startup JavaScript is ${editor.js} gzip bytes (budget 270,000)`);

const sizes: number[] = [];
const checkedLinks = new Set<string>();
for (const path of [...pages.map(page => page.path), '/architecture/']) {
  const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
  const page = inspectPage(html);
  if (!page.title || !page.article) fail(path, 'missing title or article in HTML');
  const links = new Set(page.sidebar);
  const missing = pages.filter(doc => !links.has(doc.path));
  if (missing.length) fail(path, `missing sidebar links: ${missing.map(doc => doc.path).join(', ')}`);
  if (links.size !== page.sidebar.length) fail(path, 'duplicate sidebar links');
  for (const link of page.sidebar) {
    if (!link.startsWith('/') || checkedLinks.has(link)) continue;
    checkedLinks.add(link);
    if (!existsSync(join(dist, link, 'index.html'))) fail(path, `broken sidebar link ${link}`);
  }
  for (const link of page.contents) {
    if (!page.ids.has(decodeURIComponent(link.slice(1)))) fail(path, `missing section ${link}`);
  }
  if (page.source < page.examples) fail(path, 'example code unavailable without scripts');

  const { css, js, visited } = startup(page.assets, page.scripts);
  sizes.push(js);
  const interactive = /^\/(start-here\/examples|extensions\/(viskit|flair(-reference)?))\//.test(path);
  const budget = interactive ? 85_000 : 18_000;
  const styles = [...visited].filter(file => file.endsWith('.css'));
  if (styles.length > 1) fail(path, `startup links ${styles.length} built stylesheets (budget 1)`);
  if (visited.size > (interactive ? 30 : 16)) fail(path, `startup loads ${visited.size} scripts and stylesheets`);
  if (css > 35_000) fail(path, `startup CSS is ${css} gzip bytes (budget 35,000)`);
  if (js > budget) fail(path, `startup JavaScript is ${js} gzip bytes (budget ${budget})`);
}
sizes.sort((a, b) => a - b);
console.log(`docs-audit: ${sizes.length} HTML pages, median startup JS ${sizes[Math.floor(sizes.length / 2)]} gzip bytes`);

const layouts = join(dist, 'examples/layouts');
for (const name of readdirSync(layouts)) {
  const html = readFileSync(join(layouts, name, 'index.html'), 'utf8');
  if (!/<main id="sample"[^>]*>\s*</.test(html) || /<main id="sample"[^>]*>\s*<\/main>/.test(html)) fail(name, 'empty layout HTML');
  for (const code of inspectPage(html).scripts) new Script(code, { filename: name });
}

for (const page of pages) {
  const writing = page.blocks.filter(block => block.kind === 'text' && !block.source.startsWith('```')).map(block => block.source).join(' ');
  const words = writing.split(/\s+/).filter(Boolean).length;
  if (!page.description) fail(page.path, 'no description');
  if (!SHELLS.has(page.path) && words < MIN_WORDS) fail(page.path, `only ${words} words`);
  if (!page.path.endsWith('-reference/') && words > (LONGER[page.path] ?? MAX_WORDS)) fail(page.path, `${words} words (at most ${LONGER[page.path] ?? MAX_WORDS}). Shorten it, or move the details to a linked reference`);
  if (LONGER[page.path] && words <= MAX_WORDS) fail(page.path, 'is within the limit: take it out of scripts/longer-guides.json');
  if (/\b(?:TODO|TBD)\b|lorem ipsum/i.test(writing) || (!ANDROID_NOTICE.has(page.path) && /coming soon/i.test(writing))) fail(page.path, 'left to do');
  if (!page.blocks.length) fail(page.path, 'no blocks');
  const { text } = toEditable(page, page.source);
  const back = fromEditable(page, text).replace(/\s+/g, ' ').trim();
  if (back !== page.source.replace(/\s+/g, ' ').trim()) fail(page.path, 'Aa does not save it back as it was');
  const refusal = docRefusal(page, page.source);
  if (refusal) fail(page.path, `Aa cannot read it: ${refusal}`);
  if (/^\s*<[A-Za-z]/m.test(text.replace(/```[\s\S]*?```/g, ''))) fail(page.path, 'markup left in the words');
  const rebuilt = renderDoc(page, page.source).html;
  for (const block of page.blocks) if (!rebuilt.includes(block.html)) { fail(page.path, 'a block is not redrawn from the build'); break; }
}

const paths = new Set(pages.map(page => page.path));
for (const layer of ['2-core', '3-unit', '4-page']) for (const file of readdirSync(join(root, 'ds1', layer))) {
  const name = /^ds-(.+)\.ts$/.exec(file)?.[1];
  if (!name || name.endsWith('.test') || !isPublicComponent(name)) continue;
  if (!paths.has(COVERED[name] ?? `/${layer}/${name}/`)) fail(`${relative(root, join('ds1', layer, file))}`, 'a component with no page');
}

console.log(`docs-audit: ${pages.length} pages, ${failures.length} short`);
for (const failure of failures) console.log(`  ${failure}`);
if (failures.length) process.exit(1);
