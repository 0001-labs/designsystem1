import './build-interface-catalog';
import { mkdir, writeFile, copyFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { PRODUCTS, drawingSvg, packIco } from '../website/src/lib/icons/studio';
const require = createRequire(new URL('../website/package.json', import.meta.url));
const sharp = require('sharp');
const destination = new URL('../website/public/icons/', import.meta.url);
const MARK_SOURCE = 'https://vi.0001.dev/asset/xozpaW';
await mkdir(destination, { recursive: true });
const writeFavicons = async (key: string, svg: string) => {
  await writeFile(new URL(key + '.svg', destination), svg);
  const images = await Promise.all([16, 32, 48, 256].map(async size => ({ size, bytes: new Uint8Array(await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()) })));
  await writeFile(new URL(key + '.ico', destination), packIco(images));
  await writeFile(new URL(key + '.png', destination), await sharp(Buffer.from(svg)).resize(512, 512).png().toBuffer());
};
const response = await fetch(MARK_SOURCE);
if (!response.ok || !response.headers.get('Content-Type')?.startsWith('image/svg+xml')) throw new Error(`The mark could not be read from ${MARK_SOURCE} (${response.status}).`);
const mark = await response.text();
await writeFavicons('design-system-1', mark);
for (const preset of PRODUCTS) await writeFavicons(preset.key, drawingSvg(preset));
for (const key of ['0001', '0001-light', '0001-dark']) {
  await writeFavicons(key, await readFile(new URL(`../website/src/lib/icons/brands/${key}.svg`, import.meta.url), 'utf8'));
}
await writeFile(new URL('apple-touch-icon.png', destination), await sharp(Buffer.from(mark)).resize(156, 156).extend({ top: 12, bottom: 12, left: 12, right: 12, background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer());
await copyFile(new URL('design-system-1.ico', destination), new URL('../favicon.ico', destination));
await copyFile(new URL('design-system-1.svg', destination), new URL('../favicon.svg', destination));
console.log(`Built ${PRODUCTS.length + 1} favicon sets.`);

const apps = JSON.parse(await readFile(new URL("../ds1/x-icon/app-catalog.json", import.meta.url), "utf8"));
await mkdir(new URL("apps/", destination), { recursive: true });
for (const app of apps) {
  await copyFile(new URL(`../ds1/x-icon/app-${app.key}.svg`, import.meta.url), new URL(`apps/${app.key}.svg`, destination));
}
await copyFile(new URL("../ds1/x-icon/app-catalog.json", import.meta.url), new URL("apps/catalog.json", destination));
