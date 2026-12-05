import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

if (!process.argv[2]) throw new Error('Pass the folder of an application with the MCP Apps SDK and its peers installed.');
const sdk = createRequire(join(resolve(process.argv[2]), 'package.json')).resolve('@modelcontextprotocol/ext-apps');
const directory = mkdtempSync(join(tmpdir(), 'ds1-mcp-contract-'));
try {
  const source = resolve('ds1/extensions/applike/mcp-surface.ts');
  const check = join(directory, 'consumer.ts');
  writeFileSync(check, [
    `import type { App } from ${JSON.stringify(sdk)};`,
    `import { McpSurface } from ${JSON.stringify(source.replace(/\.ts$/, ''))};`,
    'export function connect(app: App, root: HTMLElement) {',
    '  return new McpSurface(app, { root, onResult: result => { void result.structuredContent; } });',
    '}',
  ].join('\n'));
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), check, '--noEmit', '--strict', '--skipLibCheck', '--target', 'ES2022', '--module', 'ESNext', '--moduleResolution', 'bundler', '--types', 'node', '--typeRoots', resolve('node_modules/@types')], { stdio: 'inherit' });
  console.log('MCP Apps SDK TypeScript compatibility passed.');
} finally {
  rmSync(directory, { recursive: true, force: true });
}
