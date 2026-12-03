import { readdirSync } from 'node:fs';

const root = new URL('../dist/app/', import.meta.url);
const files = readdirSync(root, { recursive: true }).filter(file => /\.(?:js|css)$/.test(file));
const failures = (await Promise.all(files.map(async file => {
  const response = await fetch(`https://dash.designsystem1.com/app/${file}`, { cache: 'no-store' });
  return response.ok && /javascript|css/.test(response.headers.get('content-type') ?? '') ? null : `${response.status} /app/${file}`;
}))).filter(Boolean);
if (failures.length) throw new Error(`dash.designsystem1.com does not serve ${failures.length} app files:\n${failures.join('\n')}`);
console.log(`dash.designsystem1.com serves all ${files.length} app files`);
