import { OWNER_COOKIE, ownerRoutes, systemOwner, type OwnerEnv } from './owner';

export const ICON_HOST = 'icon.designsystem1.com';
const MARKER = 'ds1-owner';
export const ownerMarked = (request: Request) => new RegExp(`(?:^|;\\s*)${MARKER}=1(?:;|$)`).test(request.headers.get('Cookie') ?? '');
const security = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff', Vary: 'Cookie' };
const marker = (seconds: number | string) => `${MARKER}=${seconds === 0 ? '' : '1'}; Path=/; Secure; SameSite=Lax; Max-Age=${seconds}`;
type PageEnv = OwnerEnv & { ASSETS: Fetcher };

export function protect(response: Response): Response {
  const result = new Response(response.body, response);
  for (const [name, value] of Object.entries(security)) result.headers.set(name, value);
  return result;
}

export async function ownerOnly(request: Request, env: OwnerEnv): Promise<Response | null> {
  return (await systemOwner(request, env)) ? null : Response.json({ error: 'This is private to the studio owner.' }, { status: 401, headers: security });
}

export async function ownerSignIn(request: Request, env: OwnerEnv): Promise<Response | null> {
  const url = new URL(request.url);
  const response = await ownerRoutes(request, env);
  if (response) {
    const result = protect(response);
    const age = new RegExp(`${OWNER_COOKIE}=[^;,]+;[^,]*Max-Age=([1-9]\\d*)`).exec(result.headers.get('Set-Cookie') ?? '')?.[1];
    if (age) result.headers.append('Set-Cookie', marker(age));
    return result;
  }
  if (url.pathname === '/app/signin') {
    if (url.hostname === 'designsystem1.com') return new Response(null, { status: 302, headers: { ...security, Location: '/' } });
    return new Response('Sign in to System to open this page.', { status: 401, headers: { ...security, 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  if (url.pathname !== '/api/owner') return null;
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...security, Allow: 'GET' } });
  return (await systemOwner(request, env)) ? new Response(null, { status: 204, headers: security }) : new Response(null, { status: 401, headers: { ...security, 'Set-Cookie': marker(0) } });
}

export async function ownerPage(request: Request, env: PageEnv, asset: string): Promise<Response> {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...security, Allow: 'GET, HEAD' } });
  const url = new URL(request.url);
  if (!(await systemOwner(request, env))) return new Response(null, { status: 302, headers: { ...security, Location: `/auth/start?silent=1&next=${encodeURIComponent(url.pathname)}`, 'Set-Cookie': marker(0) } });
  url.pathname = asset;
  return protect(await env.ASSETS.fetch(new Request(url, request)));
}

export async function iconSite(request: Request, env: PageEnv): Promise<Response> {
  const url = new URL(request.url);
  const signingIn = await ownerSignIn(request, env);
  if (signingIn) return signingIn;
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 404, headers: security });
  if (url.pathname.startsWith('/app/assets/') || url.pathname === '/icons/design-system-1.svg') return env.ASSETS.fetch(request);
  if (url.pathname !== '/') return new Response(null, { status: 404, headers: security });
  return ownerPage(request, env, '/app/');
}
