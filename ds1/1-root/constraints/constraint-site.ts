import { constraints, measureConstraints, type Constraint } from './constraints';
import { calculateScalingFactor, defaultScalingConfig } from '../page-scale';
import { NARROWEST_PHONE } from './window-shape';

const LANDSCAPE_PHONE = 568;
export const PHONE_WIDTHS = [NARROWEST_PHONE, 375, 390, 393, 430, LANDSCAPE_PHONE];
export const VIEWPORT_WIDTHS = [...PHONE_WIDTHS, 599, 600, 768, 959, 960, 1024, 1440, 1920];
export const PAGES_AT_ONCE = 3;

export type SiteFinding = { code: string; rule: string; message: string; element: string; review?: boolean };
export type PageCheck = { findings: SiteFinding[]; measured: Record<string, number> };
export type PageResult = PageCheck & { url: string; width: number; error?: string };

export function describeElement(element: Element): string {
  const name = element.localName + (element.id ? `#${element.id}` : '') + Array.from(element.classList, c => `.${c}`).join('');
  if (element === element.ownerDocument.documentElement) return name;
  const words = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
  return words ? `${name} "${words}"` : name;
}

export function sitemapPages(xml: string, origin: string): string[] {
  const pages = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].flatMap(([, loc]) => {
    try {
      const url = new URL(loc!.replace(/&amp;/g, '&'), origin);
      return url.origin === origin ? [url.href] : [];
    } catch {
      return [];
    }
  });
  return [...new Set(pages)];
}

export async function findSitePages(page: Document = document): Promise<string[]> {
  const { origin } = page.location ?? window.location;
  const current = page.location?.pathname;
  const includeCurrent = (pages: string[]) => current ? [...new Set([origin + current, ...pages])] : pages;
  const read = async (url: string) => {
    try {
      const answer = await fetch(url);
      if (answer.ok) return await answer.text();
    } catch {}
    return '';
  };
  for (const path of ['/sitemap.xml', '/sitemap-index.xml']) {
    const xml = await read(new URL(path, origin).href);
    if (!/<(?:sitemapindex|urlset)\b/i.test(xml)) continue;
    const pages = sitemapPages(xml, origin);
    if (!pages.length) continue;
    if (!/<sitemapindex\b/i.test(xml)) return includeCurrent(pages);
    const nested = new Set<string>();
    for (const url of pages) {
      for (const page of sitemapPages(await read(url), origin)) nested.add(page);
    }
    if (nested.size) return includeCurrent([...nested]);
  }
  const links = Array.from(page.querySelectorAll<HTMLAnchorElement>('a[href]'), link => new URL(link.href, origin))
    .filter(url => url.origin === origin && !/\.\w+$/.test(url.pathname))
    .map(url => `${url.origin}${url.pathname}`);
  return includeCurrent(links);
}

const wait = (ms: number) => new Promise(done => setTimeout(done, ms));

export async function inspectInFrame(host: Element | ShadowRoot, url: string, widths: number[] = VIEWPORT_WIDTHS, height?: number): Promise<PageCheck[]> {
  if (!widths.length) return [];
  const size = (width: number) => height ?? (width === LANDSCAPE_PHONE ? 320 : 844);
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = `position:absolute;top:0;right:100%;max-width:none;min-width:0;width:${widths[0]}px;height:${size(widths[0]!)}px;border:0;padding:0;visibility:hidden;pointer-events:none`;
  const address = new URL(url);
  address.searchParams.set('ph', 'out');
  try {
    const loaded = new Promise<void>((done, fail) => {
      const timeout = setTimeout(() => fail(new Error('did not load in 30 seconds')), 30_000);
      frame.addEventListener('load', () => { clearTimeout(timeout); done(); }, { once: true });
    });
    frame.src = address.href;
    host.appendChild(frame);
    await loaded;
    const page = frame.contentDocument;
    if (!page?.documentElement) throw new Error('could not be read');
    await page.fonts?.ready;
    const root = page.documentElement;
    const checks: PageCheck[] = [];
    for (const width of widths) {
      frame.style.width = `${width}px`;
      frame.style.height = `${size(width)}px`;
      await wait(40);
      const mobile = width <= LANDSCAPE_PHONE;
      const scale = root.style.getPropertyValue('--ds-sf');
      const aligned = root.hasAttribute('data-desktop-aligned');
      if (mobile) {
        root.style.setProperty('--ds-sf', String(calculateScalingFactor(width, { ...defaultScalingConfig, snap: 'layout' })));
        root.removeAttribute('data-desktop-aligned');
      } else if (root.hasAttribute('data-mobile')) {
        root.style.setProperty('--ds-sf', '1');
      }
      root.toggleAttribute('data-mobile', mobile);
      await wait(40);
      checks.push(checkPage(page));
      if (mobile) {
        root.style.setProperty('--ds-sf', scale);
        root.toggleAttribute('data-desktop-aligned', aligned);
        root.removeAttribute('data-mobile');
      }
    }
    return checks;
  } finally {
    frame.remove();
  }
}

