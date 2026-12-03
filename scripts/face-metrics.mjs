import { readFileSync, writeFileSync } from 'node:fs';
import { readFaceMetrics } from '../ds1/1-root/face-correction.ts';

const path = new URL('../ds1/1-root/google-face-metrics.json', import.meta.url);
const metrics = JSON.parse(readFileSync(path, 'utf8'));
const families = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(metrics);

for (const family of families) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400`)).text();
  const url = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!url) throw new Error(`Google Fonts has no face ${family}`);
  metrics[family] = readFaceMetrics(new Uint8Array(await (await fetch(url)).arrayBuffer()));
  console.log(family, metrics[family]);
}
const sorted = Object.fromEntries(Object.entries(metrics).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(path, `${JSON.stringify(sorted, null, 2)}\n`);
