import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const repository = fileURLToPath(new URL("../", import.meta.url));
const siteChromeFiles = ["1-root/header.css", "1-root/footer.css", "1-root/header.ts"];
const siteChromeBlocks = { "ds-header": { component: "header", sheet: "1-root/header.css" }, "ds-footer": { component: "footer", sheet: "1-root/footer.css" } };
export const excluded = /^(?:(?:client|src|web)\/)?ds1\/|(?:^|\/)(?:vendor|signIn|_generated|generated|node_modules|dist|__surface|design-lab|designLab|dev|experiments|previews|__tests__|tests|test|fixtures)(?:\/|$)|(?:\.test|\.spec|\.stories|\.d)\.[^.]+$/i;
const blockClasses: Record<string, { component: string; sheet: string }> = { "ds-context__item": { component: "context", sheet: "1-root/context.css" }, "ds-empty": { component: "empty", sheet: "1-root/empty.css" }, "ds-notice": { component: "message", sheet: "1-root/notice.css" }, "ds-table": { component: "table", sheet: "1-root/table.css" }, "ds-carousel": { component: "carousel", sheet: "1-root/carousel.css" }, "ds-card": { component: "card", sheet: "1-root/card.css" }, "ds-stat": { component: "stat", sheet: "1-root/figures.css" }, "ds-progress": { component: "progress", sheet: "1-root/progress.css" }, "ds-row": { component: "row", sheet: "1-root/row.css" }, ...siteChromeBlocks };
const blockPart = /^ds-(?:empty|notice|carousel|progress|card|stat|header|footer)__/;
const rowPart = /^ds-row__/;
export const entryFiles = ["1-root/context.css", "1-root/empty.css", "1-root/notice.css", "1-root/table.css", "1-root/carousel.css", "1-root/card.css", "1-root/figures.css", "1-root/progress.css", "1-root/row.css", "react/empty.ts", "react/carousel.ts", "react/stat.ts", "react/progress.ts", "1-root/tooltips.ts", "1-root/feedback.ts", "1-root/feedback-overlays.ts", ...siteChromeFiles];
const native: Record<string, string> = { a: "link", button: "button", input: "input", select: "select", textarea: "textarea", p: "text", h1: "text", h2: "text", h3: "text", h4: "text", h5: "text", h6: "text", ul: "list", ol: "list", table: "table", form: "form", dialog: "overlay", details: "accordion", meter: "progress", progress: "progress", kbd: "kbd" };
export type TagSite = { tag: string; line: number; nativeStyle?: string; writing?: boolean; dialogRole?: boolean; controlKind?: "checkbox" | "radio" | "switch" | "color" | "file-picker" | "range"; column?: string; module?: "tooltips"; imported?: string };
type OpenElement = { tag: string; type?: string; control?: string; writing?: boolean; className?: string; site?: TagSite; specimen?: boolean; children?: OpenElement[]; content?: boolean };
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
const writingTags = new Set([...textTags, "ul", "ol", "table", "kbd"]);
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
type Registration = { tag: string; line: number; id1?: string };
type Source = { sites: TagSite[]; markupImports: { module: string; name: string }[]; registrations: Registration[] };
export function readSource(file: string, source: string, exported?: ReadonlySet<string>, lookup?: BindingLookup): Source {
  const found: TagSite[] = [];
  const registrations: Registration[] = [];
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
      const inWriting = writingTags.has(tag) && [...stack].reverse().find(open => open.writing !== undefined)?.writing === true;
      const writing = /(?:^|\s)data-ds-not-text(?=[\s=/]|$)/.test(attributes) ? false : /(?:^|\s)data-ds-text(?=[\s=/]|$)/.test(attributes) ? true : undefined;
      const className = markupAttribute(attributes, "class") ?? /(?:^|\s)class\s*=\s*["']([^"']*)$/.exec(attributes)?.[1] ?? "";
      const specimen = markupFlag(attributes, "data-ds-specimen") || stack.some(open => open.specimen);
      const open: OpenElement = { tag, type, writing, className, children: [], ...(specimen ? { specimen } : {}) };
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
      const site: TagSite = { tag: column && role ? `${tag}[role=${role}]` : controlKind === "range" ? rangeTag(tag) : tag, line: at, nativeStyle: nativeStyle(tag, className, type), ...(inWriting ? { writing: true } : {}), ...(dialogRole ? { dialogRole } : {}), ...(controlKind ? { controlKind } : {}), ...(column ? { column } : {}) };
      open.site = site;
      found.push(site);
    }
    content(cursor, clean.length);
    if (followed && !stack.inTag && stack.length) stack.at(-1)!.content = true;
  };
  const kept = () => ({ sites: found.filter(site => !dropped.has(site)), markupImports, registrations });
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
  const componentCodes = new Map<string, string>();
  const imported = new Map<string, string>();
  const findNames = (node: ts.Node) => {
    if (ts.isClassDeclaration(node) && node.name) {
      for (const member of node.members) if (ts.isPropertyDeclaration(member) && member.name.getText(ast) === "id1"
        && member.modifiers?.some(m => m.kind === ts.SyntaxKind.StaticKeyword) && member.initializer && ts.isStringLiteralLike(member.initializer)) {
        componentCodes.set(node.name.text, member.initializer.text);
      }
    }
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
    if ((ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) && /^\s*<(?:!doctype\s+html|html|main|body)[\s>]/i.test(ts.isTemplateExpression(node) ? node.head.text : node.text)) collect(node, undefined);
    if (ts.isTaggedTemplateExpression(node) && node.tag.getText(ast) === "String.raw") {
      const body = node.template.getText(ast).slice(1, -1);
      if (/\bdocument\.createElement\s*\(/.test(body)) {
        const offset = node.template.getStart(ast) + 1;
        let code = body;
        if (ts.isTemplateExpression(node.template)) for (const { expression, literal } of node.template.templateSpans.slice().reverse()) {
          const start = expression.pos - offset - 2;
          const end = literal.getStart(ast) - offset + 1;
          code = code.slice(0, start) + "0" + code.slice(start + 1, end).replace(/[^\n]/g, " ") + code.slice(end);
        }
        const embedded = readSource("embedded.js", code);
        found.push(...embedded.sites.map(site => ({ ...site, line: site.line + line(offset) - 1 })));
      }
    }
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
  const copyStack = (stack: OpenElement[]): Stack => stack.map(open => ({ tag: open.tag, control: open.control, className: open.className, writing: open.writing, ...(open.specimen ? { specimen: true } : {}), children: [] }));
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
  const jsxInWriting = (node: ts.Node) => {
    for (const element of jsxAncestors(node)) {
      if (jsxAttribute(element, "data-ds-not-text")) return false;
      if (jsxAttribute(element, "data-ds-text")) return true;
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
      const writing = writingTags.has(tag) && jsxInWriting(node);
      const label = controlKind === "file-picker" && parentElement && ts.isJsxElement(parentElement) && parentElement.openingElement.tagName.getText(ast) === "label" ? elementSites.get(parentElement.openingElement) : undefined;
      const fileFrame = label && fileFrameClass(label.className);
      const dialogPart = Boolean(jsxAttribute(node, "data-ds-overlay")) && jsxAncestors(node).some(element => dialogFrame({ tag: jsxTag(element), className: jsxClassName(jsxAttribute(element, "className")?.initializer ?? jsxAttribute(element, "class")?.initializer) }));
      const wrapper = ts.isJsxOpeningElement(node) && (({ children, content }) => wrapsDs1(tag, children, content))(jsxChildren(node.parent));
      const owner = navigationOwner(tag, className);
      const navigationPart = owner && jsxAncestors(node).some(element => elementSites.get(element)?.site?.nativeStyle === owner);
      if (fileFrame) claimFileFrame(label.site, fileFrame);
      else if (!sharedFrame && !dialogPart && !wrapper && !navigationPart) {
        const site: TagSite = { tag: column && role ? `${tag}[role=${role}]` : controlKind === "range" ? rangeTag(tag) : tag, line: at, nativeStyle: nativeStyle(tag, className, type), ...(writing ? { writing } : {}), ...(dialogRole ? { dialogRole: true } : {}), ...(controlKind ? { controlKind } : {}), ...(column ? { column } : {}) };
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
      if (ts.isPropertyAccessExpression(callee) && callee.name.text === "define" && callee.expression.getText(ast) === "customElements") {
        const [tag, implementation] = node.arguments;
        if (tag && ts.isStringLiteralLike(tag) && implementation && ts.isIdentifier(implementation)) {
          registrations.push({ tag: tag.text, line: at, id1: componentCodes.get(implementation.text) });
        }
      }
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

function resolveImport(root: string, from: string, name: string, sources: ReadonlyMap<string, string>): string | undefined {
  if (!name.startsWith(".") && !name.startsWith("@/")) return undefined;
  const base = name.startsWith("@/") ? resolve(root, "src", name.slice(2)) : resolve(dirname(from), name);
  if (!base.startsWith(resolve(root) + "/")) return undefined;
  const paths = [base];
  if (/\.[cm]?js$/.test(base)) paths.push(base.replace(/js$/, "ts"));
  else for (const path of [base, join(base, "index")]) for (const ext of [".ts", ".tsx", ".js", ".jsx"]) paths.push(path + ext);
  return paths.find(path => sources.has(relative(root, path)));
}
