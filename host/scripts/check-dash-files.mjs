import { readdirSync, readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

const root = new URL('../dist/app/', import.meta.url);
const files = readdirSync(root, { recursive: true }).filter(file => /\.(?:js|css)$/.test(file));
if (!files.length) throw new Error('No dash assets were built.');

async function verify(file) {
  const expected = readFileSync(new URL(file, root));
  const type = file.endsWith('.css') ? /^text\/css\b/i : /^(?:text|application)\/javascript\b/i;
  const path = '/app/' + file;
  let problem;
  for (const delay of [0, 5000, 10000, 20000, 30000]) {
    if (delay) await wait(delay);
    try {
      const response = await fetch('https://dash.designsystem1.com' + path, { cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15000) });
      const mime = response.headers.get('content-type') ?? '';
      const bytes = Buffer.from(await response.arrayBuffer());
      if (response.status === 200 && type.test(mime) && expected.equals(bytes)) return;
      problem = response.status === 200 && type.test(mime) ? 'content mismatch' : `${response.status} ${mime}`;
    } catch (error) {
      problem = error.message;
    }
  }
  return `${problem} ${path}`;
}

const failures = (await Promise.all(files.map(verify))).filter(Boolean);
if (failures.length) throw new Error(`dash.designsystem1.com does not serve ${failures.length} app files:\n${failures.join('\n')}`);
console.log(`dash.designsystem1.com serves all ${files.length} app files byte for byte`);
