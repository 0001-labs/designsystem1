import { REPORT_KEY } from './reports';
import { BASE_ID, latestKey } from './shared/keys';
import { designSystemAdoptionPath, designSystemBasePath } from './gateway-contract';

const headers = { 'Cache-Control': 'private, no-store' };

export async function designSystemRead(request: Request, libraries: R2Bucket): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.search) return new Response(null, { status: 404 });
  const base = url.pathname === designSystemBasePath;
  if (!base && url.pathname !== designSystemAdoptionPath) return new Response(null, { status: 404 });
  const object = await libraries.get(base ? latestKey(BASE_ID) : REPORT_KEY);
  if (!object) return Response.json({ error: 'The published snapshot is unavailable.' }, { status: 404, headers });
  if (!base) return new Response(object.body, { headers: { ...headers, 'Content-Type': 'application/json' } });
  return Response.json({
    css: await object.text(),
    version: object.customMetadata?.version ?? null,
    contentHash: object.customMetadata?.contentHash ?? null,
    updated: object.uploaded.toISOString(),
  }, { headers });
}
