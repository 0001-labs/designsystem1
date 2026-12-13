import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dist = resolve(fileURLToPath(new URL("../website/dist", import.meta.url)));
const pages = new Map();
const walk = folder => readdirSync(folder).flatMap(name => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? walk(path) : name.endsWith(".html") ? [path] : [];
});
for (const file of walk(dist)) {
  const html = readFileSync(file, "utf8");
  const path = "/" + relative(dist, file).replace(/index\.html$/, "").replace(/\.html$/, "/");
  pages.set(path, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1])) });
}
const redirects = existsSync(join(dist, "_redirects")) ? readFileSync(join(dist, "_redirects"), "utf8").split("\n").map(line => line.split(/\s+/)[0]).filter(Boolean) : [];
const broken = [];
for (const [path, { html }] of pages) {
  if (!path.endsWith("/") || path.startsWith("/examples/") || path.startsWith("/private-app/")) continue;
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
  for (const [, href] of main.matchAll(/<a\s[^>]*href="(\/[^"]*|#[^"]+)"/g)) {
    const [address, hash] = (href.startsWith("#") ? path + href : href).split("#");
    const target = address.split("?")[0];
    const page = pages.get(target.endsWith("/") ? target : target + "/") ?? pages.get(target);
    if (!page && !existsSync(join(dist, target)) && !redirects.some(from => target === from || target.startsWith(from.replace(/\*$/, "")) && from.endsWith("*"))) broken.push(`${path} links to ${href}: no such page`);
    else if (page && hash && !page.ids.has(decodeURIComponent(hash))) broken.push(`${path} links to ${href}: no such heading`);
  }
}
console.log(broken.length ? broken.join("\n") : `Every link in ${pages.size} pages leads somewhere.`);
process.exit(broken.length ? 1 : 0);
