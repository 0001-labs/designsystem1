import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createSourceFile, isExportDeclaration, isImportDeclaration, isStringLiteral, ScriptTarget } from 'typescript';
import { docRefusal, fromEditable, renderDoc, toEditable, type DocPage } from '../shared/doc-pages';
import { isPublicComponent } from '../ds1/1-root/component-visibility';

const root = resolve(import.meta.dirname, '..'), built = join(root, 'website/dist/docs-pages');
const walk = (directory: string): string[] => readdirSync(directory).flatMap(name => {
  const path = join(directory, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const SHELLS = new Set(['/libraries/design-system-1/', '/libraries/playground/', '/2-core/toast/', '/extensions/native/android/']);
const ANDROID_NOTICE = new Set(['/extensions/', '/extensions/native/', '/extensions/native/android/']);
const COVERED: Record<string, string> = { window: '/visual-kit/', 'device-bezel': '/visual-kit/', 'app-chrome': '/visual-kit/' };
const MIN_WORDS = 60;

const pages = walk(built).filter(file => !file.endsWith('pages.json')).map(file => JSON.parse(readFileSync(file, 'utf8')) as DocPage);
const failures: string[] = [];
const fail = (page: string, why: string) => failures.push(`${page.padEnd(36)} ${why}`);

for (const path of ['/', '/1-root/shape/', '/2-core/button/']) {
  const dist = join(root, 'website/dist');
  const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
  const visited = new Set<string>();
  const bytes = { css: 0, js: 0 };
  const add = (url: URL) => {
    if (url.origin !== 'https://designsystem1.com' || visited.has(url.pathname)) return;
    const kind = /\.(css|js)$/.exec(url.pathname)?.[1] as keyof typeof bytes | undefined;
    if (!kind || !url.pathname.startsWith('/assets/')) return;
    visited.add(url.pathname);
    const file = readFileSync(join(dist, url.pathname));
    bytes[kind] += gzipSync(file).byteLength;
    if (kind !== 'js') return;
    const source = createSourceFile(url.pathname, file.toString(), ScriptTarget.Latest);
    for (const statement of source.statements) {
      if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) continue;
      const specifier = statement.moduleSpecifier;
      if (specifier && isStringLiteral(specifier)) add(new URL(specifier.text, url));
    }
  };
  for (const match of html.matchAll(/<(?:link|script)\b[^>]*\b(?:href|src)="(\/assets\/[^"]+)"/g)) {
    add(new URL(match[1]!, 'https://designsystem1.com'));
  }
  const styles = [...visited].filter(file => file.endsWith('.css'));
  if (styles.length > 1) fail(path, `startup links ${styles.length} built stylesheets (budget 1)`);
  if (visited.size > 30) fail(path, `startup loads ${visited.size} scripts and stylesheets (budget 30)`);
  if (bytes.css > 81_000) fail(path, `startup CSS is ${bytes.css} gzip bytes (budget 81,000)`);
  if (bytes.js > 200_000) fail(path, `startup JavaScript is ${bytes.js} gzip bytes (budget 200,000)`);
}

for (const page of pages) {
  const prose = page.blocks.filter(block => block.kind === 'text' && !block.source.startsWith('```')).map(block => block.source).join(' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  if (!page.description) fail(page.path, 'no description');
  if (!SHELLS.has(page.path) && words < MIN_WORDS) fail(page.path, `only ${words} words`);
  if (/\b(?:TODO|TBD)\b|lorem ipsum/i.test(prose) || (!ANDROID_NOTICE.has(page.path) && /coming soon/i.test(prose))) fail(page.path, 'left to do');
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
