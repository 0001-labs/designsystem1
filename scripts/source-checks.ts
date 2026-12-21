import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";
import ts from "typescript";
import { entryFiles } from "./component-source";
import { componentIds } from "../ds1/1-root/component-ids";

export type Implementation = "shared" | "styled" | "local" | "unverified";
export interface UsageSite { file: string; line: number; tag: string; kind: Implementation }
export interface ComponentCell {
  shared: number;
  styled: number;
  local: number;
  unverified: number;
  sites: UsageSite[];
  snapshot: "verified" | "modified" | "unverified" | "none";
  current: boolean | null;
  issues: string[];
}
export interface SourceManifest { commit: string; components: string[]; files: Record<string, string> }
const hash = (body: string | Buffer) => createHash("sha256").update(body).digest("hex");
export function moduleImports(file: string, source: string): { address: string; at: number }[] {
  const result: { address: string; at: number }[] = [];
  const syntax = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const walk = (node: ts.Node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      if (ts.isImportDeclaration(node)) {
        const clause = node.importClause;
        const names = clause?.namedBindings;
        if (clause?.isTypeOnly || (!clause?.name && names && ts.isNamedImports(names) && names.elements.length && names.elements.every(item => item.isTypeOnly))) return;
      } else {
        const names = node.exportClause;
        if (node.isTypeOnly || (names && ts.isNamedExports(names) && names.elements.length && names.elements.every(item => item.isTypeOnly))) return;
      }
      result.push({ address: node.moduleSpecifier.text, at: node.getStart(syntax) });
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const address = node.arguments[0];
      if (address && ts.isStringLiteralLike(address)) result.push({ address: address.text, at: node.getStart(syntax) });
    }
    ts.forEachChild(node, walk);
  };
  walk(syntax);
  return result;
}

