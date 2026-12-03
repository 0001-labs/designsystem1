import { DS1_VERSION } from "./version";

const ENDPOINT = "https://designsystem1.com/api/live";
const KEY = `ds1-live@${DS1_VERSION}`;
const pages = new Map<string, Set<string>>();
let lastPath = "";
let lastPage = "";
let state: "idle" | "on" | "off" = "idle";

const local = (host: string) => host === "localhost" || host === "127.0.0.1" || host === "[::1]" || /\.(?:localhost|test)$/.test(host);
const recordId = (part: string) => /^\d+$/.test(part) || part.length > 32 || (/^[A-Za-z0-9]{5,}$/.test(part) && /\d/.test(part) && /[A-Za-z]/.test(part));
const pageOf = (path: string) => path.split("/").map(part => recordId(part) ? ":id" : part).join("/").slice(0, 200) || "/";

export function noteComponent(tag: string): void {
  if (state === "off") return;
  if (state === "idle") {
    state = typeof location === "undefined" || location.protocol !== "https:" || local(location.hostname) || document.querySelector('meta[name="ds1-live"][content="off"]') ? "off" : "on";
    if (state === "off") return;
    addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); });
    addEventListener("pagehide", send);
  }
  if (location.pathname !== lastPath) { lastPath = location.pathname; lastPage = pageOf(lastPath); }
  let tags = pages.get(lastPage);
  if (!tags) pages.set(lastPage, tags = new Set());
  tags.add(tag);
}

function noteClasses(): void {
  const page = pageOf(location.pathname);
  let tags = pages.get(page);
  for (const element of document.querySelectorAll('[class*="ds-"]')) for (const name of element.classList) if (/^ds-[a-z]+$/.test(name)) {
    if (!tags) pages.set(page, tags = new Set());
    tags.add(name);
  }
}

function send(): void {
  noteClasses();
  const day = new Date().toISOString().slice(0, 10);
  let sent: Record<string, string[]> = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved?.day === day) sent = saved.pages;
  } catch {}
  const fresh = [...pages].filter(([path, tags]) => [...tags].some(tag => !sent[path]?.includes(tag))).slice(0, 20);
  if (!fresh.length || !navigator.sendBeacon?.(ENDPOINT, JSON.stringify({ version: DS1_VERSION, pages: fresh.map(([path, tags]) => ({ path, components: [...tags] })) }))) return;
  for (const [path, tags] of fresh) sent[path] = [...new Set([...(sent[path] ?? []), ...tags])];
  try { localStorage.setItem(KEY, JSON.stringify({ day, pages: sent })); } catch {}
}