export function checkPage(page: ParentNode): PageCheck {
  const measured: Record<string, number> = {};
  const findings: SiteFinding[] = [];
  for (const { constraint, measured: count, findings: found } of measureConstraints(page)) {
    measured[constraint.code] = count;
    for (const { message, element, review } of found) findings.push({ code: constraint.code, rule: constraint.rule, message, element: describeElement(element), ...(review ? { review } : {}) });
  }
  return { findings, measured };
}

export async function checkSite({ pages, widths = VIEWPORT_WIDTHS, inspect, onResult, signal, atOnce = PAGES_AT_ONCE }: {
  pages: string[];
  widths?: number[];
  inspect: (url: string, widths: number[]) => Promise<PageCheck[]>;
  onResult: (result: PageResult, done: number, total: number) => void;
  signal?: AbortSignal;
  atOnce?: number;
}): Promise<PageResult[]> {
  const kept = storedNow();
  const results: PageResult[] = [];
  const total = pages.length * widths.length;
  const queue = [...pages];
  const next = async (): Promise<void> => {
    for (let url = queue.shift(); url && !signal?.aborted; url = queue.shift()) {
      const checks = await inspect(url, widths).catch((error: unknown) => error instanceof Error ? error : new Error(String(error)));
      for (const [index, width] of widths.entries()) {
        const result: PageResult = checks instanceof Error
          ? { url, width, findings: [], measured: {}, error: checks.message }
          : { url, width, ...(checks[index] ?? { findings: [], measured: {}, error: 'missing measurement' }) };
        results.push(result);
        if (!signal?.aborted) onResult(result, results.length, total);
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.max(1, atOnce) }, next));
  } finally {
    putBack(kept);
  }
  return results;
}

function storedNow(): Map<string, string> | null {
  try {
    return new Map(Object.keys(localStorage).map(key => [key, localStorage.getItem(key)!]));
  } catch {
    return null;
  }
}

function putBack(kept: Map<string, string> | null): void {
  if (!kept) return;
  try {
    for (const key of Object.keys(localStorage)) if (!kept.has(key)) localStorage.removeItem(key);
    for (const [key, value] of kept) if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
  } catch {}
}

export type RuleSummary = { constraint: Constraint; measured: number; views: number; broken: number };

export function summarizeRules(results: PageCheck[]): RuleSummary[] {
  return constraints.map(constraint => {
    const counts = results.map(result => result.measured[constraint.code] ?? 0);
    return {
      constraint,
      measured: counts.reduce((sum, count) => sum + count, 0),
      views: counts.filter(count => count > 0).length,
      broken: results.reduce((sum, result) => sum + result.findings.filter(finding => finding.code === constraint.code && !finding.review).length, 0),
    };
  });
}

const count = (n: number, [one, many]: [string, string]) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export function ruleLine({ constraint, measured, views, broken }: RuleSummary, total: number): string {
  if (!measured) return `Nothing to measure: no ${constraint.measures[1]} ${total === 1 ? 'on this page' : 'on these pages'}.`;
  const where = total === 1 ? 'on this page' : `on ${views.toLocaleString('en')} of ${total.toLocaleString('en')} page views`;
  return broken
    ? `Broken ${broken === 1 ? 'once' : `${broken.toLocaleString('en')} times`}, among ${count(measured, constraint.measures)} measured ${where}.`
    : `Kept by ${count(measured, constraint.measures)} measured ${where}.`;
}

export function summarizePages(results: PageResult[]): { url: string; widths: { width: number; broken: number; error?: string }[] }[] {
  const pages = new Map<string, { width: number; broken: number; error?: string }[]>();
  for (const { url, width, findings, error } of results) {
    pages.set(url, [...(pages.get(url) ?? []), { width, broken: findings.filter(finding => !finding.review).length, error }].sort((a, b) => a.width - b.width));
  }
  return [...pages].map(([url, widths]) => ({ url, widths }));
}
