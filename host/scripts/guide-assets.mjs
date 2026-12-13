import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { inspectPage } from '../../packages/docs-kit/src/inspect.ts';

const dist = join(import.meta.dirname, '../dist');
const routes = JSON.parse(readFileSync(new URL('../../../../Consistency/platform/docs-routes/ds1-paths.json', import.meta.url), 'utf8'));
const site = 'https://designsystem1.com';
const entries = new Set();
const services = new Set();

async function download(url, type) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok || !response.headers.get('content-type')?.includes(type)) {
    throw new Error(`${url} returned ${response.status}, expected ${type}`);
  }
  return response;
}

async function guide(path) {
  const response = await download(site + path, 'text/html');
  if (response.headers.get('x-c9y-docs') !== 'native') throw new Error(`${path} fell back to the host build`);
  const html = await response.text();
  const { assets } = inspectPage(html);
  const files = assets.map(href => new URL(href, response.url)).filter(url => url.origin === site).map(url => url.pathname);
  if (!files.some(file => file.startsWith('/assets/') && file.endsWith('.css')) ||
      !/<script\b[^>]*\bsrc=["'](?:https:\/\/designsystem1\.com)?\/assets\/[^"']+\.js[?"']/i.test(html)) {
    throw new Error(`${path} lacks its stylesheet or startup script`);
  }
  for (const file of files.filter(file => /\.(?:js|css)$/.test(file))) {
    if (file.startsWith('/_c9y/') || file === '/ds1/base/latest.css') services.add(file);
    else entries.add(file.slice(1));
  }
}

if (!routes.length) throw new Error('No public guide routes');
for (let i = 0; i < routes.length; i += 4) await Promise.all(routes.slice(i, i + 4).map(guide));

for (const file of services) {
  const flair = file === '/_c9y/flair.js';
  const response = await download((flair ? 'https://wood-whip-black.c9y.site' : site) + file, file.endsWith('.css') ? 'text/css' : 'javascript');
  if (flair) {
    mkdirSync(join(dist, '_c9y'), { recursive: true });
    writeFileSync(join(dist, file), await response.text());
    entries.add(file.slice(1));
  } else await response.body.cancel();
}

const digest = 'a867e1eeca24004014588fec34c9a70ad638bf9d6ef1f6086c2acd8879ef0c94';
const bundle = execFileSync('vp', ['exec', 'wrangler', 'r2', 'object', 'get', `ds-one-libraries/guides/${digest}.json.gz`, '--remote', '--pipe', '--config', '../wrangler.jsonc'], {
  cwd: join(import.meta.dirname, '../services'), maxBuffer: 16 * 1024 * 1024,
});
if (createHash('sha256').update(bundle).digest('hex') !== digest) throw new Error('Guide archive checksum mismatch');
for (const [name, text] of Object.entries(JSON.parse(gunzipSync(bundle).toString()))) {
  if (!/^[\w.-]+\.(css|js)$/.test(name)) throw new Error(`Invalid guide asset: ${name}`);
  const file = join(dist, 'assets', name);
  if (!existsSync(file)) writeFileSync(file, text);
  else if (readFileSync(file, 'utf8') !== text) throw new Error(`Guide asset collision: ${name}`);
}

const { metafile } = await build({
  absWorkingDir: dist, entryPoints: [...entries], outdir: 'check', format: 'esm',
  bundle: true, write: false, metafile: true,
  plugins: [{
    name: 'guide-files',
    setup(builder) {
      builder.onResolve({ filter: /^\// }, ({ path }) => ({ path: join(dist, path) }));
      builder.onLoad({ filter: /\.js$/ }, ({ path }) => {
        const contents = readFileSync(path, 'utf8');
        const styles = Array.from(contents.matchAll(/["'](assets\/[\w.-]+\.css)["']/g), match => `import "/${match[1]}";`);
        return { contents: styles.join('') + contents };
      });
      builder.onLoad({ filter: /\.(woff2|webp|jpg|svg|png)$/ }, ({ path }) => ({ contents: readFileSync(path), loader: 'file' }));
    },
  }],
});
console.log(`Checked ${routes.length} published guides, ${Object.keys(metafile.inputs).length} release files and ${services.size} service assets`);
