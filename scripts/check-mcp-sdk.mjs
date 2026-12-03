import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { Window } from 'happy-dom';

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
  const compiled = join(directory, 'surface.mjs');
  await build({ entryPoints: [source], outfile: compiled, format: 'esm', platform: 'node', bundle: true });
  const { McpSurface } = await import(pathToFileURL(compiled).href);
  const { App } = await import(pathToFileURL(sdk).href);
  const sent = [];
  const transport = {
    async start() {},
    async close() { this.onclose?.(); },
    async send(message) {
      sent.push(message);
      if (!message.method || message.id === undefined) return;
      const result = message.method === 'ui/initialize'
        ? { protocolVersion: message.params.protocolVersion, hostInfo: { name: 'Contract host', version: '1.0.0' }, hostCapabilities: { serverTools: {}, openLinks: {} }, hostContext: { theme: 'dark', displayMode: 'inline', availableDisplayModes: ['inline', 'fullscreen'] } }
        : message.method === 'tools/call'
          ? { content: [], structuredContent: { revision: 'next' } }
          : message.method === 'ui/request-display-mode' ? { mode: 'fullscreen' } : {};
      queueMicrotask(() => this.onmessage?.({ jsonrpc: '2.0', id: message.id, result }));
    },
  };
  const app = new App({ name: 'Contract surface', version: '1.0.0' }, {}, { autoResize: false });
  const connect = app.connect.bind(app);
  app.connect = () => connect(transport);
  const window = new Window();
  let received;
  const delivered = new Promise(resolve => { received = resolve; });
  const surface = new McpSurface(app, { root: window.document.documentElement, onResult: received });
  await surface.connect();
  assert.equal(surface.ready, true);
  assert.equal(window.document.documentElement.dataset.theme, 'dark');
  transport.onmessage({ jsonrpc: '2.0', method: 'ui/notifications/tool-result', params: { content: [], structuredContent: { id: 'record' } } });
  assert.deepEqual((await delivered).structuredContent, { id: 'record' });
  assert.deepEqual((await surface.callTool('read_record', { id: 'record' })).structuredContent, { revision: 'next' });
  await surface.updateContext('Record is current.');
  await surface.openLink('https://example.com/records/a');
  assert.equal(await surface.setDisplayMode('fullscreen'), 'fullscreen');
  assert.deepEqual(sent.filter(message => message.method).map(message => message.method), ['ui/initialize', 'ui/notifications/initialized', 'tools/call', 'ui/update-model-context', 'ui/open-link', 'ui/request-display-mode']);
  await surface.close();
  assert.equal(surface.ready, false);
  await window.happyDOM.close();
  console.log('MCP Apps SDK contract passed: types, initialization, results, tools, context, links, display mode and close.');
} finally {
  rmSync(directory, { recursive: true, force: true });
}
