import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const output = new URL('../node_modules/.cache/paper/', import.meta.url);
await mkdir(output, { recursive: true });

async function tile(name, seed, kind, depth, soft = 0) {
  const size = 128;
  let s = seed >>> 0;
  const random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  let values = new Float32Array(size * size);
  for (let i = 0; i < values.length; i++) values[i] = (random() + random() + random()) / 3 - 0.5;
  if (soft) {
    const out = new Float32Array(values.length);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let sum = 0;
      let n = 0;
      for (let dy = -soft; dy <= soft; dy++) for (let dx = -soft * 2; dx <= soft * 2; dx++) {
        sum += values[((y + dy + size) % size) * size + ((x + dx + size) % size)];
        n++;
      }
      out[y * size + x] = sum / Math.sqrt(n);
    }
    values = out;
  }
  const pixels = Buffer.alloc(size * size);
  for (let i = 0; i < pixels.length; i++) {
    const speck = Math.min(255, Math.abs(values[i]) * depth);
    pixels[i] = Math.round(kind === 'paper' ? 255 - speck : speck);
  }
  await sharp(pixels, { raw: { width: size, height: size, channels: 1 } })
    .webp({ quality: 65 }).toFile(fileURLToPath(new URL(name + '.webp', output)));
}

await Promise.all([
  tile('grain', 71, 'paper', 150),
  tile('fibre', 1957, 'paper', 110, 2),
  tile('ink', 4712, 'ink', 190),
]);
