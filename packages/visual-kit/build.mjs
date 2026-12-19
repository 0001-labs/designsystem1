import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { build } from 'vite';

const here = import.meta.dirname;
const dist = resolve(here, '../../website/dist');
const out = resolve(dist, 'private-app');
const assets = async file => JSON.parse(await readFile(resolve(here, file), 'utf8'));
const bezels = await assets('bezel-imports.json');
const status = await assets('status-imports.json');

await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir: out,
    emptyOutDir: false,
    lib: { entry: resolve(here, 'preview.ts'), formats: ['es'], fileName: () => 'visual-kit.js', cssFileName: 'visual-kit' },
  },
});

for (const asset of [...bezels, ...status]) {
  const file = basename(asset.file ?? asset.asset);
  const bytes = await readFile(resolve(here, 'private-assets', file));
  if (createHash('sha256').update(bytes).digest('hex') !== asset.sha256) throw new Error(`Preview asset differs: ${file}`);
  await writeFile(resolve(out, file), bytes);
}
await copyFile(resolve(here, 'index.html'), resolve(out, 'visual-kit.html'));
await copyFile(resolve(here, 'orders.html'), resolve(out, 'orders.html'));
console.log(`VisKit: ${bezels.length} verified bezels in the owner-only preview.`);

const resources = resolve(dist, 'resources');
await mkdir(resources, { recursive: true });
await copyFile(resolve(here, '../../ds1/extensions/viskit/browser-icons.LICENSE'), resolve(resources, 'browser-icons.LICENSE'));

const publicExample = resolve(dist, 'examples/visual-kit');
await mkdir(publicExample, { recursive: true });
for (const file of ['iphone-17-pro-max-deep-blue.png', 'status-wifi.svg', 'status-battery.svg']) {
  await copyFile(resolve(out, file), resolve(publicExample, file));
}
