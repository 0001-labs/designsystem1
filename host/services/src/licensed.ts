export const LICENSED_PREFIX = '/ds1/licensed/v1/';

const BUILT_IN = ['https://designsystem1.com', 'https://*.designsystem1.com', 'http://localhost:*'];

export const LICENSED_FACES = [
  { family: 'GT-America-Standard-Regular', file: 'GT-America-Standard-Regular.woff2' },
  { family: 'GT-America-Standard-Medium', file: 'GT-America-Standard-Medium.woff2' },
  { family: 'GT-America-Compressed-Regular', file: 'GT-America-Compressed-Regular.woff2' },
  { family: 'GT-Canon-M-Standard-Medium', file: 'GT-Canon-M-Standard-Medium-Trial.woff2' },
  { family: 'Olivetti Dot', file: 'OlivettiDot-Regular.woff2', weight: 400 },
] as const;

const OPEN_FONT = 'fonts/Inconsolata-Medium.woff2';
const OPEN_FONT_LICENSE = 'fonts/Inconsolata-OFL.txt';

const IMMUTABLE = 'public, max-age=31536000, immutable';
const TYPES = new Map([['fonts/woff2', 'font/woff2'], ['device/png', 'image/png'], ['device/svg', 'image/svg+xml']]);
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = (origin: string) => new RegExp(`^${escape(origin).replace('://\\*\\.', '://[a-z0-9-]+\\.').replace(/:\\\*$/, '(?::[0-9]{1,5})?')}$`);
const compiled = new Map<string, RegExp[]>();
const patterns = (extra = '') => compiled.get(extra) ?? compiled.set(extra, [...BUILT_IN, ...extra.split(/\s+/).filter(Boolean)].map(pattern)).get(extra)!;

export const isLicensedOrigin = (origin: string | null, extra?: string): origin is string => origin !== null && patterns(extra).some(each => each.test(origin));

export function licensedSheet(base: URL): string {
  return LICENSED_FACES.map(face => [
    '@font-face {',
    `  font-family: "${face.family}";`,
    `  src: url("${new URL(`fonts/${face.file}`, base)}") format("woff2");`,
    ...('weight' in face ? [`  font-weight: ${face.weight};`] : []),
    '  font-display: swap;',
    '}',
  ].join('\n')).join('\n\n') + '\n';
}

export async function licensedAssets(request: Request, env: { LIBRARIES: R2Bucket; LICENSED_ORIGINS?: string }, ctx: Pick<ExecutionContext, 'waitUntil'>): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const url = new URL(request.url);
  const path = url.pathname.startsWith(LICENSED_PREFIX) ? url.pathname.slice(LICENSED_PREFIX.length) : '';
  if (path === 'fonts.css') return answer(request, env, new Response(licensedSheet(new URL(LICENSED_PREFIX, url)), { headers: stored('text/css; charset=utf-8') }));
  const match = /^(fonts|device)\/[A-Za-z0-9][A-Za-z0-9-]*\.([a-z0-9]+)$/.exec(path);
  const type = path === OPEN_FONT_LICENSE ? 'text/plain; charset=utf-8' : match ? TYPES.get(`${match[1]}/${match[2]}`) : undefined;
  if (!type) return missing();
  const key = new Request(url.origin + url.pathname);
  const cached = await caches.default.match(key);
  if (cached) return answer(request, env, cached);
  const object = await env.LIBRARIES.get(url.pathname.slice(1));
  if (!object) return missing();
  const response = new Response(object.body, { headers: { ...stored(type), etag: object.httpEtag } });
  ctx.waitUntil(caches.default.put(key, response.clone()));
  return answer(request, env, response);
}

function stored(type: string): Record<string, string> {
  return { 'content-type': type, 'cache-control': IMMUTABLE, 'x-content-type-options': 'nosniff' };
}

function answer(request: Request, env: { LICENSED_ORIGINS?: string }, response: Response): Response {
  const result = new Response(request.method === 'HEAD' ? null : response.body, response);
  const origin = request.headers.get('origin');
  result.headers.set('vary', 'Origin');
  const path = new URL(request.url).pathname.slice(LICENSED_PREFIX.length);
  if (path === OPEN_FONT || path === OPEN_FONT_LICENSE) result.headers.set('access-control-allow-origin', '*');
  else if (isLicensedOrigin(origin, env.LICENSED_ORIGINS)) result.headers.set('access-control-allow-origin', origin);
  return result;
}

function missing(): Response {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=60', vary: 'Origin' } });
}
