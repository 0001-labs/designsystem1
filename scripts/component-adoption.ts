import { readDirectory, directoryHealth } from "@0001-labs/id-1";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, mkdirSync, writeFileSync, statSync, realpathSync } from "node:fs";
import { basename, dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { createRequire } from "node:module";
import { rootConnections, historicalSource, moduleImports } from "./root-adoption";
import { readIconMap, scanIcons } from "./icon-adoption";
import { packageFile, packageManifest, packageSource, type SourceManifest } from "./package-provenance";
import { surfaceCoverage, surfaceIds, type ExcludedSurface } from "./adoption-coverage";
import { countLibrarySite, libraryMethod, publishedLibrary } from "./library-provenance";
import { markdownMethod, markdownScope } from "./markdown-sites";
import componentCodes from "../shared/component-codes.json";
import { COMPONENT_COLUMNS, IMPLEMENTATION_COLUMNS, catalogueApp, type AdoptionApp, type AdoptionReport, type ComponentCell, type UsageSite } from "../shared/component-adoption";

const repository = fileURLToPath(new URL("../", import.meta.url));
const hash = (body: string | Buffer) => createHash("sha256").update(body).digest("hex");
const git = (root: string, ...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 20_000_000 }).trim();
export const excluded = /^(?:(?:client|src|web)\/)?ds1\/|(?:^|\/)(?:vendor|signIn|_generated|generated|node_modules|dist|__surface|design-lab|designLab|dev|experiments|previews|__tests__|tests|test|fixtures)(?:\/|$)|(?:\.test|\.spec|\.stories|\.d)\.[^.]+$/i;

export interface AppSpec { id1?: string; version?: string; id: string; name: string; directory: string; roots: string[]; modules?: AdoptionApp["modules"]; sharedRoots?: string[]; manifest?: string; source?: "direct" | "package"; group?: "Products" | "Clients"; excludes?: string[]; migration?: "deferred"; migrationReason?: string }
export function studioId1(studio: string): Record<string, string> {
  const codes = Object.fromEntries([join(studio, "System/.id"), join(repository, ".id")].flatMap(file => {
    const directory = readDirectory(readFileSync(file, "utf8"));
    const errors = directoryHealth(directory);
    if (errors.length) throw new Error(errors.join("\n"));
    return (directory.allocations ?? []).map(entry => [entry.key.replace(/^catalogue:/, ""), entry.code]);
  }));
  for (const entry of componentCodes) if (!codes[entry.id]) throw new Error(`Missing component allocation: ${entry.id}`);
  return codes;
}
const adoptionConfig = (studio: string) => process.env.ADOPTION_CONFIG ? resolve(process.env.ADOPTION_CONFIG) : join(studio, "System/server/component-adoption.config.json");
export function appRoots(app: AppSpec): string[] {
  const groups = [app.roots, ...Object.values(app.modules ?? {})];
  if (groups.some(group => !Array.isArray(group) || !group.length)) throw new Error("Each app and module needs source roots.");
  const roots = groups.flat();
  if (roots.some(path => !path || path.startsWith("/") || path.split("/").includes("..")) || new Set(roots).size !== roots.length) {
    throw new Error("Invalid or duplicate adoption source root.");
  }
  return roots;
}

