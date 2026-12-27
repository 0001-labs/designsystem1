import { dashSite, DASH_HOST, type FeedbackService } from "./dash-site";
import { WorkerEntrypoint } from "cloudflare:workers";
import { iconSite, ICON_HOST, ownerOnly, ownerPage, ownerSignIn, protect } from "./owner-site";
import { filterDocExamples } from './doc-examples';
import type { OwnerEnv } from './owner';
import { applyDocEdit, docsSiteApi, isDocsSiteRoute } from './doc-pages';

const PLAY_HOST = "play.designsystem1.com";
import assets from "./assets/index.ts";
import { architectureReport, architectureDocument, type ReportsEnv } from "./reports.ts";
import { baseApi } from "./base.ts";
import { licensedAssets } from "./licensed.ts";
import { designSystemRead } from './gateway-read';
import { receiveLive } from './live';
import { fileOwnerReport, type OwnerReports } from '../../../../../System/parts/issues/owner-report';
import { visualPicture } from '../../../../../System/parts/public-pages/visual-pictures';

export interface Env extends ReportsEnv, OwnerEnv {
  ASSETS: Fetcher;
  FEEDBACK?: FeedbackService;
  ISSUE_REPORTS?: OwnerReports;
}

function reportPage(response: Response, path: string): Response {
  if (!path.startsWith("/app/reports/")) return response;
  const result = new Response(response.body, response);
  result.headers.set("Cache-Control", "private, no-store");
  result.headers.set("X-Robots-Tag", "noindex, nofollow");
  result.headers.set("Referrer-Policy", "same-origin");
  return result;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return new Response(null, { status: 308, headers: { Location: url.href, "Cache-Control": "no-store" } });
    }
    if (url.hostname === "designsystem1.com" && url.pathname === "/sitemap.xml") return Response.redirect("https://designsystem1.com/sitemap-index.xml", 301);
    if (url.pathname === '/2-core/kbd/') return Response.redirect('https://designsystem1.com/extensions/applike/preview/?component=keyboard-shortcut', 302);
    if (url.hostname === DASH_HOST) return dashSite(request, env);
    if (/^\/system-(?:data|previews)\//i.test(decodeURIComponent(url.pathname))) return new Response("Not found", { status: 404 });
    if (url.hostname === ICON_HOST) return iconSite(request, env);
    const ownerPath = /^\/(architecture|libraries\/design-system-1)(\/.*)?$/i.exec(decodeURIComponent(url.pathname));
    if (ownerPath && (url.hostname !== 'designsystem1.com' || (ownerPath[2] ?? '/') !== '/')) return new Response('Not found', { status: 404 });
    const ownerDocument = ownerPath?.[1]!.toLowerCase();
    if (url.hostname === 'designsystem1.com') {
      const signingIn = await ownerSignIn(request, env);
      if (signingIn) return signingIn;
      if (ownerDocument) return ownerPage(request, env, `/${ownerDocument}/`);
      if (url.pathname === '/api/report') return await ownerOnly(request, env) ?? protect(await fileOwnerReport(request, env.ISSUE_REPORTS, 'The owner, from the Design system 1 docs'));
      if (/^\/private-app\/[a-zA-Z0-9._-]+$/.test(url.pathname) && ['GET', 'HEAD'].includes(request.method)) return await ownerOnly(request, env) ?? protect(await env.ASSETS.fetch(request));
    }
    if (url.pathname.startsWith('/private-app')) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });

    if (url.hostname === PLAY_HOST) {
      if (!["GET", "HEAD"].includes(request.method)) return new Response("Not found", { status: 404 });
      if (url.pathname === "/" || url.pathname === "/play" || url.pathname === "/play/") {
        const page = new URL(request.url);
        page.pathname = "/play/";
        return env.ASSETS.fetch(new Request(page, request));
      }
      if (/^\/(assets|examples|icons|fonts|resources)\//.test(url.pathname) || /^\/(translations\.json|favicon\.(ico|svg))$/.test(url.pathname)) return env.ASSETS.fetch(request);
      url.hostname = "designsystem1.com";
      return Response.redirect(url.toString(), 308);
    }
    if (url.hostname === "designsystem1.com" && url.pathname.replace(/\/$/, "") === "/play") {
      return Response.redirect(`https://${PLAY_HOST}/`, 308);
    }

    if (url.hostname === "www.designsystem1.com" ||
      (["dsone.dev", "www.dsone.dev"].includes(url.hostname) && !url.pathname.startsWith("/ds1/") && !url.pathname.startsWith("/api/"))) {
      url.hostname = "designsystem1.com";
      return Response.redirect(url.toString(), 308);
    }

    const docsRedirects: Record<string, string> = {
      '/classless': '/',
      '/classless/libraries': '/libraries/',
      '/classless/editor': '/libraries/playground/',
      '/classless/library-api': '/libraries/',
      '/libraries/workspace': '/libraries/',
      '/libraries/api': '/libraries/',
      '/account': '/',
      '/app/libraries': '/libraries/',
      '/app/profile': '/',
      '/1-root/native-controls': '/',
      '/start-here': '/',
      '/start-here/quick-start': '/',
      '/components': '/2-core/overview/',
      '/4-page/layouts': '/start-here/examples/layouts/',
      '/icons': '/2-core/icon/',
      '/2-core/icon/collection': '/2-core/icon/',
      '/1-root/overview': '/',
      '/1-root/styling': '/',
      '/built-ins/languages': '/1-root/languages/',
      '/advanced/theming': '/1-root/theming/',
      '/built-ins/theming': '/1-root/theming/',
      '/built-ins/device': '/1-root/device/',
      '/built-ins/preferences': '/1-root/preferences/',
      '/built-ins/pricing': '/1-root/pricing/',
    };
    const docsTarget = docsRedirects[url.pathname.replace(/\/$/, '')];
    if (docsTarget && (request.method === 'GET' || request.method === 'HEAD')) {
      url.pathname = docsTarget;
      return Response.redirect(url.toString(), 308);
    }

    if (url.pathname.startsWith("/ds1/licensed/")) return licensedAssets(request, env, ctx);
    if (url.pathname.startsWith("/ds1/")) {
      return assets.fetch(request, { LIBRARIES: env.LIBRARIES }, ctx);
    }

    if (url.pathname === "/api/reports/architecture") return architectureDocument(request, env);
    if (url.pathname === "/api/reports/architecture-report") return architectureReport(request, env);
    if (url.hostname === "designsystem1.com" && url.pathname === "/api/live") return receiveLive(request, env);
    if (url.pathname === "/api/base" || url.pathname === "/api/base/restore") return baseApi(request, env, ctx);

    if (url.hostname === 'designsystem1.com' && isDocsSiteRoute(url.pathname)) {
      const response = await docsSiteApi(request, env, async asking => await ownerOnly(asking, env) ?? { owner: true });
      response.headers.set('Cache-Control', 'private, no-store');
      response.headers.set('Vary', 'Cookie');
      return response;
    }

    if (url.pathname.startsWith("/api/")) {
      return new Response("Not found", { status: 404 });
    }

    if (url.pathname === "/app") {
      url.pathname = "/app/";
      return Response.redirect(url.toString(), 308);
    }

    if (/^\/app\/l\//.test(url.pathname)) return new Response(null, { status: 302, headers: { Location: 'https://designsystem1.com/libraries/', 'Cache-Control': 'no-store' } });

    if (url.pathname.startsWith('/docs-pages/')) return new Response('Not found', { status: 404 });
    const response = await visualPicture(request, ctx) ?? await env.ASSETS.fetch(request);
    if (response.status === 404 && /^(GET|HEAD)$/.test(request.method) && /^\/examples\/aligned\/[\w-]+\/?$/.test(url.pathname)) {
      return Response.redirect(new URL('/examples/aligned/', url).href, 302);
    }
    if (response.status === 404 && url.pathname.startsWith('/assets/')) {
      return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }
    if (
      response.status === 404 &&
      (request.method === "GET" || request.method === "HEAD") &&
      url.pathname.startsWith("/app/") &&
      !url.pathname.startsWith("/app/assets/")
    ) {
      const requestedPath = url.pathname;
      url.pathname = "/app/";
      return reportPage(await env.ASSETS.fetch(new Request(url, request)), requestedPath);
    }

    if (/^\/start-here\/examples(\/|$)/.test(url.pathname)) return filterDocExamples(response, env);
    if (url.hostname === 'designsystem1.com' && request.method === 'GET') return reportPage(await applyDocEdit(response, url.pathname, env), url.pathname);
    return reportPage(response, url.pathname);
  },
} satisfies ExportedHandler<Env>;

export class DesignSystemGateway extends WorkerEntrypoint<Env> {
  fetch(request: Request) { return designSystemRead(request, this.env.LIBRARIES); }
}

export class DesignSystemDocs extends WorkerEntrypoint<Env> {
  fetch(request: Request) {
    return docsSiteApi(request, this.env, async asking => asking.headers.get('X-Docs-Owner') === '1' ? { owner: true } : Response.json({ error: 'Forbidden' }, { status: 403 }));
  }
}
