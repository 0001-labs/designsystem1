import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../../../../ds1/1-root/', import.meta.url);
const dist = new URL('../../../../dist/', import.meta.url);
const styles = ['one.css', 'grid.css', 'page-navigation.css', 'text.css', 'component-tokens.css', 'component-metrics.css', 'component-appearance.css', 'motion.css', 'fonts.css', 'inter-arrows.css', 'palette.css', 'prose.css'];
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
      : readFileSync(new URL(file, styles.includes(name) ? root : dist), 'utf8');
  return new Response(body, { headers: { 'Content-Type': name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
};
