import { Window } from 'happy-dom';
import { expect, test, vi } from 'vite-plus/test';
import { McpSurface, type McpSurfaceHost, type McpSurfaceContext } from '../ds1/extensions/applike/mcp-surface';

function setup(context: McpSurfaceContext = {}) {
  const window = new Window();
  const root = window.document.documentElement as unknown as HTMLElement;
  const host: McpSurfaceHost = {
    connect: vi.fn(async () => {}),
    close: vi.fn(async () => {}),
    getHostContext: () => context,
    callServerTool: vi.fn(async () => ({ structuredContent: { revision: 'next' } })),
    updateModelContext: vi.fn(async () => ({})),
    openLink: vi.fn(async () => ({})),
    requestDisplayMode: vi.fn(async ({ mode }) => ({ mode })),
  };
  const onResult = vi.fn();
  const onContext = vi.fn();
  const beforeTeardown = vi.fn(async () => {});
  const surface = new McpSurface(host, { root, onResult, onContext, beforeTeardown });
  return { surface, root, host, onResult, onContext, beforeTeardown };
}

test('registers result handling before connecting and connects only once', async () => {
  const { host, surface, onResult } = setup();
  const result = { structuredContent: { id: 'record', revision: 'current' } };
  host.connect = vi.fn(async () => { host.ontoolresult?.(result); });
  const first = surface.connect();
  expect(surface.connect()).toBe(first);
  await first;
  expect(onResult).toHaveBeenCalledWith(result);
  expect(host.connect).toHaveBeenCalledTimes(1);
  expect(surface.ready).toBe(true);
});

test('merges partial appearance changes without replacing product typography or language', async () => {
  const { host, surface, root, onContext } = setup({ theme: 'dark', locale: 'ja-JP', displayMode: 'inline' });
  root.style.setProperty('--ds-typeface-regular', 'product-face');
  root.lang = 'en';
  await surface.connect();
  host.onhostcontextchanged?.({ safeAreaInsets: { top: 12, left: -1, right: 0, bottom: NaN } });
  expect(root.dataset.theme).toBe('dark');
  expect(root.style.colorScheme).toBe('dark');
  expect(root.classList.contains('dark-theme')).toBe(true);
  expect(root.style.getPropertyValue('--ds-chat-safe-top')).toBe('12px');
  expect(root.style.getPropertyValue('--ds-chat-safe-left')).toBe('0px');
  expect(root.style.getPropertyValue('--ds-chat-safe-bottom')).toBe('0px');
  expect(root.style.getPropertyValue('--ds-typeface-regular')).toBe('product-face');
  expect(root.lang).toBe('en');
  expect(onContext.mock.lastCall?.[0]).toMatchObject({ locale: 'ja-JP', theme: 'dark' });
});

test('keeps tool errors and revisions intact and never retries writes', async () => {
  const { host, surface } = setup();
  await expect(surface.callTool('save_record', {})).rejects.toThrow('connected');
  await surface.connect();
  const result = { isError: true, structuredContent: { revision: 'newer' }, content: [{ type: 'text', text: 'Conflict' }] };
  host.callServerTool = vi.fn(async () => result);
  const input = { expectedRevision: 'current', requestId: 'stable-request', text: 'Draft' };
  expect(await surface.callTool('save_record', input)).toBe(result);
  expect(host.callServerTool).toHaveBeenCalledExactlyOnceWith({ name: 'save_record', arguments: input });
});

test('shares only supplied context and opens links through the host', async () => {
  const { host, surface } = setup();
  await surface.connect();
  await surface.updateContext('Record a has unsaved edits.');
  expect(host.updateModelContext).toHaveBeenCalledWith({ content: [{ type: 'text', text: 'Record a has unsaved edits.' }] });
  await expect(surface.openLink('javascript:alert(1)')).rejects.toThrow('HTTP');
  expect(host.openLink).not.toHaveBeenCalled();
  await surface.openLink('https://example.com/records/a');
  expect(host.openLink).toHaveBeenCalledWith({ url: 'https://example.com/records/a' });
  host.openLink = vi.fn(async () => ({ isError: true }));
  await expect(surface.openLink('https://example.com')).rejects.toThrow('could not open');
});

test('negotiates only offered display modes and uses the accepted mode', async () => {
  const { host, surface, root } = setup({ displayMode: 'inline', availableDisplayModes: ['inline', 'fullscreen'] });
  await surface.connect();
  await expect(surface.setDisplayMode('pip')).rejects.toThrow('unavailable');
  expect(host.requestDisplayMode).not.toHaveBeenCalled();
  host.requestDisplayMode = vi.fn(async () => ({ mode: 'inline' as const }));
  expect(await surface.setDisplayMode('fullscreen')).toBe('inline');
  expect(root.dataset.chatDisplayMode).toBe('inline');
});

test('teardown waits for product persistence and preserves a refused teardown', async () => {
  const { host, surface, beforeTeardown } = setup();
  await surface.connect();
  beforeTeardown.mockRejectedValueOnce(new Error('Unsaved changes'));
  await expect(host.onteardown?.()).rejects.toThrow('Unsaved changes');
  expect(surface.ready).toBe(true);
  await expect(host.onteardown?.()).resolves.toEqual({});
});

test('closing restores appearance, ignores late callbacks and rejects later operations', async () => {
  const { host, surface, root, onResult } = setup({ theme: 'dark' });
  await surface.connect();
  const lateResult = host.ontoolresult;
  const lateContext = host.onhostcontextchanged;
  await surface.close();
  await surface.close();
  lateResult?.({ structuredContent: {} });
  lateContext?.({ theme: 'light' });
  expect(onResult).not.toHaveBeenCalled();
  expect(root.hasAttribute('data-theme')).toBe(false);
  expect(root.style.colorScheme).toBe('');
  expect(root.classList.contains('dark-theme')).toBe(false);
  expect(host.close).toHaveBeenCalledTimes(1);
  await expect(surface.connect()).rejects.toThrow('closed');
  await expect(surface.updateContext('late')).rejects.toThrow('connected');
});

test('failed initialization releases the host and reports the failure', async () => {
  const { host, surface } = setup();
  host.connect = vi.fn(async () => { throw new Error('Unavailable'); });
  await expect(surface.connect()).rejects.toThrow('Unavailable');
  expect(host.close).toHaveBeenCalledTimes(1);
  expect(host.ontoolresult).toBeUndefined();
  expect(surface.ready).toBe(false);
});

test('closing during initialization cannot resurrect the surface', async () => {
  const { host, surface, root } = setup({ theme: 'dark' });
  let connected!: () => void;
  host.connect = () => new Promise(resolve => { connected = resolve; });
  const connection = surface.connect();
  await surface.close();
  connected();
  await expect(connection).rejects.toThrow('closed while connecting');
  expect(surface.ready).toBe(false);
  expect(root.hasAttribute('data-theme')).toBe(false);
  expect(host.close).toHaveBeenCalledTimes(2);
});
