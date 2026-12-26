import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const types = { woff2: 'font/woff2', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml' };
const folder = (path, pattern) => readdirSync(`${root}${path}`).filter(name => pattern.test(name)).map(name => `${path}/${name}`);
const files = [
  ...[...folder('ds1/1-root/fonts', /^GT-.+\.woff2$/), 'website/src/assets/fonts/OlivettiDot-Regular.woff2'].map(source => ['fonts', source]),
  ...folder('packages/visual-kit/private-assets', /^[a-z0-9-]+\.(png|svg)$/).map(source => ['device', source]),
];
const smaller = mkdtempSync(join(tmpdir(), 'device-'));
for (const source of folder('packages/visual-kit/private-assets', /\.png$/)) {
  const target = join(smaller, source.split('/').pop().replace(/png$/, 'webp'));
  execFileSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', '-m', '6', '-sharp_yuv', `${root}${source}`, '-o', target]);
  files.push(['device', target]);
}
for (const [kind, source] of files) {
  const name = source.split('/').pop();
  execFileSync('vp', ['exec', 'wrangler', 'r2', 'object', 'put', `ds-one-libraries/ds1/licensed/v1/${kind}/${name}`, '--file', source.startsWith('/') ? source : `${root}${source}`, '--content-type', types[name.split('.').pop()], '--cache-control', 'public, max-age=31536000, immutable', '--remote', '--config', '../wrangler.jsonc'], { cwd: fileURLToPath(new URL('../services/', import.meta.url)), stdio: 'inherit' });
}