export function loadAppSpecs(studio: string, configPath = adoptionConfig(studio)): AppSpec[] {
  const config = JSON.parse(readFileSync(configPath, "utf8")) as { apps: AppSpec[] };
  if (!Array.isArray(config.apps) || !config.apps.length) throw new Error("The studio adoption configuration has no apps.");
  const ids = surfaceIds(config.apps);
  if (ids.some(id => !id) || new Set(ids).size !== ids.length) throw new Error("Invalid or duplicate adoption app or module id.");
  for (const app of config.apps) {
    if (!app.name || !app.directory || app.directory.startsWith("/")) throw new Error("Invalid adoption app scope.");
    app.roots = appRoots(app);
  }
  const inventoryPath = join(studio, "System/server/system-inventory.json");
  const nodes = existsSync(inventoryPath) ? (JSON.parse(readFileSync(inventoryPath, "utf8")) as { nodes: { id: string; version?: string; instructions?: { path: string }[] }[] }).nodes : [];
  const glossary = studioId1(studio);
  return config.apps.map(app => {
    const node = nodes.find(node => node.id === app.id) ?? nodes.find(node => node.instructions?.some(brief => resolve(brief.path) === resolve(studio, app.directory, "AGENTS.md")));
    const id1 = node && glossary[node.id];
    return { ...app, ...(id1 ? { id1 } : {}), ...(node?.version ? { version: node.version } : {}) };
  });
}
const known = new Set(IMPLEMENTATION_COLUMNS.map(c => c.id));
const siteChromeFiles = ["1-root/header.css", "1-root/footer.css", "1-root/header.ts"];
const siteChromeBlocks: Record<string, { component: string; sheet: string }> = { "ds-header": { component: "header", sheet: "1-root/header.css" }, "ds-footer": { component: "footer", sheet: "1-root/footer.css" } };
const blockClasses: Record<string, { component: string; sheet: string }> = { "ds-context__item": { component: "context", sheet: "1-root/context.css" }, "ds-empty": { component: "empty", sheet: "1-root/empty.css" }, "ds-notice": { component: "message", sheet: "1-root/notice.css" }, "ds-table": { component: "table", sheet: "1-root/table.css" }, "ds-carousel": { component: "carousel", sheet: "1-root/carousel.css" }, "ds-card": { component: "card", sheet: "1-root/card.css" }, "ds-stat": { component: "stat", sheet: "1-root/figures.css" }, "ds-progress": { component: "progress", sheet: "1-root/progress.css" }, "ds-row": { component: "row", sheet: "1-root/row.css" }, ...siteChromeBlocks };
const blockPart = /^ds-(?:empty|notice|carousel|progress|card|stat|header|footer)__/;
const rowPart = /^ds-row__/;
const entryFiles = ["1-root/context.css", "1-root/empty.css", "1-root/notice.css", "1-root/table.css", "1-root/carousel.css", "1-root/card.css", "1-root/figures.css", "1-root/progress.css", "1-root/row.css", "react/empty.ts", "react/carousel.ts", "react/stat.ts", "react/progress.ts", "1-root/tooltips.ts", "1-root/feedback.ts", "1-root/feedback-overlays.ts", ...siteChromeFiles];
const native: Record<string, string> = { a: "link", button: "button", input: "input", select: "select", textarea: "textarea", p: "text", h1: "text", h2: "text", h3: "text", h4: "text", h5: "text", h6: "text", ul: "list", ol: "list", table: "table", form: "form", dialog: "overlay", details: "accordion", meter: "progress", progress: "progress", kbd: "kbd" };
export type TagSite = { tag: string; line: number; nativeStyle?: string; prose?: boolean; dialogRole?: boolean; controlKind?: "checkbox" | "radio" | "switch" | "color" | "file-picker" | "range"; column?: string; module?: "tooltips"; imported?: string };
type OpenElement = { tag: string; type?: string; control?: string; prose?: boolean; className?: string; site?: TagSite; specimen?: boolean; children?: OpenElement[]; content?: boolean };
type Stack = OpenElement[] & { inTag?: boolean; pending?: OpenElement };
const styleClasses = new Set([...entryFiles, "1-root/text.css"].filter(file => file.endsWith(".css")).flatMap(file => {
  const css = readFileSync(join(repository, "ds1", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  return Array.from(css.matchAll(/\.(ds-[\w-]+)/g), match => match[1]);
}));
const textTags = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6"]);
const untitled = new Set(["abbr", "iframe", "link", "style", "meta", "title"]);
const browserDialogs = new Set(["alert", "confirm", "prompt"]);
const tooltipSites = (tag: string, line: number, title: string | undefined, tooltip: string | undefined): TagSite[] => [
  ...(title?.trim() && !untitled.has(tag) ? [{ tag: `${tag}[title]`, line, column: "tooltip" }] : []),
  ...(tooltip?.trim() ? [{ tag: `${tag}[data-tooltip]`, line, column: "tooltip", module: "tooltips" as const }] : []),
];
function structureColumn(tag: string, role?: string) {
  if (tag.includes("-")) return;
  if (tag === "header" || role === "banner") return "header";
  if (tag === "nav" || role === "navigation") return "navigation";
  if (tag === "footer" || role === "contentinfo") return "footer";
  if (tag !== "table" && (role === "table" || role === "grid")) return "table";
}
function frameSlot(host: string, tag: string, slot?: string) {
  return (host === "ds-app" || host === "ds-page") && slot === tag && (tag === "header" || tag === "nav" || tag === "footer");
}
function navigationOwner(tag: string, className: string) {
  if (tag !== "nav") return;
  const classes = className.split(/\s+/);
  if (classes.includes("ds-header__nav")) return "ds-header";
  if (classes.includes("ds-footer__columns") || classes.includes("ds-footer__preferences")) return "ds-footer";
}
const isRange = (tag: string, role: string | undefined, type: string | undefined) => (role === "slider" && !tag.includes("-")) || (tag === "input" && type === "range");
function inputKind(tag: string, role?: string, type?: string): TagSite["controlKind"] {
  if (role === "switch") return "switch";
  if (isRange(tag, role, type)) return "range";
  if (tag !== "input") return;
  if (type === "file") return "file-picker";
  if (type === "checkbox" || type === "radio" || type === "color") return type;
}
function framedControl(host: string, tag: string, control?: string, type?: string) {
  if (host === "ds-button") return control === "slotted" && (tag === "button" || tag === "a");
  if (tag === "input") {
    if (host === "ds-token-field") return true;
    const kind = inputKind(tag, undefined, type?.toLowerCase());
    return kind !== undefined && kind !== "range" && host === `ds-${kind}`;
  }
  return (host === "ds-switch" && tag === "button") || (host === "ds-overlay" && tag === "dialog")
    || (host === "ds-select" && tag === "select") || (host === "ds-composer" && tag === "textarea");
}
const rangeTag = (tag: string) => tag === "input" ? "input[type=range]" : `${tag}[role=slider]`;
function markupAttribute(attributes: string, name: string) {
  const match = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([\\w-]+)(?=\\s|/?$))`, "i").exec(attributes);
  return match?.[1] ?? match?.[2] ?? match?.[3];
}
const markupFlag = (attributes: string, name: string) => new RegExp(`(?:^|\\s)${name}(?=[\\s=/]|$)`).test(attributes);
const dialogFrame = (open: { tag: string; className?: string }) => open.tag === "ds-overlay" || (open.tag === "dialog" && /(?:^|\s)ds-overlay(?:\s|$)/.test(open.className ?? ""));
function wrapsDs1(tag: string, children: { tag: string; content?: boolean; children?: { tag: string }[] }[], content: boolean | undefined): boolean {
  if (content) return false;
  if (textTags.has(tag)) return children.length === 1 && children[0]!.tag === "ds-text";
  if (tag !== "ul" && tag !== "ol") return false;
  return children.length > 0 && children.every(child => child.tag === "ds-row" || (child.tag === "li" && !child.content && Boolean(child.children?.length) && child.children!.every(row => row.tag === "ds-row")));
}
function staticClasses(expression: ts.Expression | undefined): string | undefined {
  if (!expression) return undefined;
  if (ts.isStringLiteralLike(expression)) return expression.text;
  if (ts.isTemplateExpression(expression)) return [expression.head.text, ...expression.templateSpans.map(span => span.literal.text)].join(" ");
  if (ts.isParenthesizedExpression(expression)) return staticClasses(expression.expression);
  if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const parts = [staticClasses(expression.left), staticClasses(expression.right)].filter((part): part is string => part !== undefined);
    return parts.length ? parts.join("") : undefined;
  }
  return undefined;
}
const proseTags = new Set([...textTags, "ul", "ol", "table", "kbd"]);
export const nativePieces: Record<string, string> = { "ds-field": "form", "ds-avatar": "avatar", "ds-badge": "badge", "ds-icon": "icon", "ds-drop": "file-picker" };
const nativeColumns: Record<string, string> = { ...nativePieces, "ds-toggle": "toggle", "ds-link": "link" };
const fieldParts = ["ds-field__label", "ds-field__hint", "ds-field__error"];
export const definedNativeClasses = new Set([...Object.keys(nativeColumns), ...fieldParts, "ds-range"]);
function nativeStyle(tag: string, className: string, type?: string): string | undefined {
  if (tag === "input" && type === "range") return className.split(/\s+/).includes("ds-range") ? "ds-range" : undefined;
  const classes = className.split(/\s+/);
  const block = classes.find(name => Object.hasOwn(blockClasses, name));
  if (block) return block;
  if (classes.some(name => rowPart.test(name) && styleClasses.has(name))) return "block-part";
  if (textTags.has(tag) && classes.some(name => blockPart.test(name) && styleClasses.has(name))) return "block-part";
  if (tag === "button" && classes.includes("ds-progress__dot")) return "block-part";
  if (textTags.has(tag)) return classes.some(name => name === "ds-text" || (name.startsWith("ds-text--") && styleClasses.has(name))) ? "ds-text" : fieldParts.find(name => classes.includes(name));
  const supported = tag === "a" ? ["ds-button", "ds-link"] : tag === "button" ? ["ds-toggle", "ds-button", "ds-switch"] : ["input", "select", "textarea"].includes(tag) ? ["ds-input", "ds-textarea", "ds-select", "ds-checkbox", "ds-radio"] : tag === "dialog" ? ["ds-overlay"] : tag === "kbd" ? ["ds-menu__shortcut"] : [];
  return supported.find(name => classes.includes(name)) ?? (native[tag] ? undefined : Object.keys(nativePieces).find(name => classes.includes(name)));
}
const fileFrameClass = (className: string | undefined) => (className ?? "").split(/\s+/).find(name => name === "ds-drop" || name === "ds-button");
function claimFileFrame(label: TagSite | undefined, frameClass: string) {
  if (!label || frameClass !== "ds-button") return;
  label.nativeStyle = "ds-button";
  label.controlKind = "file-picker";
}
function jsxClassName(initializer: ts.JsxAttributeValue | undefined): string {
  if (initializer && ts.isStringLiteral(initializer)) return initializer.text;
  if (!initializer || !ts.isJsxExpression(initializer) || !initializer.expression) return "";
  const expression = initializer.expression;
  if (ts.isStringLiteralLike(expression)) return expression.text;
  if (ts.isTemplateExpression(expression)) return [expression.head.text, ...expression.templateSpans.map(span => span.literal.text)].join(" ");
  return "";
}

const registrations = new Map<string, Map<string, string>>();
function registeredTag(binding: { module: string; name: string } | undefined) {
  const entry = binding && /^@0001-labs\/design-system-1\/(ds1\/[234]-[a-z]+\/ds-[a-z-]+)(?:\.js)?$/.exec(binding.module)?.[1];
  if (!binding || !entry) return;
  if (!registrations.has(entry)) {
    const file = join(repository, entry + ".ts");
    const source = existsSync(file) ? readFileSync(file, "utf8") : "";
    const definitions = source.matchAll(/^define\(["'](ds-[\w-]+)["'],\s*(\w+)\)/gm);
    registrations.set(entry, new Map(Array.from(definitions, match => [match[2]!, match[1]!])));
  }
  return registrations.get(entry)!.get(binding.name);
}

interface Builder { classParam?: number }
type Binding = { builder?: Builder; frame?: ts.FunctionDeclaration | ts.ClassDeclaration };
type BindingLookup = (module: string, name: string) => Binding | undefined;

function returnedTemplate(fn: ts.FunctionLikeDeclaration) {
  let body = fn.body;
  if (body && ts.isBlock(body)) {
    const first = body.statements[0];
    if (body.statements.length !== 1 || !first || !ts.isReturnStatement(first)) return;
    body = first.expression;
  }
  if (body && ts.isTaggedTemplateExpression(body) && ts.isIdentifier(body.tag) && body.tag.text === "html" && ts.isTemplateExpression(body.template)) return body.template;
}

function isDocumentCreate(node: ts.CallExpression) {
  const callee = node.expression;
  return ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression) && callee.expression.text === "document" && callee.name.text === "createElement";
}

function script(file: string, source: string) {
  return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
}

function domBuilders(ast: ts.SourceFile, exportsOnly = false) {
  const builders = new Map<string, Builder>();
  const findBuilders = (node: ts.Node) => {
    const definition = ts.isFunctionDeclaration(node) && node.name ? { name: node.name.text, fn: node as ts.FunctionLikeDeclaration }
      : ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)) ? { name: node.name.text, fn: node.initializer as ts.FunctionLikeDeclaration } : undefined;
    const [first, ...rest] = definition?.fn.parameters ?? [];
    if (definition?.fn.body && first && ts.isIdentifier(first.name)) {
      const tag = first.name.text;
      const params = rest.map(parameter => ts.isIdentifier(parameter.name) ? parameter.name.text : "");
      const classParam = (name: ts.Expression | undefined) => name && ts.isIdentifier(name) && params.includes(name.text) ? params.indexOf(name.text) + 1 : undefined;
      let creates = false, element: string | undefined, classes: number | undefined;
      const inspect = (inner: ts.Node) => {
        if (ts.isFunctionLike(inner)) return;
        if (ts.isCallExpression(inner) && isDocumentCreate(inner) && inner.arguments[0] && ts.isIdentifier(inner.arguments[0]) && inner.arguments[0].text === tag) {
          creates = true;
          if (ts.isVariableDeclaration(inner.parent) && ts.isIdentifier(inner.parent.name)) element = inner.parent.name.text;
        }
        if (element && ts.isBinaryExpression(inner) && inner.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(inner.left) && inner.left.name.text === "className" && inner.left.expression.getText(ast) === element) classes ??= classParam(inner.right);
        if (element && ts.isCallExpression(inner) && ts.isPropertyAccessExpression(inner.expression)) {
          const owner = inner.expression.expression;
          if (inner.expression.name.text === "setAttribute" && owner.getText(ast) === element && inner.arguments[0] && ts.isStringLiteralLike(inner.arguments[0]) && inner.arguments[0].text === "class") classes ??= classParam(inner.arguments[1]);
          if (inner.expression.name.text === "add" && ts.isPropertyAccessExpression(owner) && owner.name.text === "classList" && owner.expression.getText(ast) === element) classes ??= classParam(inner.arguments[0]);
        }
        ts.forEachChild(inner, inspect);
      };
      inspect(definition.fn.body);
      if (creates) builders.set(definition.name, classes === undefined ? {} : { classParam: classes });
    }
    if (!exportsOnly) ts.forEachChild(node, findBuilders);
  };
  if (exportsOnly) {
    for (const statement of ast.statements) {
      if (!ts.canHaveModifiers(statement) || !ts.getModifiers(statement)?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
      if (ts.isVariableStatement(statement)) statement.declarationList.declarations.forEach(findBuilders);
      else findBuilders(statement);
    }
  } else findBuilders(ast);
  return builders;
}

export function projectReader(root: string, sources: ReadonlyMap<string, string>) {
  const exports = new Map<string, Map<string, Binding>>();
  for (const [file, source] of sources) {
    if (!/\.[cm]?[jt]sx?$/.test(file) || !/\bexport\b/.test(source) || !/\bcreateElement\s*\(\s*[$\w]|<ds-/.test(source)) continue;
    const ast = script(file, source);
    const register = (name: string, binding: Binding) => {
      const modules = exports.get(name) ?? new Map<string, Binding>();
      modules.set(resolve(root, file), binding);
      exports.set(name, modules);
    };
    for (const [name, builder] of domBuilders(ast, true)) register(name, { builder });
    for (const node of ast.statements) {
      if (!(ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) || !node.name || !node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
      if (ts.isClassDeclaration(node) ? node.members.some(m => ts.isMethodDeclaration(m) && returnedTemplate(m)) : returnedTemplate(node)) {
        register(node.name.text, { frame: node });
      }
    }
  }
  return (file: string, names?: ReadonlySet<string>) => readSource(file, sources.get(file)!, names, (module, name) => {
    const modules = exports.get(name);
    if (!modules || !(module.startsWith(".") || module.startsWith("@/"))) return;
    const target = resolveImport(root, resolve(root, file), module, sources);
    return target ? modules.get(target) : undefined;
  });
}

export function readProject(root: string, sources: ReadonlyMap<string, string>, files = [...sources.keys()]) {
  const read = projectReader(root, sources);
  const reads = new Map<string, ReturnType<typeof read>>();
  const exportsInMarkup = new Map<string, Set<string>>();
  const pending = new Set(files);
  for (const file of pending) {
    pending.delete(file);
    const result = read(file, exportsInMarkup.get(file));
    reads.set(file, result);
    for (const { module, name } of result.markupImports) {
      if (!module.startsWith(".") && !module.startsWith("@/")) continue;
      const target = resolveImport(root, resolve(root, file), module, sources);
      const path = target && relative(root, target);
      if (!path || !(reads.has(path) || pending.has(path))) continue;
      const names = exportsInMarkup.get(path) ?? new Set<string>();
      if (names.has(name)) continue;
      names.add(name);
      exportsInMarkup.set(path, names);
      pending.add(path);
    }
  }
  return reads;
}

export function sourceSites(file: string, source: string, exported?: ReadonlySet<string>): TagSite[] {
  return readSource(file, source, exported).sites;
}
export function readSource(file: string, source: string, exported?: ReadonlySet<string>, lookup?: BindingLookup): { sites: TagSite[]; markupImports: { module: string; name: string }[] } {
  const found: TagSite[] = [];
  const markupImports: { module: string; name: string }[] = [];
  const dropped = new Set<TagSite>();
  const line = (offset: number) => source.slice(0, offset).split("\n").length;
  const markup = (text: string, offset: number, stack: Stack = [], followed = false) => {
    const clean = text.replace(/<!--[\s\S]*?-->/g, match => match.replace(/[^\n]/g, " "));
    let cursor = 0;
    if (stack.inTag) {
      const end = clean.indexOf(">");
      const attributes = clean.slice(0, end < 0 ? clean.length : end);
      const later = markupAttribute(attributes, "class");
      const pending = stack.pending;
      if (pending?.tag === "ds-button") pending.control ??= markupAttribute(attributes, "control");
      if (pending?.site && frameSlot(stack.at(-2)?.tag ?? "", pending.tag, markupAttribute(attributes, "slot"))) dropped.add(pending.site);
      if (pending?.tag === "input" && pending.site) {
        const type = markupAttribute(attributes, "type")?.toLowerCase();
        pending.type ??= type;
        const host = stack.at(-1);
        if (type && host && framedControl(host.tag, "input", host.control, type)) dropped.add(pending.site);
        const kind = inputKind("input", markupAttribute(attributes, "role"), type);
        if (kind) pending.site.controlKind = kind;
        if (kind === "range") {
          pending.site.tag = rangeTag("input");
          pending.site.nativeStyle = nativeStyle("input", pending.className ?? "", pending.type);
        }
      }
      if (later && pending) {
        pending.className = [pending.className, later].filter(Boolean).join(" ");
        if (pending.site) pending.site.nativeStyle = nativeStyle(pending.tag, pending.className, pending.type);
      }
      if (end < 0) return;
      cursor = end + 1;
      stack.inTag = false;
    }
    const content = (from: number, to: number) => { const top = stack.at(-1); if (top && from < to && /\S/.test(clean.slice(from, to))) top.content = true; };
    for (const match of clean.matchAll(/<(\/?)([A-Za-z][\w.-]*)(?=[\s/>])/g)) {
      if (match.index! < cursor) continue;
      content(cursor, match.index!);
      const end = clean.indexOf(">", match.index!);
      cursor = end < 0 ? clean.length : end + 1;
      stack.inTag = end < 0;
      const tag = match[2]!;
      if (match[1]) {
        let at = stack.length - 1;
        while (at >= 0 && stack[at]!.tag !== tag) at--;
        if (at >= 0) {
          const closed = stack[at]!;
          if (closed.site && wrapsDs1(closed.tag, closed.children ?? [], closed.content)) dropped.add(closed.site);
          stack.length = at;
        }
        continue;
      }
      const parentElement = stack.at(-1);
      const parent = parentElement?.tag ?? "";
      const attributes = clean.slice(match.index! + match[0].length).split(">")[0]!;
      const type = markupAttribute(attributes, "type")?.toLowerCase();
      const fileFrame = tag === "input" && parent === "label" && type === "file" ? fileFrameClass(parentElement!.className) : undefined;
      const frame = framedControl(parent, tag, parentElement?.control, type) || frameSlot(parent, tag, markupAttribute(attributes, "slot")) || Boolean(fileFrame);
      const inProse = proseTags.has(tag) && [...stack].reverse().find(open => open.prose !== undefined)?.prose === true;
      const prose = /(?:^|\s)data-ds-not-prose(?=[\s=/]|$)/.test(attributes) ? false : /(?:^|\s)data-ds-prose(?=[\s=/]|$)/.test(attributes) ? true : undefined;
      const className = markupAttribute(attributes, "class") ?? /(?:^|\s)class\s*=\s*["']([^"']*)$/.exec(attributes)?.[1] ?? "";
      const specimen = markupFlag(attributes, "data-ds-specimen") || stack.some(open => open.specimen);
      const open: OpenElement = { tag, type, prose, className, children: [], ...(specimen ? { specimen } : {}) };
      if (tag === "ds-button") open.control = markupAttribute(attributes, "control");
      parentElement?.children?.push(open);
      stack.pending = stack.inTag ? open : undefined;
      if (!/\/\s*$/.test(attributes) && !/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag)) stack.push(open);
      if (specimen) continue;
      const at = line(offset + match.index!);
      found.push(...tooltipSites(tag, at, markupAttribute(attributes, "title"), markupAttribute(attributes, "data-tooltip")));
      if (fileFrame) claimFileFrame(parentElement!.site, fileFrame);
      const dialogPart = markupFlag(attributes, "data-ds-overlay") && stack.some(element => element !== open && dialogFrame(element));
      const owner = navigationOwner(tag, className);
      if (frame || dialogPart || (owner && stack.some(item => item !== open && item.site?.nativeStyle === owner))) continue;
      const role = markupAttribute(attributes, "role");
      const dialogRole = role === "dialog" || role === "alertdialog";
      const column = structureColumn(tag, role);
      const controlKind = inputKind(tag, role, type);
      const site: TagSite = { tag: column && role ? `${tag}[role=${role}]` : controlKind === "range" ? rangeTag(tag) : tag, line: at, nativeStyle: nativeStyle(tag, className, type), ...(inProse ? { prose: true } : {}), ...(dialogRole ? { dialogRole } : {}), ...(controlKind ? { controlKind } : {}), ...(column ? { column } : {}) };
      open.site = site;
      found.push(site);
    }
    content(cursor, clean.length);
    if (followed && !stack.inTag && stack.length) stack.at(-1)!.content = true;
  };
  const kept = () => ({ sites: found.filter(site => !dropped.has(site)), markupImports });
  if (/\.(html?|astro)$/.test(file)) {
    const body = source.replace(/^---[\s\S]*?\n---/, match => match.replace(/[^\n]/g, " "));
    markup(body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, match => match.replace(/[^\n]/g, " ")), 0);
    for (const match of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
      const start = match.index! + match[0].indexOf(">") + 1;
      const embedded = readSource("embedded.ts", match[1]!, undefined, lookup);
      found.push(...embedded.sites.map(site => ({ ...site, line: site.line + line(start) - 1 })));
      markupImports.push(...embedded.markupImports);
    }
    return kept();
  }
  const ast = script(file, source);
  const reactFactories = new Set<string>();
  const importSources = new Map<string, { module: string; name: string }>();
  for (const statement of ast.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.importClause?.isTypeOnly) continue;
    const module = statement.moduleSpecifier.text;
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) for (const binding of bindings.elements) {
      if (binding.isTypeOnly) continue;
      const name = (binding.propertyName ?? binding.name).text;
      importSources.set(binding.name.text, { module, name });
      if (module === "react" && name === "createElement") reactFactories.add(binding.name.text);
    }
  }
  const declared = new Set<string>();
  const imported = new Map<string, string>();
  const findNames = (node: ts.Node) => {
    if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isFunctionExpression(node)) && node.name) declared.add(node.name.text);
    if ((ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node)) && ts.isIdentifier(node.name)) declared.add(node.name.text);
    if ((ts.isImportClause(node) || ts.isNamespaceImport(node) || ts.isImportEqualsDeclaration(node)) && node.name) declared.add(node.name.text);
    if (ts.isImportSpecifier(node)) imported.set(node.name.text, (node.propertyName ?? node.name).text);
    ts.forEachChild(node, findNames);
  };
  findNames(ast);
  const builders = domBuilders(ast);
  const fromImport = new Map<string, Binding>();
  if (lookup) for (const [local, { module, name }] of importSources) {
    const binding = lookup(module, name);
    if (binding) fromImport.set(local, binding);
  }
  let checker: ts.TypeChecker | undefined;
  const bindingFor = (id: ts.Identifier) => {
    const binding = fromImport.get(id.text);
    if (!binding || !declared.has(id.text)) return binding;
    if (!checker) {
      const options = { noLib: true, noResolve: true, allowJs: true, types: [] };
      const host = ts.createCompilerHost(options);
      host.getSourceFile = path => path === file ? ast : undefined;
      checker = ts.createProgram([file], options, host).getTypeChecker();
    }
    return checker.getSymbolAtLocation(id)?.declarations?.some(ts.isImportSpecifier) ? binding : undefined;
  };
  const builderFor = (id: ts.Identifier) => bindingFor(id)?.builder ?? builders.get(id.text);
  type Creation = ts.CallExpression | ts.NewExpression;
  const createdTag = (node: ts.Node): string | undefined => {
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && !declared.has(node.expression.text)) return registeredTag(importSources.get(node.expression.text));
    if (!ts.isCallExpression(node)) return undefined;
    const tag = node.arguments[0];
    if (!tag || !ts.isStringLiteralLike(tag)) return undefined;
    if (isDocumentCreate(node)) return tag.text;
    return ts.isIdentifier(node.expression) && builderFor(node.expression) ? tag.text : undefined;
  };
  type Created = { tag: string; call: Creation; classes: string[]; slot?: string; control?: string; type?: string; title?: string; tooltip?: string; role?: string; specimen?: boolean };
  const created = new Map<Creation, Created>();
  const assignedTarget = (node: ts.Node) => ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
    && node.expression.name.text === "assign" && ts.isIdentifier(node.expression.expression)
    && node.expression.expression.text === "Object" && !declared.has("Object") && !imported.has("Object")
    && node.arguments[0] && ts.isCallExpression(node.arguments[0]) && isDocumentCreate(node.arguments[0])
    ? node.arguments[0] : undefined;
  function literalProperties(sources: readonly ts.Expression[]) {
    let props: Record<string, string> = {};
    for (const source of sources) {
      if (!ts.isObjectLiteralExpression(source)) { props = {}; continue; }
      for (const property of source.properties) {
        if (!property.name || ts.isComputedPropertyName(property.name)) { props = {}; continue; }
        const name = property.name.getText(ast).replace(/["']/g, "");
        if (ts.isPropertyAssignment(property) && ts.isStringLiteralLike(property.initializer)) props[name] = property.initializer.text;
        else delete props[name];
      }
    }
    return props;
  }
  function creation(node: ts.Node): Created | undefined {
    const call = assignedTarget(node) ?? node;
    if (!ts.isCallExpression(call) && !ts.isNewExpression(call)) return;
    const tag = createdTag(call);
    if (!tag) return;
    const existing = created.get(call);
    if (existing) return existing;
    const { className, type, control, role, slot, title } = call !== node && ts.isCallExpression(node) ? literalProperties(node.arguments.slice(1)) : {};
    const element: Created = { tag, call, type, control, role, slot, title, classes: className ? [className] : [] };
    created.set(call, element);
    return element;
  }
  const consumed = new Set<ts.Node>();
  const markupTargets = new Map<ts.Node, Creation>();
  const trackCreated = (scope: ts.Node) => {
    if (ts.isSourceFile(scope) || ts.isBlock(scope)) {
      const elements = new Map<string, Created>();
      const inspect = (node: ts.Node) => {
        if (node !== scope && (ts.isBlock(node) || ts.isFunctionLike(node))) return;
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
          const item = creation(node.initializer);
          if (item) elements.set(node.name.text, item);
        }
        if (ts.isBinaryExpression(node) && [ts.SyntaxKind.EqualsToken, ts.SyntaxKind.PlusEqualsToken].includes(node.operatorToken.kind)) {
          const item = node.operatorToken.kind === ts.SyntaxKind.EqualsToken ? creation(node.right) : undefined;
          if (item) elements.set(node.left.getText(ast), item);
          else if (ts.isPropertyAccessExpression(node.left)) {
            const name = node.left.name.text;
            const element = elements.get(node.left.expression.getText(ast));
            const literal = ts.isStringLiteralLike(node.right) ? node.right.text : undefined;
            if (element && name === "className") {
              if (node.operatorToken.kind === ts.SyntaxKind.EqualsToken) element.classes = [];
              element.classes.push(staticClasses(node.right) ?? "");
            }
            if (element && (name === "type" || name === "control" || name === "slot")) element[name] = literal;
            if (element && name === "title" && literal !== undefined) element.title = literal;
            if (element && name === "role" && literal !== undefined) element.role = literal;
            if (element && name === "innerHTML") markupTargets.set(node.right, element.call);
            if (ts.isPropertyAccessExpression(node.left.expression) && node.left.expression.name.text === "dataset") {
              const owner = elements.get(node.left.expression.expression.getText(ast));
              if (owner && name === "dsSpecimen") owner.specimen = true;
              if (owner && name === "tooltip" && literal !== undefined) owner.tooltip = literal;
            }
          }
        }
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
          const method = node.expression.name.text, owner = node.expression.expression;
          const element = elements.get(owner.getText(ast));
          const [name, value] = node.arguments;
          if (element && method === "setAttribute" && name && ts.isStringLiteralLike(name)) {
            const literal = value && ts.isStringLiteralLike(value) ? value.text : undefined;
            if (name.text === "class") element.classes = [staticClasses(value) ?? ""];
            if (name.text === "data-ds-specimen") element.specimen = true;
            if (name.text === "type" || name.text === "control" || name.text === "slot") element[name.text] = literal;
            if (literal !== undefined && name.text === "title") { element.title = literal; consumed.add(node); }
            if (literal !== undefined && name.text === "data-tooltip") { element.tooltip = literal; consumed.add(node); }
            if (literal !== undefined && name.text === "role" && (structureColumn("", literal) || literal === "slider")) { element.role = literal; consumed.add(node); }
          }
          if (element && method === "insertAdjacentHTML" && name && value && ts.isStringLiteralLike(name) && ["afterbegin", "beforeend"].includes(name.text)) markupTargets.set(value, element.call);
          if (method === "add" && ts.isPropertyAccessExpression(owner) && owner.name.text === "classList") {
            const listOwner = elements.get(owner.expression.getText(ast));
            if (listOwner) for (const arg of node.arguments) if (ts.isStringLiteralLike(arg)) listOwner.classes.push(arg.text);
          }
        }
        ts.forEachChild(node, inspect);
      };
      for (const statement of scope.statements) inspect(statement);
    }
    ts.forEachChild(scope, trackCreated);
  };
  trackCreated(ast);
  const frameHosts = new Map<Creation, string>();
  const findFrames = (scope: ts.Node) => {
    if (ts.isSourceFile(scope) || ts.isBlock(scope)) {
      const creations = new Map<string, Created>();
      for (const statement of scope.statements) {
        if (ts.isVariableStatement(statement) && (statement.declarationList.flags & ts.NodeFlags.Const)) {
          for (const declaration of statement.declarationList.declarations) {
            const item = declaration.initializer && creation(declaration.initializer);
            if (item && ts.isIdentifier(declaration.name)) creations.set(declaration.name.text, item);
          }
        }
        if (!ts.isExpressionStatement(statement) || !ts.isCallExpression(statement.expression)) continue;
        const call = statement.expression;
        if (!ts.isPropertyAccessExpression(call.expression) || !ts.isIdentifier(call.expression.expression) || !["append", "appendChild"].includes(call.expression.name.text)) continue;
        const host = creations.get(call.expression.expression.text);
        if (!host) continue;
        for (const arg of call.arguments) {
          const child = ts.isIdentifier(arg) ? creations.get(arg.text) : undefined;
          if (child && (framedControl(host.tag, child.tag, host.control, child.type) || frameSlot(host.tag, child.tag, child.slot))) frameHosts.set(child.call, host.tag);
        }
      }
    }
    ts.forEachChild(scope, findFrames);
  };
  findFrames(ast);
  const declarationOf = (identifier: ts.Identifier): ts.Node | undefined => {
    for (let scope: ts.Node | undefined = identifier.parent; scope; scope = scope.parent) {
      if (ts.isFunctionLike(scope)) for (const parameter of scope.parameters) if (ts.isIdentifier(parameter.name) && parameter.name.text === identifier.text) return parameter;
      if ((ts.isForStatement(scope) || ts.isForOfStatement(scope) || ts.isForInStatement(scope)) && scope.initializer && ts.isVariableDeclarationList(scope.initializer)) {
        for (const declaration of scope.initializer.declarations) if (ts.isIdentifier(declaration.name) && declaration.name.text === identifier.text) return declaration;
      }
      const statements = ts.isBlock(scope) || ts.isSourceFile(scope) || ts.isCaseClause(scope) || ts.isDefaultClause(scope) || ts.isModuleBlock(scope) ? scope.statements : undefined;
      for (const statement of statements ?? []) {
        if (ts.isFunctionDeclaration(statement) && statement.name?.text === identifier.text) return statement;
        if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) if (ts.isIdentifier(declaration.name) && declaration.name.text === identifier.text) return declaration;
      }
    }
    return undefined;
  };
  const returned = (fn: ts.FunctionLikeDeclaration): ts.Node[] => {
    if (fn.body && !ts.isBlock(fn.body)) return [fn.body];
    const found: ts.Node[] = [];
    const visit = (node: ts.Node) => { if (ts.isReturnStatement(node) && node.expression) found.push(node.expression); if (!ts.isFunctionLike(node)) ts.forEachChild(node, visit); };
    if (fn.body) ts.forEachChild(fn.body, visit);
    return found;
  };
  const assignedValues = new Map<ts.Node, ts.Node[]>();
  const findAssigned = (node: ts.Node) => {
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.EqualsToken, ts.SyntaxKind.PlusEqualsToken].includes(node.operatorToken.kind) && ts.isIdentifier(node.left)) {
      const declaration = declarationOf(node.left);
      if (declaration) assignedValues.set(declaration, [...(assignedValues.get(declaration) ?? []), node.right]);
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ["push", "unshift"].includes(node.expression.name.text) && ts.isIdentifier(node.expression.expression)) {
      const declaration = declarationOf(node.expression.expression);
      if (declaration) assignedValues.set(declaration, [...(assignedValues.get(declaration) ?? []), ...node.arguments]);
    }
    ts.forEachChild(node, findAssigned);
  };
  findAssigned(ast);
  const valuesOf = (declaration: ts.Node): ts.Node[] => {
    if (ts.isFunctionDeclaration(declaration)) return returned(declaration);
    if (!ts.isVariableDeclaration(declaration)) return [];
    const value = declaration.initializer;
    const initial = !value ? [] : ts.isArrowFunction(value) || ts.isFunctionExpression(value) ? returned(value) : ts.isObjectLiteralExpression(value) ? [] : [value];
    return [...initial, ...(assignedValues.get(declaration) ?? [])];
  };
  const markupStrings = new Map<ts.Node, Creation | undefined>();
  const followed = new Set<ts.Node>();
  const collect = (node: ts.Node, target: Creation | undefined) => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ["replace", "replaceAll"].includes(node.expression.name.text)) {
      collect(node.expression.expression, target);
      if (node.arguments[1]) collect(node.arguments[1], target);
      return;
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) && !markupStrings.has(node)) markupStrings.set(node, target);
    if (ts.isIdentifier(node) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) && !(ts.isPropertyAssignment(node.parent) && node.parent.name === node)) {
      const declaration = declarationOf(node);
      if (declaration && !followed.has(declaration)) {
        followed.add(declaration);
        for (const value of valuesOf(declaration)) collect(value, undefined);
      }
      if (!declaration && importSources.has(node.text)) markupImports.push(importSources.get(node.text)!);
    }
    ts.forEachChild(node, child => collect(child, target));
  };
  for (const statement of ast.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name && exported?.has(statement.name.text)) collect(statement.name, undefined);
    if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) if (ts.isIdentifier(declaration.name) && exported?.has(declaration.name.text)) collect(declaration.name, undefined);
  }
  const collectTransform = (node: ts.Node) => {
    if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (property.name?.getText(ast).replace(/["']/g, "") === "handler") collectTransform(property);
      }
    } else if (ts.isPropertyAssignment(node)) collectTransform(node.initializer);
    else if (ts.isMethodDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      for (const value of returned(node)) collect(value, undefined);
    } else if (ts.isIdentifier(node)) collect(node, undefined);
  };
  const findMarkup = (node: ts.Node) => {
    if ((ts.isPropertyAssignment(node) || ts.isMethodDeclaration(node)) && node.name.getText(ast).replace(/["']/g, "") === "transformIndexHtml") collectTransform(node);
    if (ts.isTaggedTemplateExpression(node) && ts.isIdentifier(node.tag) && node.tag.text === "html") markupStrings.set(node.template, undefined);
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && /^\s*<(?:!doctype\s+html|html)[\s>]/i.test(node.text)) collect(node, undefined);
    if (ts.isTemplateExpression(node) && /^\s*<(?:!doctype\s+html|html)[\s>]/i.test(node.head.text)) collect(node, undefined);
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ["write", "writeln"].includes(node.expression.name.text) && /(?:^|\.)document$/.test(node.expression.expression.getText(ast))) for (const arg of node.arguments) collect(arg, undefined);
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.EqualsToken, ts.SyntaxKind.PlusEqualsToken].includes(node.operatorToken.kind) && ts.isPropertyAccessExpression(node.left) && ["innerHTML", "outerHTML"].includes(node.left.name.text)) collect(node.right, markupTargets.get(node.right));
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "insertAdjacentHTML" && node.arguments[1]) collect(node.arguments[1], markupTargets.get(node.arguments[1]));
    if (ts.isPropertyAssignment(node) && node.name.getText(ast).replace(/["']/g, "") === "__html") collect(node.initializer, undefined);
    ts.forEachChild(node, findMarkup);
  };
  findMarkup(ast);
  const seed = (call: Creation | undefined): Stack => {
    const element = call && created.get(call);
    if (!element) return [];
    const host = frameHosts.get(element.call);
    return [...(host ? [{ tag: host, children: [] }] : []), { tag: element.tag, control: element.control, className: element.classes.join(" "), children: [], ...(element.specimen ? { specimen: true } : {}) }];
  };
  const templateStacks = new Map<ts.Node, Stack>();
  const copyStack = (stack: OpenElement[]): Stack => stack.map(open => ({ tag: open.tag, control: open.control, className: open.className, prose: open.prose, ...(open.specimen ? { specimen: true } : {}), children: [] }));
  const openTags = (text: string): Stack => {
    const stack: Stack = [];
    let cursor = 0;
    for (const match of text.matchAll(/<(\/?)([A-Za-z][\w.-]*)(?=[\s/>])/g)) {
      if (match.index! < cursor) continue;
      const end = text.indexOf(">", match.index!);
      const attributes = text.slice(match.index! + match[0].length, end < 0 ? text.length : end);
      cursor = end < 0 ? text.length : end + 1;
      const tag = match[2]!;
      if (match[1]) { const at = stack.map(open => open.tag).lastIndexOf(tag); if (at >= 0) stack.length = at; continue; }
      if (/\/\s*$/.test(attributes) || /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag)) continue;
      stack.push({ tag, control: markupAttribute(attributes, "control"), className: markupAttribute(attributes, "class") ?? "", children: [] });
    }
    return stack;
  };
  const boundAttribute = (piece: string, next?: ts.TemplateSpan) => {
    if (next && ts.isCallExpression(next.expression) && ts.isIdentifier(next.expression.expression) && next.expression.expression.text === "attr" && /<[a-z][\w-]*$/i.test(piece)) return piece + " ";
    if (!next || !ts.isStringLiteralLike(next.expression) || !/=\s*$/.test(piece) || /["<>]/.test(next.expression.text)) return piece;
    const parent = next.parent.parent;
    if (ts.isTaggedTemplateExpression(parent) && ts.isIdentifier(parent.tag) && parent.tag.text === "html") {
      piece = piece.replace(/(\s)\.(control|type)(\s*=\s*)$/, "$1 $2$3");
    }
    return piece + `"${next.expression.text}"`;
  };
  const before = (template: ts.TemplateExpression, span: ts.TemplateSpan) => [template.head, ...template.templateSpans.slice(0, template.templateSpans.indexOf(span)).map(part => part.literal)].map((part, i) => boundAttribute(part.text, template.templateSpans[i])).join("x").replace(/<!--[\s\S]*?-->/g, "");
  const wrapper = (callee: ts.Expression): ts.FunctionLikeDeclaration | undefined => {
    if (ts.isIdentifier(callee)) {
      const declaration = declarationOf(callee) ?? bindingFor(callee)?.frame;
      if (declaration && ts.isFunctionDeclaration(declaration)) return declaration;
      const value = declaration && ts.isVariableDeclaration(declaration) && declaration.initializer;
      if (value && (ts.isArrowFunction(value) || ts.isFunctionExpression(value))) return value;
    }
    if (!ts.isPropertyAccessExpression(callee) || callee.expression.kind !== ts.SyntaxKind.ThisKeyword) return;
    const owner = ts.findAncestor(callee, n => ts.isClassLike(n) || ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n));
    const method = (m: ts.ClassElement) => m.name && ts.isIdentifier(m.name) && m.name.text === callee.name.text;
    if (!owner || !ts.isClassLike(owner) || owner.members.some(method)) return;
    const base = owner.heritageClauses?.find(c => c.token === ts.SyntaxKind.ExtendsKeyword)?.types[0]?.expression;
    const parent = base && ts.isIdentifier(base) && bindingFor(base)?.frame;
    if (!parent || !ts.isClassDeclaration(parent)) return;
    const member = parent.members.find(method);
    return member && ts.isMethodDeclaration(member) ? member : undefined;
  };
  const wrapperStack = (callee: ts.Expression, index: number): Stack => {
    const fn = wrapper(callee);
    const param = fn?.parameters[index];
    if (!fn || !param || !ts.isIdentifier(param.name) || param.dotDotDotToken) return [];
    const template = returnedTemplate(fn);
    const name = param.name.text;
    const spans = template?.templateSpans.filter(s => ts.isIdentifier(s.expression) && s.expression.text === name);
    return template && spans?.length === 1 ? openTags(before(template, spans[0]!)) : [];
  };
  const enclosing = (template: ts.Node): Stack => {
    for (let child: ts.Node = template, node = template.parent; node && !ts.isSourceFile(node); child = node, node = node.parent) {
      if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isClassLike(node)) return [];
      if (ts.isTemplateSpan(node) && markupStrings.has(node.parent) && node.expression === child) return copyStack(templateStacks.get(node.parent) ?? openTags(before(node.parent, node)));
      if (ts.isCallExpression(node) && node.arguments.includes(child as ts.Expression)) {
        const wrapped = wrapperStack(node.expression, node.arguments.indexOf(child as ts.Expression));
        if (wrapped.length) return wrapped;
      }
    }
    return [];
  };
  const elementSites = new Map<ts.Node, OpenElement>();
  const jsxTag = (element: ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxOpeningElement) => (ts.isJsxElement(element) ? element.openingElement : element).tagName.getText(ast);
  const jsxAttribute = (element: ts.JsxOpeningElement | ts.JsxSelfClosingElement, name: string) => element.attributes.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText(ast) === name);
  const jsxLiteral = (attribute: ts.JsxAttribute | undefined) => {
    const value = attribute?.initializer;
    if (value && ts.isStringLiteral(value)) return value.text;
    return value && ts.isJsxExpression(value) && value.expression && ts.isStringLiteralLike(value.expression) ? value.expression.text : undefined;
  };
  const jsxAncestors = (node: ts.Node) => {
    const found: ts.JsxOpeningElement[] = [];
    for (let parent = node.parent; parent; parent = parent.parent) if (ts.isJsxElement(parent) && parent.openingElement !== node) found.push(parent.openingElement);
    return found;
  };
  const jsxInProse = (node: ts.Node) => {
    for (const element of jsxAncestors(node)) {
      if (jsxAttribute(element, "data-ds-not-prose")) return false;
      if (jsxAttribute(element, "data-ds-prose")) return true;
    }
    return false;
  };
  const jsxChildren = (element: ts.JsxElement) => {
    const children: { tag: string; content?: boolean; children?: { tag: string }[] }[] = [];
    let content = false;
    for (const child of element.children) {
      if (ts.isJsxText(child)) { if (!child.containsOnlyTriviaWhiteSpaces) content = true; }
      else if (ts.isJsxElement(child)) { const inner = jsxChildren(child); children.push({ tag: jsxTag(child), content: inner.content, children: inner.children }); }
      else if (ts.isJsxSelfClosingElement(child)) children.push({ tag: jsxTag(child), children: [] });
      else if (!ts.isJsxExpression(child) || child.expression) content = true;
    }
    return { children, content };
  };
  const walk = (node: ts.Node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && !jsxAttribute(node, "data-ds-specimen") && !jsxAncestors(node).some(element => jsxAttribute(element, "data-ds-specimen"))) {
      const tag = node.tagName.getText(ast);
      const at = line(node.getStart(ast));
      if (/^[a-z]/.test(tag)) found.push(...tooltipSites(tag, at, jsxLiteral(jsxAttribute(node, "title")), jsxLiteral(jsxAttribute(node, "data-tooltip"))));
      const className = jsxClassName(jsxAttribute(node, "className")?.initializer ?? jsxAttribute(node, "class")?.initializer);
      const role = jsxLiteral(jsxAttribute(node, "role"));
      const dialogRole = role === "dialog" || role === "alertdialog";
      const parentElement = ts.isJsxOpeningElement(node) ? node.parent.parent : node.parent;
      const host = parentElement && ts.isJsxElement(parentElement) ? parentElement.openingElement : undefined;
      const type = jsxLiteral(jsxAttribute(node, "type"));
      const parent = host?.tagName.getText(ast) ?? "";
      const sharedFrame = host && (framedControl(parent, tag, jsxLiteral(jsxAttribute(host, "control")), type) || frameSlot(parent, tag, jsxLiteral(jsxAttribute(node, "slot"))));
      const controlKind = inputKind(tag, role, type);
      const column = structureColumn(tag, role);
      const prose = proseTags.has(tag) && jsxInProse(node);
      const label = controlKind === "file-picker" && parentElement && ts.isJsxElement(parentElement) && parentElement.openingElement.tagName.getText(ast) === "label" ? elementSites.get(parentElement.openingElement) : undefined;
      const fileFrame = label && fileFrameClass(label.className);
      const dialogPart = Boolean(jsxAttribute(node, "data-ds-overlay")) && jsxAncestors(node).some(element => dialogFrame({ tag: jsxTag(element), className: jsxClassName(jsxAttribute(element, "className")?.initializer ?? jsxAttribute(element, "class")?.initializer) }));
      const wrapper = ts.isJsxOpeningElement(node) && (({ children, content }) => wrapsDs1(tag, children, content))(jsxChildren(node.parent));
      const owner = navigationOwner(tag, className);
      const navigationPart = owner && jsxAncestors(node).some(element => elementSites.get(element)?.site?.nativeStyle === owner);
      if (fileFrame) claimFileFrame(label.site, fileFrame);
      else if (!sharedFrame && !dialogPart && !wrapper && !navigationPart) {
        const site: TagSite = { tag: column && role ? `${tag}[role=${role}]` : controlKind === "range" ? rangeTag(tag) : tag, line: at, nativeStyle: nativeStyle(tag, className, type), ...(prose ? { prose } : {}), ...(dialogRole ? { dialogRole: true } : {}), ...(controlKind ? { controlKind } : {}), ...(column ? { column } : {}) };
        elementSites.set(node, { tag, className, site });
        found.push(site);
      }
    }
    if (ts.isNewExpression(node)) {
      const tag = createdTag(node);
      const element = created.get(node);
      if (tag && !element?.specimen && !jsxAncestors(node).some(parent => jsxAttribute(parent, "data-ds-specimen"))) {
        const at = line(node.getStart(ast));
        found.push({ tag, line: at }, ...tooltipSites(tag, at, element?.title, element?.tooltip));
      }
    }
    if (ts.isCallExpression(node) && ((ts.isPropertyAccessExpression(node.expression) && ["createElement", "createElementNS"].includes(node.expression.name.text)) || (ts.isIdentifier(node.expression) && (reactFactories.has(node.expression.text) || builderFor(node.expression))))) {
      const arg = node.arguments[ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "createElementNS" ? 1 : 0];
      if (arg && ts.isStringLiteralLike(arg) && !frameHosts.has(node)) {
        const props = isDocumentCreate(node) ? undefined : node.arguments[1];
        const strings = props ? literalProperties([props]) : {};
        const element = created.get(node) ?? (assignedTarget(node.parent) === node ? creation(node.parent) : undefined);
        const builder = ts.isIdentifier(node.expression) ? builderFor(node.expression) : undefined;
        if (!element?.specimen && !Object.hasOwn(strings, "data-ds-specimen") && !jsxAncestors(node).some(parent => jsxAttribute(parent, "data-ds-specimen"))) {
          const role = strings.role ?? element?.role;
          const controlKind = inputKind(arg.text, role, strings.type ?? element?.type);
          const column = structureColumn(arg.text, role);
          const className = [strings.className ?? strings.class, builder?.classParam ? staticClasses(node.arguments[builder.classParam]) : undefined, ...(element?.classes ?? [])].filter(Boolean).join(" ");
          const style = nativeStyle(arg.text, className, strings.type ?? element?.type);
          const at = line(arg.getStart(ast));
          found.push(...tooltipSites(arg.text, at, strings.title ?? element?.title, strings["data-tooltip"] ?? element?.tooltip));
          const label = controlKind === "file-picker" ? elementSites.get(node.parent) : undefined;
          const fileFrame = label?.tag === "label" ? fileFrameClass(label.className) : undefined;
          if (fileFrame) claimFileFrame(label!.site, fileFrame);
          else {
            const site: TagSite = { tag: column && role ? `${arg.text}[role=${role}]` : controlKind === "range" ? rangeTag(arg.text) : arg.text, line: at, ...(style ? { nativeStyle: style } : {}), ...(controlKind ? { controlKind } : {}), ...(column ? { column } : {}) };
            elementSites.set(node, { tag: arg.text, className, site });
            found.push(site);
          }
        }
      }
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "setAttribute" && !consumed.has(node)) {
      const [name, value] = node.arguments;
      const at = line(node.getStart(ast));
      if (name && value && ts.isStringLiteral(name) && name.text === "role" && ts.isStringLiteral(value) && ["dialog", "alertdialog"].includes(value.text)) {
        found.push({ tag: "role-dialog", line: at, dialogRole: true });
      }
      if (name && value && ts.isStringLiteral(name) && ts.isStringLiteralLike(value)) {
        const column = name.text === "role" && structureColumn("", value.text);
        if (column) found.push({ tag: `[role=${value.text}]`, line: at, column });
        if (name.text === "role" && value.text === "slider") found.push({ tag: "[role=slider]", line: at, controlKind: "range" });
        if (name.text === "title") found.push(...tooltipSites("", at, value.text, undefined));
        if (name.text === "data-tooltip") found.push(...tooltipSites("", at, undefined, value.text));
      }
    }
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const at = line(node.getStart(ast));
      if (ts.isIdentifier(callee) && imported.has(callee.text) && browserDialogs.has(imported.get(callee.text)!)) found.push({ tag: `${imported.get(callee.text)}()`, line: at, column: "overlay", imported: callee.text });
      else if (ts.isIdentifier(callee) && browserDialogs.has(callee.text) && !declared.has(callee.text) && !imported.has(callee.text)) found.push({ tag: `${callee.text}()`, line: at, column: "overlay" });
      else if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression) && ["window", "globalThis"].includes(callee.expression.text) && !declared.has(callee.expression.text) && browserDialogs.has(callee.name.text)) found.push({ tag: `${callee.name.text}()`, line: at, column: "overlay" });
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const template = ts.isTemplateHead(node) ? node.parent : (ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) ? node.parent.parent : node;
      if (markupStrings.has(template)) {
        let stack = templateStacks.get(template);
        if (!stack) { stack = seed(markupStrings.get(template)); if (!stack.length) stack = enclosing(template); templateStacks.set(template, stack); }
        const followed = ts.isTemplateHead(node) || ts.isTemplateMiddle(node);
        const piece = node.getText(ast).slice(1, followed ? -2 : -1);
        const spans = ts.isTemplateExpression(template) ? template.templateSpans : undefined;
        const next = spans && (ts.isTemplateHead(node) ? spans[0] : ts.isTemplateMiddle(node) ? spans[spans.indexOf(node.parent as ts.TemplateSpan) + 1] : undefined);
        markup(boundAttribute(piece, next), node.getStart(ast) + 1, stack, followed);
      }
    }
    ts.forEachChild(node, walk);
  };
  walk(ast);
  return kept();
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
  const cells = Object.fromEntries(IMPLEMENTATION_COLUMNS.map(c => [c.id, emptyCell()]));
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

const componentStyles = ["component-tokens.css", "component-metrics.css", "component-appearance.css"];
const lockedControlStyles = ["controls.css", ...componentStyles];
const lockedTextStyles: LockedStyles[] = [{ names: ["text.css", ...componentStyles] }, { names: ["one.css", ...componentStyles], defines: { "one.css": /\.ds-text\s*\{/ } }];
const lockedProseStyles = ["prose.css", ...componentStyles];
type LockedStyles = { names: string[]; defines?: Record<string, RegExp> };
const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
export const classRule = (name: string) => new RegExp(`\\.${name}(?![\\w-])[^{};]*\\{`);
export function checkLockedStyles(root: string, dsRoot: string, { names, defines = {} }: LockedStyles): ComponentCell | undefined {
  const lockPath = join(root, "sync.lock.json");
  if (!existsSync(lockPath)) return undefined;
  const source = (JSON.parse(readFileSync(lockPath, "utf8")) as Record<string, { commit?: string; files?: Record<string, string> }>)["Design system 1"];
  if (!source?.files || !/^[a-f0-9]{40}$/.test(source.commit ?? "")) return undefined;
  const copies = new Map<string, Record<string, string>>();
  for (const path of Object.keys(source.files)) {
    const name = basename(path);
    if (names.includes(name)) copies.set(dirname(path), { ...copies.get(dirname(path)), [name]: path });
  }
  let best: ComponentCell | undefined;
  for (const found of copies.values()) {
    if (!names.every(name => found[name])) continue;
    const cell = emptyCell();
    let modified = false, unverifiable = false, current = true;
    for (const name of names) {
      const path = found[name]!, full = resolve(root, path);
      if (!full.startsWith(resolve(root) + "/") || !existsSync(full)) { unverifiable = true; cell.issues.push(`Missing copy: ${path}`); continue; }
      const body = readFileSync(full);
      if (hash(body) !== source.files[path]) { modified = true; cell.issues.push(`Locally modified: ${path}`); }
      let original: Buffer | null = null;
      try { original = historicalSource(dsRoot, source.commit!, `ds1/1-root/${name}`) ?? null; } catch { original = null; }
      if (!original || hash(original) !== source.files[path]) { unverifiable = true; cell.issues.push(`Source revision not verified: ${path}`); }
      if (defines[name] && !defines[name]!.test(withoutComments(body.toString("utf8")))) { unverifiable = true; cell.issues.push(`No DS1 rule for these sites in ${path}`); }
      const latest = join(dsRoot, "ds1/1-root", name);
      if (!existsSync(latest) || hash(readFileSync(latest)) !== hash(body)) current = false;
    }
    cell.snapshot = modified ? "modified" : unverifiable ? "unverified" : "verified";
    cell.current = current && !unverifiable;
    if (cell.snapshot === "verified") return cell;
    best ??= cell;
  }
  return best;
}
export const checkLockedControls = (root: string, dsRoot: string, defines?: string) => checkLockedStyles(root, dsRoot, { names: lockedControlStyles, ...(defines ? { defines: { "controls.css": classRule(defines) } } : {}) });
export function checkLockedText(root: string, dsRoot: string): ComponentCell | undefined {
  let best: ComponentCell | undefined;
  for (const styles of lockedTextStyles) {
    const cell = checkLockedStyles(root, dsRoot, styles);
    if (cell?.snapshot === "verified") return cell;
    best ??= cell;
  }
  return best;
}
export const checkLockedProse = (root: string, dsRoot: string) => checkLockedStyles(root, dsRoot, { names: lockedProseStyles });

type Lock = Record<string, { commit?: string; files?: Record<string, string> }>;
const readLock = (root: string): Lock => existsSync(join(root, "sync.lock.json")) ? JSON.parse(readFileSync(join(root, "sync.lock.json"), "utf8")) as Lock : {};
const relativeImports = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s*|@import\s*)["'](\.[^"']+)["']/gm;
export function checkLockedModule(root: string, dsRoot: string, path: string): ComponentCell | undefined {
  const source = readLock(root)["Design system 1"];
  const at = Math.max(path.lastIndexOf("0-face/"), path.lastIndexOf("1-root/"));
  if (!source?.files?.[path] || !/^[a-f0-9]{40}$/.test(source.commit ?? "") || at < 0 || (at > 0 && path[at - 1] !== "/")) return undefined;
  const files = source.files, base = path.slice(0, at), cell = emptyCell(), visited = new Set<string>();
  let modified = false, unverifiable = false, current = true;
  const visit = (file: string) => {
    if (visited.has(file)) return;
    visited.add(file);
    const copy = base + file, full = resolve(root, copy);
    if (!full.startsWith(resolve(root) + "/") || !existsSync(full) || !files[copy]) { unverifiable = true; cell.issues.push(`Missing dependency: ${copy}`); return; }
    const body = readFileSync(full);
    if (hash(body) !== files[copy]) { modified = true; cell.issues.push(`Locally modified: ${copy}`); }
    let original: Buffer | null = null;
    try { original = historicalSource(dsRoot, source.commit!, `ds1/${file}`) ?? null; } catch { original = null; }
    if (!original || hash(original) !== files[copy]) { unverifiable = true; cell.issues.push(`Source revision not verified: ${copy}`); }
    const latest = join(dsRoot, "ds1", file);
    if (!existsSync(latest) || hash(readFileSync(latest)) !== hash(body)) current = false;
    if (!/\.(ts|css)$/.test(file)) return;
    for (const match of body.toString("utf8").matchAll(relativeImports)) {
      const dependency = posix.normalize(posix.join(posix.dirname(file), match[1]!.split("?")[0]!));
      const resolved = dependency.startsWith("..") ? undefined : [dependency, `${dependency}.ts`, `${dependency}.json`, `${dependency}/index.ts`].find(candidate => existsSync(resolve(root, base + candidate)) && statSync(resolve(root, base + candidate)).isFile());
      if (resolved) visit(resolved);
      else { unverifiable = true; cell.issues.push(`Unresolved dependency in ${copy}`); }
    }
  };
  visit(path.slice(at));
  cell.snapshot = modified ? "modified" : unverifiable ? "unverified" : "verified";
  cell.current = current && !unverifiable;
  return cell;
}

function resolveImport(root: string, from: string, name: string, sources?: ReadonlyMap<string, string>): string | undefined {
  if (name.startsWith("@0001-labs/design-system-1/")) {
    const file = packageFile(root, name);
    if (file) return file;
    try { return realpathSync(createRequire(from).resolve(name.split("?")[0]!)); } catch { return undefined; }
  }
  if (!name.startsWith(".") && !name.startsWith("@/")) return undefined;
  const base = name.startsWith("@/") ? resolve(root, "src", name.slice(2)) : resolve(dirname(from), name);
  if (!base.startsWith(resolve(root) + "/")) return undefined;
  const paths = [base];
  if (/\.[cm]?js$/.test(base)) paths.push(base.replace(/js$/, "ts"));
  else for (const path of [base, join(base, "index")]) for (const ext of [".ts", ".tsx", ".js", ".jsx"]) paths.push(path + ext);
  return paths.find(path => sources ? sources.has(relative(root, path)) : existsSync(path) && statSync(path).isFile());
}
export function importedDialogs(root: string, file: string, source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const match of source.matchAll(/\bimport\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)) {
    const module = resolveImport(root, resolve(root, file), match[2]!);
    if (!module || !/(?:^|\/)(?:0-face|1-root)\/(?:feedback|dialogs)\.ts$/.test(module)) continue;
    for (const binding of match[1]!.split(",")) {
      const [name, local] = binding.trim().replace(/^type\s+/, "").split(/\s+as\s+/);
      if (name && browserDialogs.has(name)) found.set((local ?? name).trim(), relative(root, module));
    }
  }
  return found;
}

const sharedFolder = /(?:^|\/)(?:vendor|signIn)\//;
export function findSharedParts(root: string, tracked: string[], tags: string[]): Record<string, { definition: string; lock?: string }> {
  const parts: Record<string, { definition: string; lock?: string }> = {};
  if (!tags.length) return parts;
  const lock = readLock(root);
  for (const file of tracked) {
    if (!sharedFolder.test(file) || !/\.(?:[cm]?js|ts)$/.test(file) || /\.d\.ts$/.test(file) || !existsSync(join(root, file))) continue;
    const body = readFileSync(join(root, file), "utf8");
    if (!body.includes("customElements.define")) continue;
    for (const tag of tags) {
      if (parts[tag] || !(body.includes(`"${tag}"`) || body.includes(`'${tag}'`))) continue;
      const source = Object.entries(lock).find(([, entry]) => entry?.files?.[file] === hash(body))?.[0];
      parts[tag] = { definition: file, ...(source ? { lock: source } : {}) };
    }
  }
  return parts;
}

function directSnapshots(dsRoot: string): ReturnType<typeof checkSnapshots> {
  const dirty = Boolean(git(dsRoot, "status", "--porcelain", "--", "ds1"));
  const source = (): ComponentCell => dirty
    ? { ...emptyCell(), snapshot: "unverified", current: false, issues: ["Design system 1 source has uncommitted changes."] }
    : { ...emptyCell(), snapshot: "verified", current: true };
  const files = git(dsRoot, "ls-files", "--", "ds1").split("\n");
  const cells = Object.fromEntries(IMPLEMENTATION_COLUMNS.map(c => [c.id, files.some(f => f.endsWith(`/ds-${c.id}.ts`)) ? source() : emptyCell()]));
  registeredComponents(join(dsRoot, "ds1"), files.map(file => file.slice("ds1/".length)), cells);
  return { commit: git(dsRoot, "rev-parse", "HEAD"), cells, controls: source(), text: source(), prose: source(), reactInput: source(), reactButton: source(), reactOverlay: source(), reactChoice: source(), reactSplit: source(), reactComposer: source(), reactMenu: source(), reactAccordion: source(), reactAvatar: source(), reactAvatarGroup: source(), reactToken: source(), reactFilePicker: source(), reactContextMenu: source(), reactBadge: source(), entries: Object.fromEntries(entryFiles.map(file => [file, source()])) };
}
const directManifest = "ds1/components-manifest.json";

type SharedAdapter = { component: string; contextMenu: boolean; file: string };
function importedSharedAdapters(root: string, file: string, source: string, manifestPath?: string): Map<string, SharedAdapter> {
  const found = new Map<string, SharedAdapter>();
  if (!manifestPath) return found;
  const adapterModules: Record<string, Record<string, string>> = {
    [resolve(root, dirname(manifestPath), "react/file-picker.ts")]: { FilePicker: "file-picker" },
    [resolve(root, dirname(manifestPath), "react/token-field.ts")]: { TokenField: "token-field", Token: "token" },
    [resolve(root, dirname(manifestPath), "react/avatar-group.ts")]: { AvatarGroup: "avatar-group" },
    [resolve(root, dirname(manifestPath), "react/badge.ts")]: { Badge: "badge" },
    [resolve(root, dirname(manifestPath), "react/empty.ts")]: { Empty: "empty" },
    [resolve(root, dirname(manifestPath), "react/header.ts")]: { Header: "header" },
    [resolve(root, dirname(manifestPath), "react/footer.ts")]: { Footer: "footer" },
    [resolve(root, dirname(manifestPath), "react/carousel.ts")]: { Carousel: "carousel" },
    [resolve(root, dirname(manifestPath), "react/stat.ts")]: { Stat: "stat" },
    [resolve(root, dirname(manifestPath), "react/meter.ts")]: { Meter: "meter" },
    [resolve(root, dirname(manifestPath), "react/steps.ts")]: { Steps: "steps" },
    [resolve(root, dirname(manifestPath), "react/progress.ts")]: { Progress: "progress" },
    [resolve(root, dirname(manifestPath), "react/sidebar.ts")]: { Sidebar: "sidebar" },
    [resolve(root, dirname(manifestPath), "react/table.ts")]: { Table: "table" },
    [resolve(root, dirname(manifestPath), "react/avatar.ts")]: { Avatar: "avatar", Logo: "avatar" },
    [resolve(root, dirname(manifestPath), "react/accordion.ts")]: { Accordion: "accordion" },
    [resolve(root, dirname(manifestPath), "react/select.ts")]: { Select: "select" },
    [resolve(root, dirname(manifestPath), "react/menu-engine.ts")]: { MenuHost: "select" },
    [resolve(root, dirname(manifestPath), "react/context.ts")]: {
      ContextContent: "context", ContextSubContent: "context",
      ContextItem: "button", ContextSubTrigger: "button",
      ContextCheckboxItem: "button", ContextRadioItem: "button",
      ContextFilePicker: "file-picker", ContextLabel: "text",
    },
    [resolve(root, dirname(manifestPath), "react/menu.ts")]: { Menu: "menu" },
    [resolve(root, dirname(manifestPath), "react/context-menu.ts")]: {
      ContextMenuContent: "context", ContextMenuSubContent: "context",
      ContextMenuItem: "button", ContextMenuSubTrigger: "button",
      ContextMenuCheckboxItem: "button", ContextMenuRadioItem: "button",
      ContextMenuFilePicker: "file-picker", ContextMenuLabel: "text",
    },
    [resolve(root, dirname(manifestPath), 'react/composer.ts')]: { Composer: 'composer' },
    [resolve(root, dirname(manifestPath), 'react/split.ts')]: { Split: 'split' },
    [resolve(root, dirname(manifestPath), 'react/input.ts')]: { Input: 'input', Textarea: 'textarea' },
    [resolve(root, dirname(manifestPath), 'react/button.ts')]: { Button: 'button', ButtonLink: 'button' },
    [resolve(root, dirname(manifestPath), 'react/overlay.ts')]: { OverlayContent: 'overlay' },
    [resolve(root, dirname(manifestPath), 'react/dialog.ts')]: { DialogContent: 'overlay' },
    [resolve(root, dirname(manifestPath), 'react/choice.ts')]: { Checkbox: 'checkbox', Radio: 'radio', Switch: 'switch', Select: 'select', ColorInput: 'color' },
  };
  const resolveModule = (from: string, name: string) => resolveImport(root, from, name);
  const forwards = (path: string | undefined, name: string, depth = 0): SharedAdapter | undefined => {
    if (!path || depth > 3) return undefined;
    if (adapterModules[path]) {
      const component = adapterModules[path][name];
      return component ? { component, contextMenu: path === resolve(root, dirname(manifestPath), "react/context-menu.ts") || path === resolve(root, dirname(manifestPath), "react/context.ts"), file: relative(resolve(root, dirname(manifestPath)), path) } : undefined;
    }
    const module = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    if (module.statements.some(node => !ts.isImportDeclaration(node) && !ts.isExportDeclaration(node) && !ts.isEmptyStatement(node))) return undefined;
    for (const node of module.statements) {
      if (!ts.isExportDeclaration(node) || node.isTypeOnly || !node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier) || !node.exportClause || !ts.isNamedExports(node.exportClause)) continue;
      const exportedModule = resolveModule(path, node.moduleSpecifier.text);
      for (const binding of node.exportClause.elements) {
        if (binding.isTypeOnly || binding.name.text !== name) continue;
        const component = forwards(exportedModule, (binding.propertyName ?? binding.name).text, depth + 1);
        if (component) return component;
      }
    }
    return undefined;
  };
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  for (const node of ast.statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier) || node.importClause?.isTypeOnly) continue;
    const bindings = node.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const binding of bindings.elements) {
      if (binding.isTypeOnly) continue;
      const component = forwards(resolveModule(resolve(root, file), node.moduleSpecifier.text), (binding.propertyName ?? binding.name).text);
      if (component) found.set(binding.name.text, component);
    }
  }
  return found;
}

const linkAdapters: Record<string, Record<string, string>> = {
  "client/components/TabPills.tsx": { TabPill: "button", TabPillRow: "tabs" },
  "client/components/Tooltip.tsx": { Tooltip: "tooltip", Tooltop: "tooltip" },
};
function importedAdapters(root: string, file: string, source: string): Record<string, string> {
  const result: Record<string, string> = {};
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  for (const node of ast.statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) continue;
    const bindings = node.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    const resolved = relative(root, resolve(root, dirname(file), node.moduleSpecifier.text)).replace(/\.tsx?$/, "") + ".tsx";
    const mapping = linkAdapters[resolved];
    if (!mapping || !existsSync(join(root, resolved))) continue;
    const tags = sourceSites(resolved, readFileSync(join(root, resolved), "utf8")).map(s => s.tag);
    for (const binding of bindings.elements) {
      const component = mapping[(binding.propertyName ?? binding.name).text];
      if (component && tags.filter(tag => tag === `ds-${component}`).length === 1) result[binding.name.text] = component;
    }
  }
  return result;
}

const ds1Icons = (dsRoot: string) => readIconMap(join(dsRoot, "ds1/2-core/generated/ds-icon-map.ts")) ?? new Map<string, string>();

const liveBaseLink = /href=["'][^"']*\/ds1\/base\/latest\.css["']/;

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

export function scanApp(spec: AppSpec, studio: string, dsRoot = repository): AdoptionApp {
  const root = join(studio, spec.directory);
  const app: AdoptionApp = { id: spec.id, name: spec.name, version: spec.version, status: "unavailable", commit: null, dirty: false, files: 0, scope: spec.roots, snapshotCommit: null, cells: {}, otherCustomElements: {}, group: spec.group ?? "Products", ...(spec.migration ? { migration: spec.migration, migrationReason: spec.migrationReason } : {}) };
  try {
    const scope = sourceScope(spec);
    app.scope = scope;
    if (spec.modules) app.modules = spec.modules;
    const shared = scope.slice(spec.roots.length);
    app.commit = git(root, "rev-parse", "HEAD");
    app.dirty = Boolean(git(root, "status", "--porcelain", "--", ".", ...shared));
    if (spec.source === "direct" && realpathSync(root) !== realpathSync(dsRoot)) throw new Error("Only Design system 1 itself can be scanned as direct source.");
    const installed = spec.source === "package" ? packageSource(root, dsRoot) : undefined;
    if (installed) {
      app.packageVersion = installed.version;
      if (installed.linked) app.linked = true;
    }
    const canonical = spec.source === "direct" || spec.source === "package";
    const direct = spec.source === "direct";
    const manifest = direct ? relative(root, join(dsRoot, directManifest)) : installed ? packageManifest : spec.manifest;
    const snapshots = direct ? directSnapshots(dsRoot) : checkSnapshots(root, manifest, dsRoot, installed?.manifest);
    let lockedControls = false;
    if (!canonical) {
      for (const [name, check] of [["controls", checkLockedControls], ["text", checkLockedText], ["prose", checkLockedProse]] as const) {
        if (snapshots[name].snapshot !== "none") continue;
        const locked = check(root, dsRoot);
        if (locked) { snapshots[name] = locked; lockedControls ||= name === "controls"; }
      }
    }
    const classEvidence = new Map<string, ComponentCell>();
    const controlsFor = (style: string): ComponentCell => {
      if (direct || !definedNativeClasses.has(style) || snapshots.controls.snapshot !== "verified") return snapshots.controls;
      if (!classEvidence.has(style)) {
        const copy = lockedControls ? undefined : resolve(root, dirname(manifest!), "1-root/controls.css");
        const sheets = lockedControls ? [] : [copy!, join(dirname(copy!), "native-controls.css")];
        const defined = lockedControls ? checkLockedControls(root, dsRoot, style)?.snapshot === "verified" : sheets.some(sheet => existsSync(sheet) && (!installed || hash(readFileSync(sheet)) === installed.manifest.files[`1-root/${basename(sheet)}`]) && classRule(style).test(withoutComments(readFileSync(sheet, "utf8"))));
        classEvidence.set(style, defined ? snapshots.controls : { ...snapshots.controls, snapshot: "unverified", issues: [...snapshots.controls.issues, `No DS1 rule for .${style} in this copy of controls.css`] });
      }
      return classEvidence.get(style)!;
    };
    const blockSheets: Record<string, ComponentCell> = Object.fromEntries(Object.values(blockClasses).map(({ sheet }) => {
      const copied = snapshots.entries[sheet];
      return [sheet, copied ?? (canonical ? undefined : checkLockedStyles(root, dsRoot, { names: [basename(sheet), ...componentStyles] })) ?? emptyCell()];
    }));
    app.snapshotCommit = direct ? null : snapshots.commit;
    app.cells = snapshots.cells;
    const markdown = markdownScope(root);
    const library = publishedLibrary(root);
    const sourcePaths = git(root, "ls-files", "-coz", "--exclude-standard", "--", ...scope).split("\0").filter(Boolean);
    const missing = scope.filter(source => !existsSync(join(root, source)) || !sourcePaths.some(file => source === "." || file === source || file.startsWith(source + "/")));
    if (missing.length) throw new Error(`Configured source not found: ${missing.join(", ")}.`);
    const files = sourcePaths.filter(f => (/\.([jt]sx?|[cm][jt]s|html?|astro|php)$/.test(f) || markdown.includes(f)) && !excluded.test(f) && !(spec.excludes ?? []).some(prefix => f === prefix || f.startsWith(prefix + "/")) && existsSync(join(root, f)));
    const moduleCells = new Map<string, ComponentCell>();
    const moduleEvidence = (path: string): ComponentCell => {
      if (!moduleCells.has(path)) {
        const snapshot = manifest ? dirname(manifest) + "/" : undefined;
        const entry = snapshot && path.startsWith(snapshot) ? snapshots.entries[path.slice(snapshot.length)] : undefined;
        moduleCells.set(path, entry ?? (canonical ? undefined : checkLockedModule(root, dsRoot, path)) ?? { ...emptyCell(), snapshot: "unverified", current: false, issues: [`No verified DS1 copy of ${path}`] });
      }
      return moduleCells.get(path)!;
    };
    const tooltipScript = (): ComponentCell => {
      const snapshot = manifest ? dirname(manifest) + "/" : "";
      if (snapshots.entries["1-root/tooltips.ts"]) return moduleEvidence(`${snapshot}1-root/tooltips.ts`);
      const copy = Object.keys(readLock(root)["Design system 1"]?.files ?? {}).find(path => /(?:^|\/)(?:0-face|1-root)\/tooltips\.ts$/.test(path));
      return copy ? moduleEvidence(copy) : { ...emptyCell(), snapshot: "unverified", current: false, issues: ["No copy of DS1's tooltip script (1-root/tooltips.ts)"] };
    };
    if (!files.length) throw new Error("No web source was found in the configured scope.");
    for (const [id, paths] of Object.entries(spec.modules ?? {})) {
      if (!files.some(file => paths.some(path => file === path || file.startsWith(path + "/")))) throw new Error(`No web source was found for module ${id}.`);
    }
    app.icons = scanIcons(root, canonical ? undefined : spec.manifest, files, ds1Icons(dsRoot), join(dsRoot, "ds1/x-icon"), { roots: scope, include: file => !excluded.test(file) && !(spec.excludes ?? []).some(prefix => file === prefix || file.startsWith(prefix + "/")) });
    const roots = rootConnections(root, dsRoot, manifest, direct, installed?.manifest);
    for (const file of sourcePaths.filter(f => /\.(css|[jt]sx?|[cm][jt]s|html?|astro)$/.test(f) && !excluded.test(f) && !(spec.excludes ?? []).some(prefix => f === prefix || f.startsWith(prefix + "/")) && existsSync(join(root, f)))) {
      roots(file, readFileSync(join(root, file), "utf8"), app.cells);
    }
    const sources = new Map(files.map(file => [file, readFileSync(join(root, file), "utf8")]));
    if (shared.length) verifySharedImports(shared, sources);
    const liveBase = files.filter(file => liveBaseLink.test(sources.get(file)!));
    if (liveBase.length) app.liveBase = liveBase;
    const reads = readProject(root, sources, files.filter(file => !markdown.includes(file)));
    for (const file of files) {
      app.files++;
      const source = sources.get(file)!;
      const aliases = spec.id === "link" ? importedAdapters(root, file, source) : {};
      const document = markdown.read(file, source, sourceSites);
      const sharedAdapters = importedSharedAdapters(root, file, document?.code ?? source, manifest);
      const sites = document?.sites ?? reads.get(file)!.sites;
      const dialogs = sites.some(site => site.imported) ? importedDialogs(root, file, source) : new Map<string, string>();
      const libraryFile = library?.read(file, source);
      const adapterTags = spec.id === "link" && linkAdapters[file]
        ? new Set(Object.values(linkAdapters[file]!).map(id => `ds-${id}`).filter(tag => sites.filter(s => s.tag === tag).length === 1))
        : new Set<string>();
      for (const site of sites) {
        if (adapterTags.has(site.tag) || site.nativeStyle === "block-part") continue;
        const viaLibrary = libraryFile?.site(site);
        if (viaLibrary !== undefined) { if (viaLibrary) countLibrarySite(app.cells[viaLibrary.component]!, file, site, library!); continue; }
        if (site.controlKind === "range") {
          const styled = site.nativeStyle === "ds-range";
          const kind = !styled ? "local" : controlsFor("ds-range").snapshot === "verified" ? "styled" : "unverified";
          ((app.gaps ??= {}).range ??= []).push({ file, line: site.line, tag: site.tag + (styled ? ".ds-range" : ""), kind });
          continue;
        }
        if (site.column && !site.nativeStyle) {
          if (site.imported && !dialogs.has(site.imported)) continue;
          const evidence = site.module === "tooltips" ? tooltipScript() : site.imported ? moduleEvidence(dialogs.get(site.imported)!) : undefined;
          const cell = app.cells[site.column]!;
          const kind: UsageSite["kind"] = evidence ? evidence.snapshot === "verified" ? "shared" : "unverified" : "local";
          if (evidence && kind === "unverified") cell.issues = [...new Set([...cell.issues, ...evidence.issues])];
          cell[kind]++;
          cell.sites.push({ file, line: site.line, tag: site.tag, kind });
          continue;
        }
        const block = site.nativeStyle ? blockClasses[site.nativeStyle] : undefined;
        const custom = /^(ds|ezo|c9y)-(.+)$/.exec(site.tag);
        const chartPart = custom?.[1] === "ds" && ["bars", "range", "ratio", "spark"].includes(custom[2] ?? "") ? "chart" : undefined;
        const component = (site.tag === "a" && site.nativeStyle === "ds-button" ? "button" : undefined) ?? chartPart ?? block?.component ?? (sharedAdapters.has(site.tag) ? sharedAdapters.get(site.tag)!.component : aliases[site.tag] ?? (custom && known.has(custom[2]!) ? custom[2]! : site.dialogRole ? "overlay" : (site.nativeStyle && nativeColumns[site.nativeStyle]) || (site.controlKind ?? native[site.tag])));
        if (!component) {
          if (site.tag.includes("-")) app.otherCustomElements[site.tag] = (app.otherCustomElements[site.tag] ?? 0) + 1;
          continue;
        }
        const cell = app.cells[component]!;
        const ds = sharedAdapters.has(site.tag) || Boolean(aliases[site.tag]) || custom?.[1] === "ds";
        const adapterFile = sharedAdapters.get(site.tag)?.file;
        const entryEvidence = adapterFile && entryFiles.includes(adapterFile) ? snapshots.entries[adapterFile] ?? { ...emptyCell(), snapshot: "unverified" as const, current: false, issues: [`Not in the component manifest: ${adapterFile}`] } : undefined;
        const evidence = entryEvidence ?? (sharedAdapters.get(site.tag)?.contextMenu ? snapshots.reactContextMenu : sharedAdapters.has(site.tag) ? (component === "badge" ? snapshots.reactBadge : component === "file-picker" ? snapshots.reactFilePicker : ["token", "token-field"].includes(component) ? snapshots.reactToken : component === "avatar-group" ? snapshots.reactAvatarGroup : component === "avatar" ? snapshots.reactAvatar : component === "accordion" ? snapshots.reactAccordion : component === "menu" || sharedAdapters.get(site.tag)?.file === "react/select.ts" || sharedAdapters.get(site.tag)?.file === "react/menu-engine.ts" ? snapshots.reactMenu : component === "composer" ? snapshots.reactComposer : component === "split" ? snapshots.reactSplit : component === "button" ? snapshots.reactButton : component === "overlay" ? snapshots.reactOverlay : ["checkbox", "radio", "switch", "select", "color"].includes(component) ? snapshots.reactChoice : snapshots.reactInput) : cell);
        if (sharedAdapters.has(site.tag)) {
          cell.issues = [...new Set([...cell.issues, ...evidence.issues])];
          cell.current = cell.current === true && evidence.current === true;
        }
        const styled = block ? blockSheets[block.sheet] : site.nativeStyle === "ds-text" ? snapshots.text : site.nativeStyle ? controlsFor(site.nativeStyle) : site.prose ? snapshots.prose : undefined;
        const kind: UsageSite["kind"] = ds ? cell.snapshot === "verified" && evidence.snapshot === "verified" ? "shared" : "unverified"
          : styled ? styled.snapshot === "verified" ? "styled" : "unverified" : "local";
        if (styled && styled.snapshot !== "verified") cell.issues = [...new Set([...cell.issues, ...styled.issues, site.nativeStyle === "ds-text" ? "Native DS1 text styles could not be verified." : site.nativeStyle ? "Native DS1 styles could not be verified." : "DS1 prose styles could not be verified."])];
        cell[kind]++;
        cell.sites.push({ file, line: site.line, tag: site.tag + (site.nativeStyle ? `.${site.nativeStyle}` : site.prose ? "[data-ds-prose]" : ""), kind });
      }
    }
    for (const [tag, part] of Object.entries(findSharedParts(root, sourcePaths, Object.keys(app.otherCustomElements)))) {
      (app.sharedParts ??= {})[tag] = { uses: app.otherCustomElements[tag]!, ...part };
      delete app.otherCustomElements[tag];
    }
    app.status = "scanned";
  } catch (error) {
    app.error = error instanceof Error ? error.message.split("\n")[0] : "Source unavailable";
    app.cells = {};
  }
  return app;
}

export function adoptionStudio(start = repository): string {
  let directory = resolve(start);
  while (true) {
    if (existsSync(join(directory, "System/server/projects.json"))) return directory;
    const parent = dirname(directory);
    if (parent === directory) throw new Error(`No studio project list (System/server/projects.json) above ${start}. Set ADOPTION_STUDIO_ROOT.`);
    directory = parent;
  }
}

export function scanReport(studio = adoptionStudio(), previous: string[] = []): AdoptionReport {
  const dsRoot = dirname(git(repository, "rev-parse", "--path-format=absolute", "--git-common-dir"));
  const apps = loadAppSpecs(studio), glossary = studioId1(studio);
  const { excludedSurfaces = [] } = JSON.parse(readFileSync(adoptionConfig(studio), "utf8")) as { excludedSurfaces?: ExcludedSurface[] };
  const { exceptions, problems } = surfaceCoverage(studio, apps, excludedSurfaces, previous);
  if (problems.length) throw new Error(`The adoption configuration is incomplete:\n${problems.join("\n")}`);
  return {
    exceptions,
    schema: 1, generatedAt: new Date().toISOString(), sourceCommit: git(dsRoot, "rev-parse", "HEAD"), sourceDirty: Boolean(git(dsRoot, "status", "--porcelain")),
    columns: COMPONENT_COLUMNS,
    icons: { names: [...ds1Icons(dsRoot).keys()] },
    apps: apps.map(app => catalogueApp(scanApp(app, studio, dsRoot))),
    id1: { ...Object.fromEntries(apps.flatMap(app => app.id1 ? [[app.id, app.id1]] : [])), ...Object.fromEntries(Object.entries(glossary).filter(([id]) => componentCodes.some(entry => entry.id === id))) },
    method: [
      "Root counts authored stylesheet connections to Styling, Colours and Fonts, including their local CSS imports. Each foundation sheet is verified against its recorded source; these are connections, not rendered elements or individual token uses.",
      "Names and layers follow the shared DS1 catalogue (Root, Core, Unit and View). Split compatibility uses are included under Button, and Switch uses under Toggle; original source tags remain in drilldowns. Specialist implementation components retain their source names. Internal Spacing handle and Loading are included in this private audit, not the public picker.",
      "Products and Clients have separate row groups. Deferred products remain measured but are excluded from migration recommendations. Modules share one app row. Each module needs web source and keeps its own paths in the report. Root connections follow static imports, re-exports and literal dynamic imports, excluding type-only references. Native apps, libraries and film recreations remain outside this report.",
      "Counts include tracked web files and new files Git does not ignore. A loop counts once. Unused source can be included.",
      "Markup is read where it is markup: HTML and Astro files, JSX, Lit html templates, strings written into innerHTML, outerHTML, insertAdjacentHTML, React's __html or document.write, and strings that are a whole document. Markup assembled first is followed: a local name's value and later assignments, a function's returned strings, pieces pushed onto an array, and a function another file imports and writes into markup. A plain string or code sample (\"<button>\") is not a site. Markup written into an element created in the same block opens inside it.",
      "A named package constructor counts when its import matches the registered tag and no local definition shares its name.",
      "Classes and attributes written in code count on an element created in the same lexical block, by document.createElement, an imported h or a local builder: literal className (static parts of a template or concatenation), setAttribute(\"class\") and classList.add; a literal title, data-tooltip, or a table, grid or slider role. A local builder is a function whose first parameter goes straight into document.createElement; calls with a literal tag count like h(), with classes from its options and from the parameter it writes into the class.",
      "Nothing under an element marked data-ds-specimen counts (also set with setAttribute or dataset.dsSpecimen on a created element): it demonstrates native HTML.",
      "A native button or link inside ds-button needs an explicit slotted control. Checkbox, radio, color and file picker inputs need the matching type. Literal properties assigned to a new DOM element with Object.assign count too.",
      "Native frames of a DS1 site count once, as that site: a heading or paragraph holding only a ds-text, a list whose items hold only ds-row, and data-ds-overlay parts inside ds-overlay or dialog.ds-overlay. A form around DS1 controls stays a local Form lead: DS1 has ds-form, and no DS1 sheet draws a native form.",
      "Tooltip counts each literal, non-empty title attribute as local (not on abbr, iframe or head elements, nor on React components, where title is a prop) and each data-tooltip as DS1, verified through the copied tooltip script (1-root/tooltips.ts). Accordion counts each native details once. Overlay counts the browser's alert, confirm and prompt, called globally or on window, as local; DS1's own, imported by name from its feedback module, count as DS1 once that copy and its imports are verified. Table counts a literal table or grid role on an element that is not a table. Attribute values set by an expression are not inferred.",
      "Range inputs and slider roles are tracked separately from Input. Only native range inputs with a verified .ds-range style count as styled. Custom elements defined in a copied shared folder (signIn/, vendor/) are listed as shared parts, with the Sync 1 lock source when it verifies the copy, not as product-local elements.",
      "DS1 means the component and its imported dependencies match a recorded DS1 Git revision. An older verified snapshot still counts as DS1; the detail view shows whether it matches today's source. Modified or unverifiable DS1 is counted separately.",
      "DS1 styles counts native controls with literal ds-button, ds-switch, ds-input, ds-textarea, ds-select, ds-checkbox, ds-radio or ds-overlay classes and verified shared control styles: from a component manifest, or for a product that copies only the tokens and controls.css, from its sync.lock.json (the files match the lock and the lock matches DS1 at its revision). These are not Lit components. Dynamic class expressions are not inferred.",
      "DS1 styles also counts the pieces controls.css draws on any element: ds-field in Form (with ds-field__label, ds-field__hint and ds-field__error on native text in Text), ds-avatar in Avatar, ds-badge in Badge, ds-icon in Icon and the ds-drop zone in File picker, and a button with ds-toggle in Toggle. Each counts only when the verified copy of controls.css defines its class; an older copy that does not is needs review. A native input type=file directly inside label.ds-drop or label.ds-button is that label's frame: the label counts once as a DS1-styled file picker and the input is not counted again.",
      "DS1 styles also counts any element with a literal ds-empty, ds-notice, ds-stat or ds-progress class in Empty state, Notice, Stat or Progress, a native table with a literal ds-table class in Table, any element with a literal ds-row class in Row, verified through the sheet that draws it (empty.css, notice.css, figures.css, progress.css, table.css, row.css or kbd.css with the component tokens), from a component manifest or the sync.lock.json. Native p and h1-h6 marked with one of their ds-empty__, ds-notice__, ds-stat__ or ds-progress__ parts belong to the block and are not counted again as text; buttons and links inside stay their own sites, except a row's ds-row__target, which is the row's own.",
      "DS1 styles also counts native p and h1-h6 with a literal ds-text class (ds-text or a ds-text-- modifier defined in the sheet), verified through text.css (or, in an older copy, the one.css that held .ds-text), and native p, h1-h6, ul, ol, table and kbd inside an element marked data-ds-prose, verified through prose.css. The nearest data-ds-prose or data-ds-not-prose ancestor in the same markup or JSX decides; prose is not inferred across components or from DOM creation.",
      "Design system 1's own app and site import ds1/ directly at the same commit, so their DS1 sites count as DS1 when ds1/ has no uncommitted changes; there is no copied snapshot to verify. A checkout is dirty when the app's own folder has uncommitted changes, not the repository around it.",
      "Local means recognized ezo-/c9y- components or native button, input/select/textarea, p/headings, ul/ol, table, form, details, meter, dialog and kbd (a kbd with the menu's ds-menu__shortcut class counts as DS1 styles), plus literal dialog/alertdialog roles, including explicit setAttribute sites, title tooltips, table and grid roles and the browser's dialogs. Native semantics can be intentional; these counts are review leads, not automatic defects.",
      "Tests, demos in preview/dev directories, generated files, vendored implementations and shared sign-in internals are excluded. Link's inspected TabPill, TabPillRow and Tooltip/Tooltop adapters and DS1's verified React FilePicker, Input, Textarea, Composer, Menu, ContextMenuContent/SubContent and their Button, Text and FilePicker entries, Checkbox, Radio, Switch, Select, ColorInput, Button, ButtonLink, Token, TokenField, Avatar, Logo, AvatarGroup, Accordion, Split, OverlayContent, Empty, Notice, Kbd, Stat, Meter and Steps adapters count at imported JSX uses, without counting their inner DS1 tags again.",
      "Icons: ds-icon with a literal type in markup, Lit, JSX or h/createElement calls counts as a use of that name; a type set by an expression is a dynamic use, and inline <svg> drawings are counted apart. An app with a copied icon map beside its DS1 snapshot is compared drawing by drawing with today's DS1 map: Differs marks a copy that is not DS1's drawing, or a DS1 name missing from the copy; Local only is a name DS1 does not draw. Apps without a copy resolve names from DS1 itself. Icons drawn other ways count too, each as its own kind: SVG files used as CSS masks or backgrounds, imported or in <img>, compared with DS1 by geometry; icon-font classes (local only); a control whose whole text is one symbol glyph, mapped to the DS1 icon it stands for; SVG built with createElementNS; components from a product's own icon set, recognised by shape; and inline drawings that match a DS1 icon, named after it.",
      "Header, Navigation and Footer include native header, nav and footer elements and their corresponding ARIA landmarks. Direct matching slots in ds-app and ds-page belong to the frame. A source location can be a section inside a page.",
      "Native dialog/input/button/select/textarea children directly inside ds-overlay/ds-file-picker/ds-checkbox/ds-radio/ds-color/ds-switch/ds-select/ds-composer count as their shared frames, not as extra local controls. Literal file, color, checkbox and radio types have their own columns; switch roles are grouped as Toggle; dynamic types stay in Input. Direct const document.createElement plus append composition, local builders and direct named imports of inspected DOM builders are also recognized. Other React abstractions, dynamic tag names, CSS-only controls, spans and inline SVGs are not inferred. Native apps are outside this scan. A zero means no recognized source site, not that a capability is absent.",
      "A product that installs the published package is verified against the release it installs: each installed source file must match the release tag's file, and a file that differs counts as needing review. A linked package is verified against the canonical source's commit. A match with today's source is judged file by file. Installed source is not evidence of what is deployed.",
      "Each registered project, deployed site and package consumer needs its own source in the scan. The previous report guards against dropped surfaces. Not scanned: " + exceptions.map(surface => `${surface.id} (${surface.directory}): ${surface.reason}`).join(" "),
      ...libraryMethod,
      ...markdownMethod,
    ],
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = resolve(process.env.ADOPTION_OUTPUT ?? ".reports/component-adoption.json");
  const previous: AdoptionReport | undefined = existsSync(output) ? JSON.parse(readFileSync(output, "utf8")) : undefined;
  const report = scanReport(process.env.ADOPTION_STUDIO_ROOT ?? adoptionStudio(), previous ? surfaceIds(previous.apps) : []);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
  for (const app of report.apps) console.log(`${app.name}: ${app.status}, ${app.files} files, ${Object.values(app.cells).reduce((sum, c) => sum + c.shared + c.styled + c.local + c.unverified, 0)} source sites`);
  console.log(`Saved ${output}`);
  if (report.apps.some(app => app.status !== "scanned")) process.exitCode = 1;
}
