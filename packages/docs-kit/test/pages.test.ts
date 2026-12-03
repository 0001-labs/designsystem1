import { expect, test } from 'vite-plus/test';
import { isPageFile } from '../src/generate';

test('every page and endpoint is a route, and no client script is', () => {
  for (const file of ['play.tsx', 'translations.json.ts', 'resources/[asset].ts', 'resources/fonts/[font].woff2.ts', 'examples/files/[name].html.ts']) expect(isPageFile(`/site/src/pages/${file}`), file).toBe(true);
  for (const file of ['play.client.ts', 'examples/app-frame.client-2.ts', 'play.css']) expect(isPageFile(`/site/src/pages/${file}`), file).toBe(false);
});
