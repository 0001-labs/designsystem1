import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { inspectPage } from '../../packages/docs-kit/src/inspect.ts';

const dist = join(import.meta.dirname, '../dist');
const routes = JSON.parse(readFileSync(join(dist, 'docs-pages/pages.json'), 'utf8'));
const site = 'https://designsystem1.com';
const entries = new Set(['/_c9y/flair.js']);
const services = new Set();

async function download(url, type) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok || !response.headers.get('content-type')?.includes(type)) {
    throw new Error(`${url} returned ${response.status}, expected ${type}`);
  }
  return response;
}

if (!routes.length) throw new Error('No public guide routes');
const assetsOnDisk = readdirSync(join(dist, 'assets'));
const fonts = ['Regular', 'Medium'].map(weight => {
  const files = assetsOnDisk.filter(file => file.startsWith(`GT-America-Standard-${weight}-`) && file.endsWith('.woff2'));
  if (files.length !== 1) throw new Error(`Expected one ${weight} guide font`);
  return `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${files[0]}">`;
}).join('');
for (const { path } of routes) {
  const page = join(dist, path, 'index.html');
  const html = readFileSync(page, 'utf8');
  if (!html.includes(fonts)) writeFileSync(page, html.replace('<link rel="stylesheet"', fonts + '<link rel="stylesheet"'));
  const { assets } = inspectPage(html);
  const files = assets.map(href => new URL(href, site + path)).filter(url => url.origin === site).map(url => url.pathname);
  if (!files.some(file => file.startsWith('/assets/') && file.endsWith('.css')) ||
      !/<script\b[^>]*\bsrc=["'](?:https:\/\/designsystem1\.com)?\/assets\/[^"']+\.js[?"']/i.test(html)) {
    throw new Error(`${path} lacks its stylesheet or startup script`);
  }
  for (const file of files.filter(file => /\.(?:js|css)$/.test(file))) {
    if (file === '/ds1/base/latest.css') services.add(file);
    else entries.add(file.slice(1));
  }
}

for (const file of services) {
  const response = await download(site + file, 'text/css');
  await response.body.cancel();
}

const { metafile } = await build({
  absWorkingDir: dist, entryPoints: [...entries], outdir: 'check', format: 'esm',
  bundle: true, write: false, metafile: true,
  plugins: [{
    name: 'guide-files',
    setup(builder) {
      builder.onResolve({ filter: /^\// }, ({ path }) => ({ path: join(dist, path) }));
      builder.onLoad({ filter: /\.js$/ }, async ({ path }) => {
        const file = relative(dist, path);
        if (file.startsWith('_c9y/')) {
          if (!/^_c9y\/(?:[\w-]+\/)*[\w.-]+\.js$/.test(file)) throw new Error(`Invalid service asset: ${file}`);
          const response = await download('https://wood-whip-black.c9y.site/' + file, 'javascript');
          mkdirSync(dirname(path), { recursive: true });
          writeFileSync(path, await response.text());
          services.add('/' + file);
        }
        const contents = readFileSync(path, 'utf8');
        const styles = Array.from(contents.matchAll(/["'](assets\/[\w.-]+\.css)["']/g), match => `import "/${match[1]}";`);
        return { contents: styles.join('') + contents };
      });
      builder.onLoad({ filter: /\.(woff2|webp|jpg|svg|png)$/ }, ({ path }) => ({ contents: readFileSync(path), loader: 'file' }));
    },
  }],
});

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

console.log(`Checked ${routes.length} built guides, ${Object.keys(metafile.inputs).length} release files and ${services.size} service assets`);
