import { architectureReport, architectureDocument, componentReport, type ReportsEnv } from './reports';
import { ownerOnly, ownerPage, ownerSignIn, protect } from './owner-site';
import type { OwnerEnv } from './owner';
import { listExamples, setExample } from './doc-examples';
import { listLive } from './live';
import { DASH_PAGES } from '../../../shared/dash';
export { DASH_HOST } from '../../../shared/dash';

const security = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'same-origin', Vary: 'Cookie' };
const feedbackRead = /^\/api\/feedback\/(overview|paths|errors|sessions)$/;
const snapshot = (path: string) => path === '/api/system/checks' || path === '/api/system/revision' || /^\/system-previews\/[a-z0-9-]+\.png$/.test(path);
export interface FeedbackService { read(name: string, days: number): Promise<Response> }
type Env = Pick<ReportsEnv, 'LIBRARIES'> & OwnerEnv & { ASSETS: Fetcher; FEEDBACK?: FeedbackService };

export async function dashSite(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '') || '/';
  const reading = request.method === 'GET' || request.method === 'HEAD';
  const signingIn = await ownerSignIn(request, env);
  if (signingIn) return signingIn;
  if (path === '/api/reports/components') return componentReport(request, env);
  if (path === '/api/reports/architecture') return architectureDocument(request, env);
  if (path === '/api/reports/architecture-report') return architectureReport(request, env);
  if (reading && (/^\/app\/(?:assets|docs)\//.test(url.pathname) || url.pathname === '/icons/design-system-1.svg')) return env.ASSETS.fetch(request);
  const page = DASH_PAGES.includes(path);
  const feedback = feedbackRead.exec(path)?.[1];
  if (!page && !feedback && path !== '/api/live' && path !== '/api/system/examples' && !snapshot(path)) return new Response('Not found', { status: 404, headers: security });
  if (page) return ownerPage(request, env, '/app/');
  const denied = await ownerOnly(request, env);
  if (denied) return denied;
  if (path === '/api/live') return listLive(request, env);
  if (feedback) {
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...security, Allow: 'GET' } });
    if (!env.FEEDBACK) return Response.json({ error: 'Feedback is not connected.' }, { status: 503, headers: security });
    return protect(await env.FEEDBACK.read(feedback, Number(url.searchParams.get('days'))));
  }
  if (path === '/api/system/examples') {
    if (request.method === 'GET') return Response.json(await listExamples(env), { headers: security });
    if (request.method !== 'PUT') return new Response(null, { status: 405, headers: { ...security, Allow: 'GET, PUT' } });
    if (request.headers.get('origin') !== url.origin) return new Response(null, { status: 403, headers: security });
    if (!request.headers.get('content-type')?.startsWith('application/json')) return new Response(null, { status: 415, headers: security });
    const body = await request.text();
    if (body.length > 1024) return new Response(null, { status: 413, headers: security });
    try { return Response.json(await setExample(env, JSON.parse(body)), { headers: security }); }
    catch { return Response.json({ error: 'The example setting could not be saved.' }, { status: 400, headers: security }); }
  }
  if (!reading) return new Response(null, { status: 405, headers: { ...security, Allow: 'GET, HEAD' } });
  const key = `system${path === '/api/system/revision' ? '/system-data/revision.json' : path === '/api/system/checks' ? '/system-data/examples.json' : path}`;
  const object = await env.LIBRARIES.get(key);
  if (!object) return new Response('Not found', { status: 404, headers: security });
  const type = key.endsWith('.png') ? 'image/png' : 'application/json; charset=utf-8';
  return new Response(request.method === 'HEAD' ? null : object.body, { headers: { ...security, 'Content-Type': type } });
}
