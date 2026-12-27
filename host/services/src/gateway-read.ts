import { BASE_ID, latestKey } from './shared/keys';
import { designSystemBasePath, designSystemLivePath } from './gateway-contract';
import { readLive } from './live';

const headers = { 'Cache-Control': 'private, no-store' };

export async function designSystemRead(request: Request, libraries: R2Bucket): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.search) return new Response(null, { status: 404 });
  if (url.pathname === designSystemLivePath) return Response.json(await readLive(libraries), { headers });
  if (url.pathname !== designSystemBasePath) return new Response(null, { status: 404 });
  const object = await libraries.get(latestKey(BASE_ID));
  if (!object) return Response.json({ error: 'The published stylesheet is unavailable.' }, { status: 404, headers });
  return Response.json({
    css: await object.text(),
    version: object.customMetadata?.version ?? null,
    contentHash: object.customMetadata?.contentHash ?? null,
    updated: object.uploaded.toISOString(),
  }, { headers });
}
