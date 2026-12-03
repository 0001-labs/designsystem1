export type McpDisplayMode = 'inline' | 'fullscreen' | 'pip';

export interface McpSurfaceContext {
  [key: string]: unknown;
  theme?: 'light' | 'dark';
  locale?: string;
  timeZone?: string;
  displayMode?: McpDisplayMode;
  availableDisplayModes?: McpDisplayMode[];
  safeAreaInsets?: { top: number; right: number; bottom: number; left: number };
}

export interface McpSurfaceResult {
  isError?: boolean;
  structuredContent?: unknown;
  content?: unknown[];
}

export interface McpSurfaceHost<Result extends McpSurfaceResult = McpSurfaceResult> {
  connect: () => Promise<void>;
  close: () => Promise<void>;
  getHostContext: () => McpSurfaceContext | undefined;
  onhostcontextchanged?: (context: McpSurfaceContext) => void;
  ontoolresult?: (result: Result) => void;
  onteardown?: (...args: never[]) => unknown;
  callServerTool: (input: { name: string; arguments: Record<string, unknown> }) => Promise<Result>;
  updateModelContext: (input: { content: { type: 'text'; text: string }[] }) => Promise<unknown>;
  openLink: (input: { url: string }) => Promise<{ isError?: boolean }>;
  requestDisplayMode: (input: { mode: McpDisplayMode }) => Promise<{ mode: McpDisplayMode }>;
}

export interface McpSurfaceOptions<Result extends McpSurfaceResult = McpSurfaceResult> {
  root: HTMLElement;
  onResult: (result: Result) => void;
  onContext?: (context: Readonly<McpSurfaceContext>) => void;
  beforeTeardown?: () => void | Promise<void>;
}

export class McpSurface<Result extends McpSurfaceResult = McpSurfaceResult> {
  private state: 'idle' | 'connecting' | 'ready' | 'closed' = 'idle';
  private context: McpSurfaceContext = {};
  private connection?: Promise<void>;
  private closing?: Promise<void>;
  private restore: () => void;

  constructor(private host: McpSurfaceHost<Result>, private options: McpSurfaceOptions<Result>) {
    const root = options.root;
    const attributes = ['data-theme', 'data-chat-display-mode'].map(name => [name, root.getAttribute(name)] as const);
    const classes = ['light-theme', 'dark-theme'].map(name => [name, root.classList.contains(name)] as const);
    const properties = ['color-scheme', '--lightningcss-light', '--lightningcss-dark', ...['top', 'right', 'bottom', 'left'].map(side => `--ds-chat-safe-${side}`)]
      .map(name => [name, root.style.getPropertyValue(name), root.style.getPropertyPriority(name)] as const);
    this.restore = () => {
      for (const [name, present] of classes) root.classList.toggle(name, present);
      for (const [name, value] of attributes) {
        if (value === null) root.removeAttribute(name);
        else root.setAttribute(name, value);
      }
      for (const [name, value, priority] of properties) {
        if (value) root.style.setProperty(name, value, priority);
        else root.style.removeProperty(name);
      }
    };
  }

  get ready() { return this.state === 'ready'; }

  connect(): Promise<void> {
    if (this.state === 'closed') return Promise.reject(new Error('This surface is closed. Create a new surface to reconnect.'));
    if (this.connection) return this.connection;
    this.state = 'connecting';
    this.host.ontoolresult = result => {
      if (this.state !== 'closed') this.options.onResult(result);
    };
    this.host.onhostcontextchanged = context => this.applyContext(context);
    this.host.onteardown = async () => {
      await this.options.beforeTeardown?.();
      return {};
    };
    this.connection = this.host.connect().then(async () => {
      if (this.state === 'closed') {
        await this.host.close();
        throw new Error('The surface closed while connecting.');
      }
      this.state = 'ready';
      this.applyContext(this.host.getHostContext() ?? {});
    }).catch(async error => {
      await this.close();
      throw error;
    });
    return this.connection;
  }

  private applyContext(change: McpSurfaceContext) {
    if (this.state === 'closed') return;
    this.context = { ...this.context, ...change };
    const root = this.options.root;
    if (this.context.theme) {
      root.dataset.theme = this.context.theme;
      root.style.colorScheme = this.context.theme;
      root.classList.toggle('light-theme', this.context.theme === 'light');
      root.classList.toggle('dark-theme', this.context.theme === 'dark');
      root.style.setProperty('--lightningcss-light', this.context.theme === 'light' ? 'initial' : ' ');
      root.style.setProperty('--lightningcss-dark', this.context.theme === 'dark' ? 'initial' : ' ');
    }
    if (this.context.displayMode) root.dataset.chatDisplayMode = this.context.displayMode;
    if (this.context.safeAreaInsets) {
      for (const side of ['top', 'right', 'bottom', 'left'] as const) {
        const value = this.context.safeAreaInsets[side];
        root.style.setProperty(`--ds-chat-safe-${side}`, `${Number.isFinite(value) ? Math.max(0, value) : 0}px`);
      }
    }
    this.options.onContext?.(this.context);
  }

  private requireConnection() {
    if (!this.ready) throw new Error('Open this surface in a connected chat host first.');
  }

  async callTool(name: string, args: Record<string, unknown>) {
    this.requireConnection();
    return this.host.callServerTool({ name, arguments: args });
  }

  async updateContext(text: string) {
    this.requireConnection();
    await this.host.updateModelContext({ content: [{ type: 'text', text }] });
  }

  async openLink(url: string) {
    this.requireConnection();
    if (!['https:', 'http:'].includes(new URL(url).protocol)) throw new Error('Use an HTTP or HTTPS link.');
    const result = await this.host.openLink({ url });
    if (result.isError) throw new Error('The host could not open this link.');
  }

  async setDisplayMode(mode: McpDisplayMode) {
    this.requireConnection();
    if (!this.context.availableDisplayModes?.includes(mode)) throw new Error('This display mode is unavailable in the host.');
    const result = await this.host.requestDisplayMode({ mode });
    this.applyContext({ displayMode: result.mode });
    return result.mode;
  }

  close(): Promise<void> {
    if (this.closing) return this.closing;
    this.state = 'closed';
    this.host.ontoolresult = undefined;
    this.host.onhostcontextchanged = undefined;
    this.host.onteardown = undefined;
    this.restore();
    this.closing = this.host.close();
    return this.closing;
  }
}
