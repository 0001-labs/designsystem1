import { filesUnder, publicPath } from '../../../../scripts/public-modules.mjs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../../../../ds1/1-root/', import.meta.url);
const sheets = new Map(filesUnder(fileURLToPath(root), /\.css$/).map(path => [publicPath(path), path]));
const dist = new URL('../../../../dist/', import.meta.url);
const styles = ['one.css', 'grid.css', 'page-navigation.css', 'text.css', 'component-tokens.css', 'component-metrics.css', 'component-appearance.css', 'fonts.css', 'palette.css', 'prose.css'];
const scripts = readdirSync(dist).filter(file => file.endsWith('.js') && (file.startsWith('design-system-1.bundle') || /-[\w-]+\.js$/.test(file)));
const assets = [...styles, ...scripts, 'component-bundle.css', 'design-system-1.js', 'design-system-1.css'];
export const getStaticPaths = () => [...new Set(assets)].map(asset => ({ params: { asset } }));
export const GET = ({ params }: { params: { asset?: string } }) => {
  const name = params.asset;
  if (!name || !assets.includes(name)) return new Response('Not found', { status: 404 });
  const file = name === 'component-bundle.css' ? 'design-system-1.css' : name;
  const body = name === 'design-system-1.css'
    ? '@import "../ds1.css";'
    : name === 'design-system-1.js'
      ? 'export * from "../ds1.js";'
      : readFileSync(new URL(styles.includes(name) ? sheets.get(file) ?? file : file, styles.includes(name) ? root : dist), 'utf8');
  const rebased = styles.includes(name) ? body.replace(/((?:@import\s*|url\(\s*)["'])(\.[^"']+)(["'])/g, (_match, before, address, after) => {
    const path = publicPath(posix.normalize(posix.join(posix.dirname(sheets.get(file) ?? file), address)));
    const relative = posix.relative(posix.dirname(file), path);
    return before + (relative.startsWith('.') ? relative : './' + relative) + after;
  }) : body;
  return new Response(rebased, { headers: { 'Content-Type': name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
};
