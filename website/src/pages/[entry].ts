import { publicPath } from '../../../scripts/public-modules.mjs';
import { readFileSync } from 'node:fs';

const entries = ['ds1.css', 'ds1.js'];
export const getStaticPaths = () => entries.map(entry => ({ params: { entry } }));

export const GET = ({ params }: { params: { entry: string } }) => {
  if (!entries.includes(params.entry)) return new Response('Not found', { status: 404 });
  const body = publicPath(readFileSync(new URL(`../../../${params.entry}`, import.meta.url), 'utf8'))
    .replace('./dist/design-system-1.css', './resources/component-bundle.css')
    .replaceAll('./ds1/1-root/', './resources/')
    .replace('./dist/', './resources/');
  return new Response(body, { headers: { 'Content-Type': params.entry.endsWith('.css') ? 'text/css' : 'text/javascript' } });
};
