import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (name, fallback) => { const at = args.indexOf(name); return at >= 0 && args[at + 1] ? args[at + 1] : fallback; };
const root = resolve(option("--source", resolve(here, "../..")));
const bombadil = process.env.BOMBADIL || "bombadil";
const out = mkdtempSync(join(tmpdir(), "ds1-papercuts-"));

const text = {
  name: "text",
  setup(build) {
    build.onResolve({ filter: /\?(inline|raw|url)$/ }, ({ path, resolveDir }) => ({ path: resolve(resolveDir, path.replace(/\?\w+$/, "")), namespace: path.endsWith("?url") ? "url" : "text" }));
    build.onLoad({ filter: /.*/, namespace: "text" }, ({ path }) => ({ contents: readFileSync(path, "utf8"), loader: "text" }));
    build.onLoad({ filter: /.*/, namespace: "url" }, ({ path }) => ({ contents: `export default ${JSON.stringify("/" + path.slice(root.length + 1))};`, loader: "js" }));
  },
};

await build({
  stdin: { contents: 'export * from "./ds1/index.ts"; export { Sheet } from "./ds1/3-unit/ds-sheet.ts"; export { inspectInFrame } from "./ds1/1-root/constraints/constraint-site.ts"; export { inspectSharedLines } from "./ds1/1-root/constraints/shared-line.ts"; export { toast } from "./ds1/1-root/toaster.ts"; export { watchTableColumns } from "./ds1/3-unit/native-table-columns.ts";', resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", outfile: join(out, "ds1.js"), plugins: [text], logLevel: "error", define: { "import.meta.env": "{}" },
});

await build({
  stdin: { contents: '@import "./one.css"; @import "./native-controls.css"; @import "./table.css";', resolveDir: join(root, "ds1/1-root"), loader: "css" }, bundle: true, outfile: join(out, "one.css"), logLevel: "error",
  plugins: [{ name: "urls", setup(build) { build.onResolve({ filter: /.*/ }, ({ path, kind }) => kind === "url-token" ? { path, external: true } : undefined); } }],
});

const files = { "/widths": [join(here, "widths.html"), "text/html; charset=utf-8"], "/": [join(here, "papercuts.html"), "text/html; charset=utf-8"], "/ds1.js": [join(out, "ds1.js"), "text/javascript"], "/one.css": [join(out, "one.css"), "text/css"] };
const server = createServer((request, response) => {
  const file = request.method === "GET" ? files[(request.url ?? "/").replace(/[?#].*$/, "")] : undefined;
  if (request.method !== "GET") { response.writeHead(204).end(); return; }
  if (!file) { response.writeHead(404).end(); return; }
  response.writeHead(200, { "content-type": file[1] }).end(readFileSync(file[0]));
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}/?appearance=${option("--appearance", "light")}`;

const command = ["browser", "test", origin, join(here, "papercuts.ts"), "--headless", "--time-limit", option("--time-limit", "45s"),
  "--width", option("--width", "1024"), "--height", option("--height", "768"),
  "--output-path", join(out, "papercuts.trace"), "--output-path-overwrite", "--allow-url", `${new URL(origin).origin}/*`];
const child = spawn(bombadil, command, { cwd: out, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NO_COLOR: "1" } });
let output = "";
child.stdout.on("data", chunk => { output += chunk; });
child.stderr.on("data", chunk => { output += chunk; });
child.on("error", error => {
  console.error(`Could not start Bombadil (${error.message}). Install @antithesishq/bombadil or set BOMBADIL to its binary.`);
  server.close();
  process.exit(1);
});
child.on("close", code => {
  server.close();
  const violated = [...output.matchAll(/^(\w+) was violated/gm)].map(match => match[1]);
  if (code === 0) console.log(`papercuts: every property held. Trace: ${join(out, "papercuts.trace")}`);
  else if (code === 2) console.log(`${output.slice(0, 20000)}\npapercuts: ${[...new Set(violated)].join(", ")} failed. Trace: ${join(out, "papercuts.trace")}`);
  else console.log(`${output.slice(-4000)}\npapercuts: Bombadil stopped with ${code}.`);
  process.exit(code === 0 ? 0 : 1);
});
