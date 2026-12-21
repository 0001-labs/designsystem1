import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { packageName } from "./package-provenance";

export interface ExcludedSurface { id: string; directory: string; reason: string }
export interface Coverage { exceptions: ExcludedSurface[]; problems: string[] }
type Json = Record<string, unknown>;

const read = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;
const within = (path: string, directory: string) => path === directory || path.startsWith(directory + "/");
const archived = (path: string) => within(path, "Archive");

function consumers(studio: string): string[] {
  const clients = existsSync(join(studio, "Clients")) ? readdirSync(join(studio, "Clients")).map(name => `Clients/${name}`) : [];
  const open = existsSync(join(studio, "Open source")) ? readdirSync(join(studio, "Open source")).map(name => `Open source/${name}`) : [];
  const checkouts = ["", ...clients, ...open];
  const found = new Set<string>();
  for (const checkout of checkouts) {
    const root = join(studio, checkout);
    if (!existsSync(join(root, ".git"))) continue;
    const manifests = execFileSync("git", ["ls-files", "-z", "--", "package.json", "*/package.json"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
    for (const manifest of manifests) {
      const directory = join(checkout, manifest).split("/").slice(0, -1).join("/");
      if (archived(directory) || !existsSync(join(root, manifest))) continue;
      const declared = read<Record<string, Json | undefined>>(join(root, manifest));
      if (declared.dependencies?.[packageName] || declared.devDependencies?.[packageName]) found.add(directory);
    }
  }
  return [...found].sort();
}

type Surface = { id: string; directory: string };
type Scope = Surface & { roots: string[]; modules?: Record<string, string[]> };

export function surfaceIds(apps: Pick<Scope, "id" | "modules">[]): string[] {
  return apps.flatMap(app => [app.id, ...Object.keys(app.modules ?? {})]);
}

export function surfaceCoverage(studio: string, apps: Scope[], excluded: ExcludedSurface[], previous: string[] = []): Coverage {
  const { projects } = read<{ projects: Record<string, { path: string }> }>(join(studio, "System/server/projects.json"));
  const registry = join(studio, "System/parts/0001-worker/sites.json");
  const sites = existsSync(registry) ? read<{ sites: Record<string, { root: string }> }>(registry).sites : {};
  const docs = relative(studio, fileURLToPath(new URL("../website/", import.meta.url)));
  const required = Object.entries(projects).map(([id, { path }]) => ({ id, directory: path }));
  for (const [id, { root }] of Object.entries(sites)) {
    if (!required.some(site => site.directory === root)) required.push({ id, directory: root });
  }
  if (!docs.startsWith("../")) required.push({ id: "Design system 1 docs", directory: docs });
  const result = checkCoverage(apps, required, consumers(studio), excluded, previous);
  for (const { id, directory } of excluded) {
    if (directory && !existsSync(join(studio, directory))) result.problems.push(`The excluded ${id} (${directory}) does not exist.`);
  }
  return result;
}

export function checkCoverage(apps: Scope[], required: Surface[], packages: string[], excluded: ExcludedSurface[], previous: string[]): Coverage {
  const problems: string[] = [];
  const exceptions = [...excluded];
  const scopes = apps.map(app => ({ owner: app.directory, roots: app.roots.map(root => join(app.directory, root)) }));
  const scanned = (directory: string, consumer = false) => {
    const children = required.filter(site => site.directory !== directory && within(site.directory, directory));
    return scopes.some(({ owner, roots }) => (!consumer || within(directory, owner)) &&
      roots.some(root => within(root, directory) && !children.some(child => within(root, child.directory))));
  };
  const exempt = (directory: string) => excluded.some(surface => within(directory, surface.directory));
  for (const { id, directory: path } of required) {
    if (archived(path)) exceptions.push({ id, directory: path, reason: "Archived product." });
    else if (!exempt(path) && !scanned(path)) problems.push(`${id} (${path}) is registered but has no scan of its own source or exclusion.`);
  }
  for (const directory of packages) if (!scanned(directory, true) && !exempt(directory)) problems.push(`${directory} installs Design system 1 and is neither scanned nor excluded.`);
  for (const surface of excluded) {
    if (!surface.id || !surface.directory || !surface.reason?.trim()) problems.push(`The exclusion ${surface.id || surface.directory} needs an id, a directory and a reason.`);
    else if (apps.some(app => app.id === surface.id) || scopes.some(({ roots }) => roots.some(root => within(root, surface.directory)))) problems.push(`${surface.id} (${surface.directory}) is both scanned and excluded.`);
  }
  const covered = new Set([...surfaceIds(apps), ...exceptions.map(surface => surface.id)]);
  for (const id of previous) if (!covered.has(id)) problems.push(`${id} was scanned previously and is now missing without an exclusion.`);
  return { exceptions, problems };
}