export function historicalSource(dsRoot: string, commit: string, path: string): Buffer | undefined {
  let prefix = '';
  try { prefix = execFileSync('git', ['rev-parse', '--show-prefix'], { cwd: dsRoot, encoding: 'utf8' }).trim(); } catch { return; }
  for (const candidate of [...new Set([prefix + path, path, prefix + path.replace(/^ds1\//, 'DS1/'), path.replace(/^ds1\//, 'DS1/')])]) {
    try { return execFileSync('git', ['show', `${commit}:${candidate}`], { cwd: dsRoot, stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
  }
}

function emptyCell(): ComponentCell { return { shared: 0, styled: 0, local: 0, unverified: 0, sites: [], snapshot: "none", current: null, issues: [] }; }

function registeredComponents(root: string, files: string[], cells: Record<string, ComponentCell>) {
  for (const file of files) {
    const name = /^[234]-[a-z]+\/ds-([a-z-]+)\.ts$/.exec(file)?.[1];
    if (!name || !cells[name] || cells[name].snapshot === "none" || !existsSync(join(root, file))) continue;
    const text = readFileSync(join(root, file), "utf8");
    if (![...text.matchAll(/\bdefine\s*\(\s*["']ds-([a-z-]+)["']/g)].some(m => m[1] !== name)) continue;
    const { statements } = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
    if (!statements.some(node => ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === "../1-root/define" && !node.importClause?.isTypeOnly && node.importClause?.namedBindings &&
      ts.isNamedImports(node.importClause.namedBindings) && node.importClause.namedBindings.elements.some(e => !e.isTypeOnly && !e.propertyName && e.name.text === "define"))) continue;
    for (const node of statements) {
      if (!ts.isExpressionStatement(node) || !ts.isCallExpression(node.expression)) continue;
      const { expression, arguments: [tag, implementation] } = node.expression;
      if (!ts.isIdentifier(expression) || expression.text !== "define" || !tag || !ts.isStringLiteral(tag) || !implementation) continue;
      const child = tag.text.startsWith("ds-") && cells[tag.text.slice(3)];
      if (child && child.snapshot === "none") {
        const { snapshot, current, issues } = cells[name];
        Object.assign(child, { snapshot, current, issues: [...issues] });
      }
    }
  }
}

export function checkSnapshots(root: string, manifestPath: string | undefined, dsRoot: string, release?: SourceManifest): { commit: string | null; cells: Record<string, ComponentCell>; controls: ComponentCell; text: ComponentCell; prose: ComponentCell; reactInput: ComponentCell; reactButton: ComponentCell; reactOverlay: ComponentCell; reactChoice: ComponentCell; reactSplit: ComponentCell; reactComposer: ComponentCell; reactMenu: ComponentCell; reactAccordion: ComponentCell; reactAvatar: ComponentCell; reactAvatarGroup: ComponentCell; reactToken: ComponentCell; reactFilePicker: ComponentCell; reactContextMenu: ComponentCell; reactBadge: ComponentCell; entries: Record<string, ComponentCell> } {
  const cells = Object.fromEntries(Object.keys(componentIds).map(tag => [tag.slice(3), emptyCell()]));
  const entries: Record<string, ComponentCell> = {};
  const controls = emptyCell();
  const text = emptyCell();
  const prose = emptyCell();
  const reactInput = emptyCell();
  const reactButton = emptyCell();
  const reactOverlay = emptyCell();
  const reactChoice = emptyCell();
  const reactSplit = emptyCell();
  const reactComposer = emptyCell();
  const reactMenu = emptyCell();
  const reactAccordion = emptyCell();
  const reactAvatar = emptyCell();
  const reactAvatarGroup = emptyCell();
  const reactToken = emptyCell();
  const reactBadge = emptyCell();
  const reactFilePicker = emptyCell();
  const reactContextMenu = emptyCell();
  if (!manifestPath || (!release && !existsSync(join(root, manifestPath)))) return { commit: null, cells, controls, text, prose, reactInput, reactButton, reactOverlay, reactChoice, reactSplit, reactComposer, reactMenu, reactAccordion, reactAvatar, reactAvatarGroup, reactToken, reactFilePicker, reactContextMenu, reactBadge, entries };
  const manifest = release ?? JSON.parse(readFileSync(join(root, manifestPath), "utf8")) as SourceManifest;
  if (!/^[a-f0-9]{40}$/.test(manifest.commit) || !Array.isArray(manifest.components) || !manifest.files) throw new Error("Invalid component manifest");
  const snapshot = dirname(join(root, manifestPath));
  const inspected = new Map<string, { digest: string; current: boolean; verified: boolean; dependencies: (string | undefined)[] }>();
  const inspect = (file: string) => {
    const cached = inspected.get(file);
    if (cached) return cached;
    const path = resolve(snapshot, file);
    if (!path.startsWith(snapshot + "/") || !existsSync(path) || !manifest.files[file]) return;
    const body = readFileSync(path);
    const digest = hash(body);
    const latest = join(dsRoot, "ds1", file);
    const current = existsSync(latest) && hash(readFileSync(latest)) === digest;
    const dependencies: (string | undefined)[] = [];
    for (const match of body.toString().matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s*|@import\s*)["'](\.[^"']+)["']/gm)) {
      const base = resolve(dirname(path), match[1]!.split("?")[0]!);
      const dep = [base, `${base}.ts`, `${base}.json`, join(base, "index.ts")].find(f => existsSync(f) && statSync(f).isFile());
      dependencies.push(dep ? relative(snapshot, dep) : undefined);
    }
    const original = release ? undefined : historicalSource(dsRoot, manifest.commit, `ds1/${file}`);
    const verified = Boolean(release || (original && hash(original) === manifest.files[file]));
    const result = { digest, current, verified, dependencies };
    inspected.set(file, result);
    return result;
  };
  const owners: string[] = [];
  for (const component of [...manifest.components, ...entryFiles.filter(file => manifest.files[file]).map(file => `@file:${file}`), ...(manifest.files["1-root/controls.css"] ? ["@controls"] : []), ...(manifest.files["1-root/text.css"] ? ["@text"] : []), ...(manifest.files["1-root/prose.css"] ? ["@prose"] : []), ...(manifest.files["react/badge.ts"] ? ["@react-badge"] : []), ...(manifest.files["react/context-menu.ts"] || manifest.files["react/context.ts"] ? ["@react-context-menu"] : []), ...(manifest.files["react/file-picker.ts"] ? ["@react-file-picker"] : []), ...(manifest.files["react/token-field.ts"] ? ["@react-token-field"] : []), ...(manifest.files["react/avatar-group.ts"] ? ["@react-avatar-group"] : []), ...(manifest.files["react/avatar.ts"] ? ["@react-avatar"] : []), ...(manifest.files["react/accordion.ts"] ? ["@react-accordion"] : []), ...(manifest.files["react/menu.ts"] || manifest.files["react/select.ts"] ? ["@react-menu"] : []), ...(manifest.files['react/composer.ts'] ? ['@react-composer'] : []), ...(manifest.files['react/split.ts'] ? ['@react-split'] : []), ...(manifest.files['react/input.ts'] ? ['@react-input'] : []), ...(manifest.files['react/button.ts'] ? ['@react-button'] : []), ...(manifest.files['react/overlay.ts'] || manifest.files['react/dialog.ts'] ? ['@react-overlay'] : []), ...(manifest.files['react/choice.ts'] ? ['@react-choice'] : [])]) {
    const file = component.startsWith("@file:") ? component.slice("@file:".length) : undefined;
    const cell = file ? (entries[file] = emptyCell()) : component === "@text" ? text : component === "@prose" ? prose : component === "@react-badge" ? reactBadge : component === "@react-context-menu" ? reactContextMenu : component === "@react-file-picker" ? reactFilePicker : component === "@react-token-field" ? reactToken : component === "@react-avatar-group" ? reactAvatarGroup : component === "@react-avatar" ? reactAvatar : component === "@react-accordion" ? reactAccordion : component === "@controls" ? controls : component === "@react-menu" ? reactMenu : component === "@react-composer" ? reactComposer : component === '@react-input' ? reactInput : component === '@react-button' ? reactButton : component === '@react-overlay' ? reactOverlay : component === '@react-choice' ? reactChoice : component === '@react-split' ? reactSplit : cells[component];
    if (!cell) continue;
    const entry = file ?? (component === "@text" ? "1-root/text.css" : component === "@prose" ? "1-root/prose.css" : component === "@react-badge" ? "react/badge.ts" : component === "@react-context-menu" ? (manifest.files["react/context.ts"] ? "react/context.ts" : "react/context-menu.ts") : component === "@react-file-picker" ? "react/file-picker.ts" : component === "@react-token-field" ? "react/token-field.ts" : component === "@react-avatar-group" ? "react/avatar-group.ts" : component === "@react-avatar" ? "react/avatar.ts" : component === "@react-accordion" ? "react/accordion.ts" : component === "@controls" ? "1-root/controls.css" : component === "@react-menu" ? (manifest.files["react/select.ts"] ? "react/select.ts" : "react/menu.ts") : component === "@react-composer" ? "react/composer.ts" : component === '@react-input' ? 'react/input.ts' : component === '@react-button' ? 'react/button.ts' : component === '@react-overlay' ? (manifest.files['react/overlay.ts'] ? 'react/overlay.ts' : 'react/dialog.ts') : component === '@react-choice' ? 'react/choice.ts' : component === '@react-split' ? 'react/split.ts' : Object.keys(manifest.files).find(f => f.endsWith(`/ds-${component}.ts`)));
    const visited = new Set<string>();
    let modified = false, unverifiable = false, current = true;
    const visit = (file: string) => {
      if (visited.has(file)) return;
      visited.add(file);
      const result = inspect(file);
      if (!result) { unverifiable = true; cell.issues.push(`Missing dependency: ${file}`); return; }
      if (result.digest !== manifest.files[file]) { modified = true; cell.issues.push(`Locally modified: ${file}`); }
      if (!result.verified) { unverifiable = true; cell.issues.push(`Source revision not verified: ${file}`); }
      if (!result.current) current = false;
      for (const dependency of result.dependencies) {
        if (dependency) visit(dependency);
        else { unverifiable = true; cell.issues.push(`Unresolved dependency in ${file}`); }
      }
    };
    if (entry && !component.startsWith("@")) owners.push(entry);
    if (entry) visit(entry); else { unverifiable = true; cell.issues.push("Component entry missing"); }
    visit("1-root/component-tokens.css");
    if (manifest.files["1-root/controls.css"]) visit("1-root/controls.css");
    cell.snapshot = modified ? "modified" : unverifiable ? "unverified" : "verified";
    cell.current = current && !unverifiable;
  }
  registeredComponents(snapshot, owners, cells);
  if (!manifest.components.includes("context") && manifest.components.includes("menu") && cells.context && cells.menu) Object.assign(cells.context, { snapshot: cells.menu.snapshot, current: cells.menu.current, issues: [...cells.menu.issues] });
  return { commit: manifest.commit, cells, controls, text, prose, reactInput, reactButton, reactOverlay, reactChoice, reactSplit, reactComposer, reactMenu, reactAccordion, reactAvatar, reactAvatarGroup, reactToken, reactFilePicker, reactContextMenu, reactBadge, entries };
}

export interface ExcludedSurface { id: string; directory: string; reason: string }
export interface Coverage { exceptions: ExcludedSurface[]; problems: string[] }
const within = (path: string, directory: string) => path === directory || path.startsWith(directory + "/");
const archived = (path: string) => within(path, "Archive");

type Surface = { id: string; directory: string };
type Scope = Surface & { roots: string[]; modules?: Record<string, string[]> };

export function surfaceIds(apps: Pick<Scope, "id" | "modules">[]): string[] {
  return apps.flatMap(app => [app.id, ...Object.keys(app.modules ?? {})]);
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

interface AppSpec extends Scope { name: string; source?: "package" | "direct"; sharedRoots?: string[] }
export function appRoots(app: AppSpec): string[] {
  const groups = [app.roots, ...Object.values(app.modules ?? {})];
  if (groups.some(group => !Array.isArray(group) || !group.length)) throw new Error("Each app and module needs source roots.");
  const roots = groups.flat();
  if (roots.some(path => !path || path.startsWith("/") || path.split("/").includes("..")) || new Set(roots).size !== roots.length) {
    throw new Error("Invalid or duplicate source root.");
  }
  return roots;
}

export function sourceScope(spec: AppSpec): string[] {
  const scope = [...spec.roots];
  for (const path of spec.sharedRoots ?? []) {
    if (spec.source !== "package" || !/^[\w .-]+(?:\/[\w .-]+)*$/.test(path) || path.split("/").some(part => part === "." || part === "..")) {
      throw new Error("Shared source must be a studio-relative path for an installed package.");
    }
    const source = relative(spec.directory, path);
    if (!source.startsWith("../") || source === ".." || source.endsWith("/..")) throw new Error("Shared source must be outside the app.");
    scope.push(source);
  }
  return scope;
}

export function verifySharedImports(shared: string[], sources: ReadonlyMap<string, string>): void {
  const missing = new Set(shared);
  for (const [file, source] of sources) {
    if (file.startsWith("../") || !/\.[cm]?[jt]sx?$/.test(file)) continue;
    for (const { address } of moduleImports(file, source)) {
      if (!address.startsWith(".")) continue;
      const target = posix.join(dirname(file), address);
      if (!sources.has(target)) continue;
      for (const path of missing) if (target.startsWith(path + "/")) missing.delete(path);
    }
    if (!missing.size) return;
  }
  throw new Error(`No direct source import from ${[...missing].join(", ")}.`);
}
