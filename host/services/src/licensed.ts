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

export interface LicensedEnv { LIBRARIES: R2Bucket; LICENSED_ORIGINS?: string; SITES?: D1Database }

export const isLicensedOrigin = (origin: string | null, extra?: string): origin is string => origin !== null && patterns(extra).some(each => each.test(origin));

const STUDIO_HOST = "SELECT 1 AS own FROM hostnames h JOIN sites s ON s.id = h.site WHERE h.host = ? AND h.status = 'active' AND s.status = 'active' AND s.workspace = '0001'";
const ASKED_FOR = 60_000;
const asked = new Map<string, { own: boolean; until: number }>();

async function isStudioOrigin(origin: string, sites?: D1Database): Promise<boolean> {
  const host = /^https:\/\/([a-z0-9.-]{4,253})$/.exec(origin)?.[1];
  if (!host || !sites) return false;
  const known = asked.get(host);
  if (known && known.until > Date.now()) return known.own;
  let own = false;
  try { own = await sites.withSession('first-unconstrained').prepare(STUDIO_HOST).bind(host).first() !== null; } catch {}
  if (asked.size >= 1000) asked.clear();
  asked.set(host, { own, until: Date.now() + ASKED_FOR });
  return own;
}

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

export async function licensedAssets(request: Request, env: LicensedEnv, ctx: Pick<ExecutionContext, 'waitUntil'>): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const url = new URL(request.url);
  const path = url.pathname.startsWith(LICENSED_PREFIX) ? url.pathname.slice(LICENSED_PREFIX.length) : '';
  if (path === 'fonts.css') return answer(request, env, new Response(licensedSheet(new URL(LICENSED_PREFIX, url)), { headers: stored('text/css; charset=utf-8') }));
  const match = /^(fonts|device)\/[A-Za-z0-9][A-Za-z0-9-]*\.([a-z0-9]+)$/.exec(path);
  const type = path === OPEN_FONT_LICENSE ? 'text/plain; charset=utf-8' : match ? TYPES.get(`${match[1]}/${match[2]}`) : undefined;
  if (!type) return missing();
  const smaller = type === 'image/png' && request.headers.get('accept')?.includes('image/webp');
  const response = smaller && await find(url.origin, url.pathname.replace(/png$/, 'webp'), 'image/webp', env, ctx) || await find(url.origin, url.pathname, type, env, ctx);
  return response ? answer(request, env, response) : missing();
}

async function find(origin: string, pathname: string, type: string, env: LicensedEnv, ctx: Pick<ExecutionContext, 'waitUntil'>): Promise<Response | undefined> {
  const key = new Request(origin + pathname);
  const cached = await caches.default.match(key);
  if (cached) return cached;
  const object = await env.LIBRARIES.get(pathname.slice(1));
  if (!object) return undefined;
  const response = new Response(object.body, { headers: { ...stored(type), etag: object.httpEtag } });
  ctx.waitUntil(caches.default.put(key, response.clone()));
  return response;
}

function stored(type: string): Record<string, string> {
  return { 'content-type': type, 'cache-control': IMMUTABLE, 'x-content-type-options': 'nosniff' };
}

async function answer(request: Request, env: LicensedEnv, response: Response): Promise<Response> {
  const result = new Response(request.method === 'HEAD' ? null : response.body, response);
  const origin = request.headers.get('origin');
  const path = new URL(request.url).pathname.slice(LICENSED_PREFIX.length);
  result.headers.set('vary', path.endsWith('.png') ? 'Accept, Origin' : 'Origin');
  if (path === OPEN_FONT || path === OPEN_FONT_LICENSE) result.headers.set('access-control-allow-origin', '*');
  else if (origin !== null && (isLicensedOrigin(origin, env.LICENSED_ORIGINS) || await isStudioOrigin(origin, env.SITES))) result.headers.set('access-control-allow-origin', origin);
  return result;
}

function missing(): Response {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=60', vary: 'Origin' } });
}
