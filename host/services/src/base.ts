import type { OwnerEnv } from './owner';
import { ownerOnly } from './owner-site';
import { sha256Hex } from './shared/crypto';
import { BASE_ID, latestKey, versionKey } from './shared/keys';
import { baseOverrides, baseSheet, MAX_BASE_BYTES } from '../../../shared/base-sheet';

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', Vary: 'Cookie' };
const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
const fail = (code: string, message: string, status: number, details?: unknown) => json({ error: { code, message, ...(details ? { details } : {}) } }, status);

export const BASE_STATE_KEY = 'base/state.json';
export const baseSourceKey = (version: number) => `base/source/${version}.css`;

type Entry = { version: number; createdAt: number; contentHash: string; restoredFrom: number | null; overrides: number };
export type BaseState = { css: string; rev: number; version: number; updatedAt: number; contentHash: string; history: Entry[] };
type Env = { LIBRARIES: R2Bucket } & OwnerEnv;

async function read(env: Env): Promise<{ state: BaseState | null; etag: string | null }> {
  const object = await env.LIBRARIES.get(BASE_STATE_KEY);
  return object ? { state: await object.json<BaseState>(), etag: object.etag } : { state: null, etag: null };
}

const sheetOf = (state: BaseState) => {
  const read = baseOverrides(state.css);
  return 'error' in read ? '' : baseSheet(read.overrides, state.version);
};
const summary = (state: BaseState, sheet: string) => ({ css: state.css, rev: state.rev, version: state.version, updatedAt: state.updatedAt, sheet, contentHash: state.contentHash });

export async function baseApi(request: Request, env: Env, ctx?: Pick<ExecutionContext, 'waitUntil'>): Promise<Response> {
  const path = new URL(request.url).pathname;
  const route = path === '/api/base' ? (request.method === 'GET' ? 'get' : request.method === 'PUT' ? 'save' : null) : path === '/api/base/restore' && request.method === 'POST' ? 'restore' : null;
  if (!route) return fail('not_found', 'Unknown operation.', 404);
  if (route !== 'get' && request.headers.get('origin') !== new URL(request.url).origin) return fail('forbidden', 'Save from designsystem1.com.', 403);
  if (await ownerOnly(request, env)) return fail('unauthenticated', 'The base system is edited by the studio owner.', 401);
  const { state, etag } = await read(env);

  if (route === 'get') return json({ base: state ? summary(state, sheetOf(state)) : null, history: state?.history.slice(0, 50) ?? [] });

  let input: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 600_000) return fail('too_large', 'The base stylesheet is too large.', 413);
    input = JSON.parse(text);
  } catch { return fail('invalid_request', 'Invalid JSON.', 400); }

  let css: string;
  let restoredFrom: number | null = null;
  if (route === 'save') {
    if (typeof input?.css !== 'string' || !Number.isSafeInteger(input.baseRev)) return fail('invalid_request', 'Send css and baseRev.', 400);
    if (new TextEncoder().encode(input.css).length > MAX_BASE_BYTES) return fail('too_large', 'The base stylesheet is too large.', 413);
    if ((state?.rev ?? 0) !== input.baseRev) return fail('draft_conflict', 'The base was saved somewhere else.', 409, { serverRev: state?.rev ?? 0 });
    css = input.css;
  } else {
    if (!Number.isSafeInteger(input?.version) || (input.version as number) < 1) return fail('invalid_request', 'Send a version.', 400);
    const source = await env.LIBRARIES.get(baseSourceKey(input.version as number));
    if (!source) return fail('not_found', 'That version does not exist.', 404);
    css = await source.text();
    restoredFrom = input.version as number;
  }

  let next = state;
  let sheet: string;
  if (state?.css === css) {
    sheet = sheetOf(state);
    next = { ...state, contentHash: await sha256Hex(sheet) };
  } else {
    const parsed = baseOverrides(css);
    if ('error' in parsed) return fail('invalid_tokens', parsed.error, 400);
    const version = (state?.version ?? 0) + 1;
    const now = Date.now();
    sheet = baseSheet(parsed.overrides, version);
    const contentHash = await sha256Hex(sheet);
    const entry: Entry = { version, createdAt: now, contentHash, restoredFrom, overrides: parsed.overrides.length };
    next = { css, rev: (state?.rev ?? 0) + 1, version, updatedAt: now, contentHash, history: [entry, ...(state?.history ?? [])] };
    await env.LIBRARIES.put(baseSourceKey(version), css, { httpMetadata: { contentType: 'text/css; charset=utf-8' } });
    const written = await env.LIBRARIES.put(BASE_STATE_KEY, JSON.stringify(next), { httpMetadata: { contentType: 'application/json' }, onlyIf: etag ? { etagMatches: etag } : { etagDoesNotMatch: '*' } });
    if (!written) return fail('draft_conflict', 'The base was saved somewhere else.', 409, { serverRev: (await read(env)).state?.rev ?? 0 });
  }
  try { await publishBase(env, { version: next!.version, sheet, contentHash: next!.contentHash }); }
  catch { return fail('not_live', 'Saved, but not live yet. Save again to publish it.', 502, { version: next!.version }); }
  if (ctx && typeof caches !== 'undefined') ctx.waitUntil(caches.default.delete(new Request(new URL(`/ds1/${BASE_ID}/latest.css`, request.url))).catch(() => false));
  return json({ base: summary(next!, sheet) });
}

export async function publishBase(env: Pick<Env, 'LIBRARIES'>, saved: { version: number; sheet: string; contentHash: string }) {
  const options = { httpMetadata: { contentType: 'text/css; charset=utf-8' }, customMetadata: { version: String(saved.version), contentHash: saved.contentHash } };
  await env.LIBRARIES.put(versionKey(BASE_ID, saved.version), saved.sheet, options);
  await env.LIBRARIES.put(latestKey(BASE_ID), saved.sheet, options);
}
