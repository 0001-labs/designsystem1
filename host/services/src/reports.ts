import type { OwnerEnv } from './owner';
import { ownerOnly } from './owner-site';

export interface ReportsEnv {
  LIBRARIES: R2Bucket;
}
type OwnedEnv = Pick<ReportsEnv, "LIBRARIES"> & OwnerEnv;
export const REPORT_KEY = "reports/component-adoption.json";
const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Vary": "Cookie, Authorization",
};
const failure = (error: string, status: number) => Response.json({ error }, { status, headers });

export async function componentReport(request: Request, env: OwnedEnv): Promise<Response> {
  return privateReport(request, env, REPORT_KEY, "No source snapshot has been published yet.");
}

export const ARCHITECTURE_KEY = "reports/architecture.md";
export async function architectureDocument(request: Request, env: OwnedEnv): Promise<Response> {
  return privateReport(request, env, ARCHITECTURE_KEY, "The architecture has not been published yet.", "text/markdown; charset=utf-8");
}

export const ARCHITECTURE_REPORT_KEY = "reports/architecture-report.json";
export async function architectureReport(request: Request, env: OwnedEnv): Promise<Response> {
  return privateReport(request, env, ARCHITECTURE_REPORT_KEY, "The architecture report has not been published yet.");
}

async function privateReport(request: Request, env: OwnedEnv, key: string, missing: string, type = headers["Content-Type"]): Promise<Response> {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { ...headers, Allow: "GET" } });
  const denied = await ownerOnly(request, env);
  if (denied) return denied;
  const report = await env.LIBRARIES.get(key);
  if (!report) return failure(missing, 404);
  return new Response(report.body, { headers: { ...headers, "Content-Type": type } });
}
