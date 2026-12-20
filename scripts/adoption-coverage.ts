import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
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

export function surfaceCoverage(studio: string, apps: { directory: string; roots: string[] }[], excluded: ExcludedSurface[]): Coverage {
  const problems: string[] = [];
  const projects = Object.entries(read<{ projects: Record<string, { path: string }> }>(join(studio, "System/server/projects.json")).projects);
  const exceptions = [...excluded];
  const scopes = apps.map(app => ({ owner: app.directory, roots: app.roots.map(root => join(app.directory, root)) }));
  const scanned = (directory: string, consumer = false) => scopes.some(({ owner, roots }) =>
    (!consumer || within(directory, owner)) && roots.some(root => within(root, directory)));
  const exempt = (directory: string) => excluded.some(surface => within(directory, surface.directory));
  for (const [id, { path }] of projects) {
    if (archived(path)) exceptions.push({ id, directory: path, reason: "Archived product." });
    else if (!exempt(path) && !scanned(path)) problems.push(`${id} (${path}) is a registered project that is neither scanned nor excluded.`);
  }
  for (const directory of consumers(studio)) if (!scanned(directory, true) && !exempt(directory)) problems.push(`${directory} installs Design system 1 and is neither scanned nor excluded.`);
  for (const surface of excluded) {
    if (!surface.id || !surface.directory || !surface.reason) problems.push(`The exclusion ${surface.id || surface.directory} needs an id, a directory and a reason.`);
    else if (!existsSync(join(studio, surface.directory))) problems.push(`The excluded ${surface.id} (${surface.directory}) does not exist.`);
    else if (scanned(surface.directory)) problems.push(`${surface.id} (${surface.directory}) is both scanned and excluded.`);
  }
  return { exceptions, problems };
}
