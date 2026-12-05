import { filesUnder, publicPath } from './public-modules.mjs';
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { publicFontSheet } from "./public-fonts.mjs";
import { basename, join, resolve } from "node:path";

export const packageName = "@0001-labs/design-system-1";
const packageFolder = `node_modules/${packageName}`;
export const packageManifest = `${packageFolder}/ds1/components-manifest.json`;

export interface SourceManifest { commit: string; components: string[]; files: Record<string, string> }
export interface PackageSource { version: string; linked: boolean; manifest: SourceManifest }

const sourcePaths = new Map<string, Map<string, string>>();
const within = (path: string, directory: string) => path === directory || path.startsWith(directory + "/");

export function packageFile(root: string, address: string): string | undefined {
  if (!address.startsWith(packageName + "/")) return undefined;
  const entry = address.slice(packageName.length + 1).split("?")[0]!;
  const file = entry === "styles" ? "1-root/one.css" : entry.startsWith("extensions/") ? entry : /^ds1\//i.test(entry) ? entry.slice(4) : undefined;
  if (!file) return undefined;
  const directory = resolve(root, packageFolder, "ds1"), full = resolve(directory, file);
  if (!within(full, directory)) return undefined;
  const direct = [full, `${full}.ts`, full.replace(/\.js$/, ".ts"), join(full, "index.ts")].find(path => existsSync(path) && statSync(path).isFile());
  if (direct) return direct;
  if (!sourcePaths.has(directory)) sourcePaths.set(directory, new Map(filesUnder(directory, /\.(ts|js|css|json)$/).map(path => [publicPath(path), path])));
  const paths = sourcePaths.get(directory)!;
  const found = [file, `${file}.ts`, file.replace(/\.js$/, '.ts'), `${file}/index.ts`].map(path => paths.get(path)).find(Boolean);
  return found ? resolve(directory, found) : undefined;
}

const fontSheet = "ds1/1-root/fonts.css";
const releases = new Map<string, Record<string, string>>();
function sourceHashes(dsRoot: string, commit: string, published: boolean): Record<string, string> {
  const key = `${dsRoot}@${commit}:${published}`;
  if (!releases.has(key)) {
    const run = (input: string, ...args: string[]) => execFileSync("git", args, { cwd: dsRoot, input, stdio: ["pipe", "pipe", "ignore"], maxBuffer: 1_000_000_000 });
    const files = run("", "ls-tree", "-r", "-z", commit, "--", "ds1").toString().split("\0").filter(Boolean).map(line => ({ blob: line.split(/\s/)[2]!, path: line.slice(line.indexOf("\t") + 1) }));
    const bodies = run(files.map(file => file.blob + "\n").join(""), "cat-file", "--batch");
    const hashes: Record<string, string> = {};
    let at = 0;
    for (const file of files) {
      const header = bodies.indexOf(10, at), size = Number(bodies.subarray(at, header).toString().split(" ")[2]);
      const body = bodies.subarray(header + 1, header + 1 + size);
      hashes[file.path.slice("ds1/".length)] = createHash("sha256").update(published && publicPath(file.path) === fontSheet ? publicFontSheet(body.toString()) : body).digest("hex");
      at = header + size + 2;
    }
    releases.set(key, hashes);
  }
  return releases.get(key)!;
}

export function packageSource(root: string, dsRoot: string): PackageSource {
  const dependency = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as Record<string, Record<string, string> | undefined>;
  const declared = dependency.dependencies?.[packageName] ?? dependency.devDependencies?.[packageName];
  if (!declared) throw new Error("Design system 1 is not declared in package.json.");
  const directory = join(root, packageFolder);
  if (!existsSync(join(directory, "package.json"))) throw new Error("Design system 1 is declared but not installed.");
  const installed = JSON.parse(readFileSync(join(directory, "package.json"), "utf8")) as { name?: string; version?: string };
  if (installed.name !== packageName || !installed.version) throw new Error("The installed package is not Design system 1.");
  const real = realpathSync(directory);
  const linked = !real.split("/").includes("node_modules") || /^(?:link|file|workspace):/.test(declared);
  if (linked && !within(real, realpathSync(dsRoot))) throw new Error("The linked Design system 1 package is not the canonical source.");
  if (!linked && /^\d/.test(declared) && declared !== installed.version) throw new Error(`Design system 1 ${declared} is declared but ${installed.version} is installed.`);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: dsRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  const tag = `refs/tags/v${installed.version}`;
  let commit: string;
  try { commit = linked ? git("rev-parse", "--verify", "HEAD^{commit}") : /^Source commit: ([0-9a-f]{40})$/m.exec(git("for-each-ref", "--format=%(contents)", tag))?.[1] ?? git("rev-parse", "--verify", `${tag}^{commit}`); }
  catch { throw new Error(`Design system 1 ${installed.version} has no release tag to verify against.`); }
  const files = sourceHashes(dsRoot, commit, !linked);
  const components = Object.keys(files).filter(file => /(?:^|\/)[234]-[a-z]+\/(?:co[A-Za-z]{4}-[a-z0-9-]+\/)?ds-[a-z-]+\.ts$/.test(file)).map(file => basename(file, ".ts").slice("ds-".length)).sort();
  return { version: installed.version, linked, manifest: { commit, components, files } };
}
