import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const types = { woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml' };
const folder = (path, pattern) => readdirSync(`${root}${path}`).filter(name => pattern.test(name)).map(name => `${path}/${name}`);
const files = [
  ...[...folder('ds1/1-root/fonts', /^GT-.+\.woff2$/), 'website/src/assets/fonts/OlivettiDot-Regular.woff2'].map(source => ['fonts', source]),
  ...folder('packages/visual-kit/private-assets', /^[a-z0-9-]+\.(png|svg)$/).map(source => ['device', source]),
];
for (const [kind, source] of files) {
  const name = source.split('/').pop();
  execFileSync('vp', ['exec', 'wrangler', 'r2', 'object', 'put', `ds-one-libraries/ds1/licensed/v1/${kind}/${name}`, '--file', `${root}${source}`, '--content-type', types[name.split('.').pop()], '--cache-control', 'public, max-age=31536000, immutable', '--remote', '--config', '../wrangler.jsonc'], { cwd: fileURLToPath(new URL('../services/', import.meta.url)), stdio: 'inherit' });
}
