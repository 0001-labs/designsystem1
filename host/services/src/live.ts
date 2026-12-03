import { REPORT_KEY } from './reports';

const PREFIX = 'live/pages/';
const PACKAGE = 'https://registry.npmjs.org/@0001-labs/design-system-1';
const RELEASE = /^\d+\.\d+\.\d+$/;
const TAG = /^[a-z][a-z0-9]*-[a-z0-9-]{1,40}$/;
const PATH = /^\/[^\s?#]{0,199}$/;
const open = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const reading = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', Vary: 'Cookie' };

interface LivePage { origin: string; path: string; version: string; components: string[]; first: string; seen: string }
interface Report { version?: unknown; pages?: unknown }

const local = (host: string) => host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || /\.(?:localhost|test)$/.test(host);

export async function receiveLive(request: Request, env: { LIBRARIES: R2Bucket }, now = new Date()): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...open, 'Access-Control-Allow-Methods': 'POST' } });
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...open, Allow: 'POST' } });
  let origin: URL;
  try { origin = new URL(request.headers.get('Origin') ?? ''); } catch { return new Response(null, { status: 400, headers: open }); }
  if (origin.protocol !== 'https:' || local(origin.hostname)) return new Response(null, { status: 400, headers: open });
  const body = await request.text();
  if (body.length > 8000) return new Response(null, { status: 413, headers: open });
  let report: Report;
  try { report = JSON.parse(body); } catch { return new Response(null, { status: 400, headers: open }); }
  const version = typeof report.version === 'string' && /^\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?$/.test(report.version) ? report.version : null;
  const pages = Array.isArray(report.pages) ? report.pages.slice(0, 20) : [];
  if (!version || !pages.length) return new Response(null, { status: 400, headers: open });
  const seen = now.toISOString();
  await Promise.all(pages.map(async (page: { path?: unknown; components?: unknown }) => {
    if (typeof page?.path !== 'string' || !PATH.test(page.path) || !Array.isArray(page.components)) return;
    const tags = page.components.filter((tag): tag is string => typeof tag === 'string' && TAG.test(tag)).slice(0, 100);
    const key = `${PREFIX}${origin.host}${page.path}#${version}`;
    const before = (await env.LIBRARIES.head(key))?.customMetadata;
    const components = [...new Set([...(before?.components?.split(',').filter(Boolean) ?? []), ...tags])].sort().join(',').slice(0, 1500);
    await env.LIBRARIES.put(key, '', { customMetadata: { version, components, first: before?.first ?? seen, seen } });
  }));
  return new Response(null, { status: 204, headers: open });
}

async function releases(): Promise<string[]> {
  try {
    const response = await fetch(PACKAGE, { headers: { Accept: 'application/vnd.npm.install-v1+json' }, cf: { cacheTtl: 300, cacheEverything: true } });
    if (!response.ok) return [];
    const { versions } = await response.json() as { versions: Record<string, unknown> };
    const parts = (version: string) => version.split('.').map(Number);
    return Object.keys(versions).filter(version => RELEASE.test(version)).sort((a, b) => { const [x, y] = [parts(a), parts(b)]; return x[0]! - y[0]! || x[1]! - y[1]! || x[2]! - y[2]!; });
  } catch { return []; }
}

export async function listLive(request: Request, env: { LIBRARIES: R2Bucket }): Promise<Response> {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...reading, Allow: 'GET' } });
  const pages: LivePage[] = [];
  let cursor: string | undefined;
  do {
    const listed = await env.LIBRARIES.list({ prefix: PREFIX, cursor, include: ['customMetadata'] } as R2ListOptions);
    for (const object of listed.objects) {
      const address = new URL(`https://${object.key.slice(PREFIX.length).replace(/#[^#]*$/, '')}`);
      const meta = object.customMetadata ?? {};
      pages.push({ origin: address.origin, path: address.pathname, version: meta.version ?? '', components: meta.components?.split(',').filter(Boolean) ?? [], first: meta.first ?? '', seen: meta.seen ?? '' });
    }
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor && pages.length < 5000);
  const latest = new Map<string, number>();
  for (const page of pages) latest.set(page.origin + page.path, Math.max(latest.get(page.origin + page.path) ?? 0, Date.parse(page.seen) || 0));
  const current = pages.filter(page => (Date.parse(page.seen) || 0) > latest.get(page.origin + page.path)! - 2 * 86_400_000);
  const snapshot = await env.LIBRARIES.get(REPORT_KEY);
  const apps = snapshot ? (await snapshot.json() as { apps: { name: string; group?: string; packageVersion?: string }[] }).apps : [];
  const products = apps.filter(app => app.packageVersion).map(app => ({ name: app.name, group: app.group ?? 'Products', version: app.packageVersion! }));
  return Response.json({ releases: await releases(), pages: current, products }, { headers: reading });
}
