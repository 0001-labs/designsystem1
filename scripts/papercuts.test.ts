import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { checkSite, findSitePages } from "../ds1/1-root/constraints/constraint-site";
import { constraints } from "../ds1/1-root/constraints/constraints";
import { appFrame } from "../ds1/extensions/viskit/app-frame";
import { applyPage, detectMobileDevice, handheldFrame } from "../ds1/1-root/page-scale";
import { PHONE_WINDOW_RATIO, unreadable, WINDOW_RATIO } from "../ds1/1-root/constraints/window-shape";
import { inspectFaultLines } from "../ds1/1-root/constraints/fault-lines";
import { heavyMotion, transitioned } from "../ds1/1-root/constraints/motion";
import { dayColumns } from "../ds1/1-root/calendar";
import { Control } from "../ds1/1-root/control";
import { menuPointer } from "../ds1/1-root/menu-hover";
import { hideHeaderOnScroll, visibleViewLabels } from "../ds1/1-root/header";
import { formatNumberValue, wholePlaces } from "../ds1/2-core/number-expression";
import { arrowTexts, inspectArrowFaces } from "../ds1/1-root/constraints/arrow-face";
import { numberingProblems } from "../ds1/check/numbering.js";
import { numberedLabel } from "../ds1/1-root/constraints/numbering.js";
import { typographyProblems, weightProblems } from "../ds1/check/typography.js";
import { foundationTokenIssue } from "../ds1/1-root/foundation";
import { projectReader, readProject, sourceSites } from "./component-source";
import { appRoots, checkCoverage, checkSnapshots, moduleImports, sourceScope, surfaceIds, verifySharedImports } from "./source-checks";

test("Calendar summary days share whole squares and the twelve-square event grid keeps its wide day", () => {
  for (let column = 0; column < 7; column++) {
    for (const squares of [1, 2, 3, 4]) assert.deepEqual(dayColumns(7 * squares, column), Array(7).fill(squares));
    const widths = dayColumns(12, column);
    assert.equal(widths[column], 4);
    assert.deepEqual(widths.sort(), [1, 1, 1, 1, 2, 2, 4]);
  }
});

test("Vite HTML transforms count inserted UI and ignore search strings and unused helpers", () => {
  const tags = (code: string) => sourceSites("vite.config.ts", code).map(site => site.tag);
  assert.deepEqual(tags(`
    const unused = "<ds-badge></ds-badge>";
    const header = "<ds-header></ds-header>";
    function shell(input: string) {
      return input.replace("<ds-button></ds-button>", header).replace(/<body>/, "<body><ds-view>");
    }
    export default { plugins: [{ transformIndexHtml: { order: "pre", handler: shell } }] };
  `), ["ds-header", "body", "ds-view"]);
  assert.deepEqual(tags(`
    export default { transformIndexHtml(html) { return html.replaceAll("<button>", "<ds-button>"); } };
  `), ["ds-button"]);
  assert.deepEqual(tags(`
    export default { transformIndexHtml: { handler: html => html.replace("</body>", "<input></body>") } };
  `), ["input"]);
  assert.deepEqual(tags(`
    const unrelated = { handler: text => text.replace("x", "<button>") };
  `), []);
});

test("views need a verified module that actually registers them", async t => {
  const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createHash } = await import("node:crypto");
  const root = mkdtempSync(join(tmpdir(), "registered-view-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const files: Record<string, string> = {};
  const write = (file: string, code: string) => {
    writeFileSync(join(root, "ds1", file), code);
    files[file] = createHash("sha256").update(code).digest("hex");
  };
  const inspect = () => checkSnapshots(root, "ds1/components-manifest.json", root, {
    commit: "0".repeat(40), components: ["page"], files,
  }).cells.view!;
  for (const dir of ["1-root", "4-page"]) mkdirSync(join(root, "ds1", dir), { recursive: true });
  const owner = "4-page/ds-page.ts";
  const page = 'import { define } from "../1-root/define";\ndefine("ds-page", Page);\n';
  const view = 'define("ds-view", View);';
  write("1-root/component-tokens.css", "");
  write("1-root/define.ts", "export function define() {}");
  write(owner, page + view);
  assert.equal(inspect().snapshot, "verified");
  writeFileSync(join(root, "ds1/1-root/define.ts"), "changed");
  assert.equal(inspect().snapshot, "modified");
  rmSync(join(root, "ds1/1-root/define.ts"));
  assert.equal(inspect().snapshot, "unverified");
  write("1-root/define.ts", "export function define() {}");
  write(owner, page + JSON.stringify(view));
  assert.notEqual(inspect().snapshot, "verified");
  rmSync(join(root, "ds1", owner));
  assert.notEqual(inspect().snapshot, "verified");
});

test("a fieldset disables the host without overwriting its own state or tab order", () => {
  class Host extends Control {
    get isConnected() { return true; }
  }
  const button = new Host();
  button.setAttribute("tabindex", "3");
  button.formDisabledCallback(true);
  assert.equal(button.disabled, false);
  assert.equal(button.hasAttribute("disabled"), false);
  assert.equal(button.getAttribute("aria-disabled"), "true");
  assert.equal(button.getAttribute("tabindex"), "-1");
  button.disabled = true;
  button.formDisabledCallback(false);
  assert.equal(button.getAttribute("tabindex"), "-1");
  button.disabled = false;
  assert.equal(button.hasAttribute("aria-disabled"), false);
  assert.equal(button.getAttribute("tabindex"), "3");
});

test("range styling requires a native range input and the exact DS1 class", () => {
  const sites = sourceSites("controls.html", `
    <input type="range" class="wide ds-range">
    <input class="ds-range-fake" type="range">
    <input type="text" class="ds-range">
    <div role="slider" class="ds-range"></div>
  `);
  assert.deepEqual(sites.map(site => site.nativeStyle), ["ds-range", undefined, undefined, undefined]);
});

test("component use follows registered package constructors and their native fields", () => {
  const sites = sourceSites("page.ts", `
    import { Menu as Choices, Other } from "@0001-labs/design-system-1/ds1/3-unit/ds-menu";
    import { Select } from "@0001-labs/design-system-1/ds1/3-unit/ds-select";
    import { Sidebar } from "./controls";
    import type { Row } from "@0001-labs/design-system-1/ds1/3-unit/ds-row";
    new Choices();
    new Other();
    new Sidebar();
    new Row();
    const field = new Select();
    const select = document.createElement("select");
    field.append(select);
    const demo = new Choices();
    demo.dataset.dsSpecimen = "";
    const range = document.createElement("input");
    range.type = "range";
    const check = document.createElement("input");
    check.setAttribute("type", "checkbox");
  `);
  assert.deepEqual(sites.map(site => [site.tag, site.controlKind]), [
    ["ds-menu", undefined], ["ds-select", undefined], ["input[type=range]", "range"], ["input", "checkbox"],
  ]);
  assert.deepEqual(sourceSites("page.ts", `
    import { Menu } from "@0001-labs/design-system-1/ds1/3-unit/ds-menu";
    function preview(Menu) { return new Menu(); }
  `), []);
});

test("type-only dependencies do not load root styles and settings", () => {
  const sites = moduleImports("test.ts", `
    import type { Input } from "./types";
    export type { Device } from "./types";
    import { type Input as Field } from "./types";
    export { type Theme } from "./types";
    import { control, type Choice } from "./controls";
    export { label, type Text } from "./labels";
    import "./theme";
    import setup, { type Options } from "./setup";
    type Lazy = typeof import("./types");
    const load = () => import("./languages");
    const other = (name) => import(name);
  `);
  assert.deepEqual(sites.map(site => site.address), ["./controls", "./labels", "./theme", "./setup", "./languages"]);
});

test("an input belongs to the matching DS1 field only", () => {
  for (const [host, kind] of [["ds-file-picker", "file"], ["ds-checkbox", "checkbox"], ["ds-radio", "radio"], ["ds-color", "color"]]) {
    for (const type of [kind, "text"]) {
      const expected = type === kind ? [host] : [host, "input"];
      const markup = `<${host}><input type="${type}"/></${host}>`;
      const lit = 'html`<' + host + '><input ?disabled=${locked} .type=${"' + type + '"}></' + host + '>`';
      const calls = `const field = document.createElement("${host}");
        const child = Object.assign(document.createElement("input"), { type: "${type}" });
        field.append(child);`;
      for (const [file, source] of [["page.ts", lit], ["page.html", markup], ["page.tsx", markup], ["page.ts", calls]] as const) {
        assert.deepEqual(sourceSites(file, source).map(site => site.tag), expected, file + " " + markup);
      }
    }
  }
  const mismatch = '<ds-checkbox><input data-type="checkbox" type="text"></ds-checkbox>';
  assert.deepEqual(sourceSites("page.html", mismatch).map(site => site.tag), ["ds-checkbox", "input"]);
});

test("component references follow imported markup past four hops and stop at cycles", () => {
  const files = new Map([["page.ts", 'import { view } from "./view0"; root.innerHTML = view();']]);
  for (let i = 0; i < 6; i++) {
    files.set(`view${i}.ts`, `import { view as next } from "./view${i+1}"; export function view() { return next(); }`);
  }
  files.set("view6.ts", 'import { view as first } from "./view0"; export const view = () => ok ? "<button>Open</button><ds-input></ds-input>" : first(); export const unused = "<input>";');
  const reads = readProject("/sample", files);
  assert.deepEqual(reads.get("view6.ts")?.sites.map(site => site.tag), ["button", "ds-input"]);
});

test("markup imports resolve typed and extensionless web modules in scope", () => {
  for (const [name, file] of [["./part.mjs", "part.mts"], ["./part.cjs", "part.cts"], ["./part", "part.js"], ["./part", "part/index.tsx"]] as const) {
    const result = readProject("/app", new Map([
      ["page.ts", `import { fragment } from "${name}"; panel.innerHTML = fragment;`],
      [file, 'export const fragment = "<textarea></textarea>";'],
    ]));
    assert.deepEqual(result.get(file)?.sites.map(site => site.tag), ["textarea"], file);
  }
});

test("made-up DS1 modifiers do not hide local text or controls", () => {
  for (const name of ["ds-text--typo", "ds-card__fake", "ds-row__missing"]) {
    const sites = sourceSites("index.html", `<p class="${name}">Open</p><button class="${name}">Close</button>`);
    assert.deepEqual(sites.map(site => site.nativeStyle), [undefined, undefined], name);
  }
  const real = sourceSites("index.html", '<p class="ds-text--muted">Open</p><h2 class="ds-card__title">Heading</h2>');
  assert.deepEqual(real.map(site => site.nativeStyle), ["ds-text", "block-part"]);
});

test("moving a DOM builder into a named import preserves local and shared sites", () => {
  const helper = "export function el(tag, classes) { const node = document.createElement(tag); node.className = classes; return node; }";
  const calls = 'el("button", "ds-button"); el("input"); el("ds-carousel"); el(dynamic);';
  const read = projectReader("/app", new Map([
    ["src/elements.ts", helper],
    ["src/dom.ts", 'export const h = name => name;'],
    ["src/pages/home.ts", "import {el as make} from '../elements.js'; " + calls.replaceAll("el(", "make(")],
    ["src/other.ts", "import { h } from './dom'; h('button');"],
    ["src/hidden.ts", "import type { el } from './elements'; el('button');"],
    ["src/missing.ts", "import { el } from './missing-file'; el('button');"],
    ["src/shadow.ts", "import { el } from './elements'; el('input'); function run(el) { el('button'); }"],
    ["src/alt.ts", "export const build = tag => document.createElement(tag);"],
    ["src/alt-view.ts", "import { build } from '@/alt'; build('ds-header');"],
  ]));
  const sites = read("src/pages/home.ts").sites;
  assert.deepEqual(sites, sourceSites("home.ts", helper + calls));
  assert.deepEqual(sites.map(site => site.tag), ["button", "input", "ds-carousel"]);
  assert.equal(sites[0]?.nativeStyle, "ds-button");
  for (const file of ["other", "hidden", "missing"]) assert.deepEqual(read("src/" + file + ".ts").sites, []);
  assert.deepEqual(read("src/alt-view.ts").sites.map(site => site.tag), ["ds-header"]);
  assert.deepEqual(read("src/shadow.ts").sites.map(site => site.tag), ["input"]);
});

test("literal DOM properties distinguish assigned controls from element creation options", () => {
  const sites = sourceSites("page.ts", `
    const file = Object.assign(document.createElement("input"), { type: "file" });
    list.append(Object.assign(document.createElement("p"), { className: "ds-text" }));
    const check = Object.assign(document.createElement("input"), { type: "file" });
    check.type = "checkbox";
    document.createElement("button", { className: "ds-button" });
    Object.assign(document.createElement("input"), {type: "file", ...options});
    Object.assign(document.createElement("input"), {type: "radio"}, options);
    const assigned = Object.assign(document.createElement("button"), {className: "ds-button"});
    assigned.className = "plain";
  `);
  assert.deepEqual(sites.map(site => [site.tag, site.controlKind, site.nativeStyle]), [
    ["input", "file-picker", undefined], ["p", undefined, "ds-text"], ["input", "checkbox", undefined],
    ["button", undefined, undefined], ["input", undefined, undefined],
    ["input", undefined, undefined], ["button", undefined, undefined],
  ]);
});

test("data attributes never get credit for a DS1 class or native role", () => {
  const [button] = sourceSites("page.html", '<button data-class="ds-button" data-role="dialog">Open</button>');
  assert.equal(button?.nativeStyle, undefined);
  assert.equal(button?.dialogRole, undefined);
  assert.equal(sourceSites("page.html", '<button class=ds-button>Open</button>')[0]?.nativeStyle, "ds-button");
});

test("imported Lit frames own only the argument they render directly", () => {
  const read = projectReader("/sample", new Map([
    ["controls.ts", [
      'export function face(options, child) { return html`<ds-button .control=${"slotted"}>${child}</ds-button>`; }',
      'export class Sheet { drawer(close, body) { return html`<ds-overlay @ds-close-request=${close}>${body}</ds-overlay>`; } }',
      'export function maybe(child) { if (own) return child; return html`<ds-button control="slotted">${child}</ds-button>`; }',
    ].join("\n")],
    ["actions.ts", [
      'import {face as button, maybe} from "./controls";',
      'button({}, html`<button>Open</button>`);',
      'button(html`<button>Wrong position</button>`, nothing);',
      'button({}, html`<div><button>Nested</button></div>`);',
      'function other(button) { button({}, html`<button>Shadow</button>`); }',
      'maybe(html`<button>Conditional</button>`);',
    ].join("\n")],
    ["page.ts", [
      'import {Sheet as Base} from "./controls";',
      'class Page extends Base { render() { return this.drawer(close, html`<dialog><header data-ds-overlay="header">Title</header><button>Own</button></dialog>`); } }',
      'class Local extends Base { drawer(a,b) {return b;} render() { return this.drawer(close, html`<dialog></dialog>`); } }',
      'other.drawer(close, html`<dialog></dialog>`);',
    ].join("\n")],
  ]));
  assert.deepEqual(read("actions.ts").sites.filter(s => s.tag === "button").map(s => s.line), [3, 4, 5, 6]);
  assert.deepEqual(read("page.ts").sites.map(s => [s.tag, s.line]), [["button", 2], ["dialog", 3], ["dialog", 4]]);
});

test("component references record native landmarks and only absorb real frame slots", () => {
  for (const [tag, role, column] of [["header", "banner", "header"], ["nav", "navigation", "navigation"], ["footer", "contentinfo", "footer"]] as const) {
    const plain = `<${tag} slot="${tag}"></${tag}>`;
    const aria = `<div role="${role}"></div>`;
    for (const [file, source] of [
      ["page.html", plain + aria], ["page.tsx", `<>${plain}${aria}</>`],
      ["page.ts", 'html`' + plain + aria + '`'],
      ["page.ts", `document.createElement("${tag}"); const box = document.createElement("div"); box.setAttribute("role", "${role}");`],
    ] as const) {
      assert.deepEqual(sourceSites(file, source).map(site => site.column), [column, column], file + " " + tag);
    }
    for (const host of ["ds-app", "ds-page"]) {
      const frame = `<${host}>${plain}<${tag} data-slot="${tag}"></${tag}></${host}>`;
      const calls = `const parent = document.createElement("${host}");
        const child = document.createElement("${tag}");
        child.slot = "${tag}";
        parent.append(child);
        document.createElement("${tag}");`;
      for (const [file, source] of [["page.html", frame], ["page.tsx", frame], ["page.ts", "html`" + frame + "`"], ["page.ts", calls]] as const) {
        assert.deepEqual(sourceSites(file, source).map(site => site.tag), [host, tag], file + " " + frame);
      }
    }
  }
  const foot = '<footer class="ds-footer"><nav class="ds-footer__columns"></nav><div><nav class="ds-footer__preferences"></nav></div><nav></nav></footer>';
  for (const file of ["page.html", "page.tsx"]) {
    assert.deepEqual(sourceSites(file, foot).filter(site => site.column === "navigation").map(site => site.tag), ["nav"]);
    assert.equal(sourceSites(file, '<nav class="ds-footer__columns"></nav>')[0]?.column, "navigation");
  }
  const attrs = 'html`<header${attr("id", name)} class="link-bar"></header><ds-${tag}></ds-${tag}>`';
  assert.deepEqual(sourceSites("page.ts", attrs).map(site => site.tag), ["header"]);
  assert.equal(sourceSites("page.html", '<header class="ds-header"></header>')[0]?.nativeStyle, "ds-header");
  assert.equal(sourceSites("page.ts", 'part.setAttribute("role", "navigation")')[0]?.column, "navigation");
});

test("only slotted button hosts own their native children in HTML, JSX and DOM calls", () => {
  for (const tag of ["a", "button"]) {
    for (const slotted of [true, false]) {
      const markup = `<ds-button${slotted ? ' control="slotted"' : ""}><${tag}>Open</${tag}></ds-button>`;
      const expected = slotted ? ["ds-button"] : ["ds-button", tag];
      const calls = `const host = document.createElement("ds-button");
        ${slotted ? 'host.control = "slotted";' : ""}
        const child = document.createElement("${tag}");
        host.append(child);`;
      const lit = 'html`<ds-button .control=${' + (slotted ? '"slotted"' : 'mode') + '}><' + tag + '>Open</' + tag + '></ds-button>`';
      const wrapper = 'function frame(child) { return html`<ds-button .control=${' + (slotted ? '"slotted"' : 'mode') + '}>${child}</ds-button>`; } frame(html`<' + tag + '>Open</' + tag + '>`);';
      for (const [file, source] of [["page.ts", lit], ["page.ts", wrapper], ["page.html", markup], ["page.tsx", markup], ["page.ts", calls]] as const) {
        assert.deepEqual(sourceSites(file, source).map(site => site.tag), expected, file + " " + markup);
      }
    }
  }
});

test("Regular is the minimum in CSS, templates, Swift and live design tokens", () => {
  const source = [
    ".title {font-weight: 399.5}", ".label {font: italic 300 2rem Inter}",
    '<span style={{fontWeight: 100}}>Title</span>', '<text font-weight="200">Title</text>',
    'a {font-variation-settings: "wght" 260}', "b {font-weight: var(--secondary, 200)}",
    ":root {--ds-type-weight-default: 300}", "i {font-weight:lighter}",
    ".thin {font-weight:var(--weight)}", ":root {--weight: 300}",
    "@font-face {font-family: Inter; font-weight: 100 900}",
    ".hero {font:400 100px Inter; border: .5px solid; font-weight: normal}",
    "function size(font = 16) {}", "/* font-weight: 200; */",
  ].join("\n");
  assert.deepEqual(weightProblems("web.tsx", source).map(s => s.split(" ")[0]), Array.from({ length: 9 }, (_, i) => "web.tsx:" + (i + 1)));
  const swift = ['Text("A").fontWeight(.thin)', 'Text("B").font(.system(size: 60, weight: .ultraLight))',
    'Text("C").font(.body.weight(.light))', 'Text("D").fontWeight(.regular)', 'Image(systemName: "mic").font(.system(size: 48, weight: .light))'];
  assert.equal(weightProblems("View.swift", swift.join("\n")).length, 3);
  assert.equal(weightProblems("View.swift", 'Text("Title").font(.custom("Example-UltraLight", size: 26))').length, 1);
  assert.equal(weightProblems("text.css", 'p {font-family: "Inter Arrows", "Example Hairline", serif}').length, 1);
  assert.equal(weightProblems("text.css", 'p {font-family: "Example Regular", "Example Thin"}').length, 0);
  assert.equal(weightProblems("page.ts", 'if (brand.fontFamily === "Example") css = "@font-face{font-family:Example;font-weight:100 900}"').length, 0);
  assert.equal(typographyProblems("view.html", '<h2 style="font-weight: 200">01. Title</h2>').length, 2);
  assert.match(foundationTokenIssue("--ds-type-weight-default", "300")!, /Regular/);
  assert.equal(foundationTokenIssue("--ds-type-weight-default", "400"), undefined);
  assert.equal(foundationTokenIssue("--ds-row-current-weight", "600"), undefined);
});

test("visible text uses the resolved weight, including slots, fields and generated text", () => {
  const rule = constraints.find(rule => rule.code === "text.minimum-weight")!;
  const rects = () => [{ width: 10, height: 10 }];
  type Fake = { nodeType: number; localName: string; childNodes: unknown[]; styles: Record<string, object>; parentElement: null; shadowRoot?: object; assignedNodes?: () => unknown[]; placeholder?: string };
  const doc = {
    createRange: () => ({ selectNodeContents() {}, getClientRects: rects }),
    defaultView: { getComputedStyle: (e: Fake, part = "") => ({ display: "block", visibility: "visible", opacity: "1", fontWeight: "400", ...e.styles[part] }) },
  };
  const el = (localName: string, styles: Fake["styles"] = {}): Fake => ({
    localName, nodeType: 1, styles, parentElement: null, childNodes: [],
    ...{ ownerDocument: doc, getRootNode: () => ({}), getClientRects: rects, matches: () => false },
  });
  const text = (parentElement: Fake, assignedSlot?: Fake) => ({ nodeType: 3, parentElement, assignedSlot, textContent: "Label" });
  const root = el("main"), host = el("ds-text"), slot = el("slot", { "": { display: "contents", fontWeight: "200" } });
  host.shadowRoot = { nodeType: 11, childNodes: [slot] };
  slot.assignedNodes = () => [text(host, slot)];
  const input = el("input", { "::placeholder": { fontWeight: "300" } });
  input.placeholder = "Name";
  const label = el("label", { "::before": { content: '"Caption"', fontVariationSettings: '"wght" 250' } });
  const hidden = el("p", { "": { display: "none", fontWeight: "100" } });
  hidden.childNodes = [text(hidden)];
  root.childNodes = [host, input, label, hidden, text(root)];
  assert.deepEqual(rule.inspect(root as unknown as ParentNode).map(result => result.element), [host, input, label]);
  assert.equal(rule.count(root as unknown as ParentNode), 4);
});

test("labels stand alone while dates, values and identifiers stay intact", () => {
  for (const label of ["01", " 02 ", "０３", "01   Dark", "02 · Colour", "03/04", "01 02 03", "01 — Design", "02. Review"]) {
    assert.equal(numberedLabel(label), true, label);
  }
  for (const data of ["0001", "C028", "01ABcd", "01:30", "01/02/2026", "01.05.2026", "01 May", "02. januar", "01 kg", "01.50", "01%", "1 / 3", "10 people", "10–12", "24 cm", "2026"]) {
    assert.equal(numberedLabel(data, true), false, data);
  }
});

test("the consumer check locates numbering in templates, generated content and Swift", () => {
  const source = [
    "<h2>1. Setup</h2>", "<span>01</span>", "<ds-text>02 · Work</ds-text>",
    "<h3>{String(index + 1).padStart(2, '0')}</h3>",
    ".title:before { content: counter(section, decimal-leading-zero) }",
    "ol {list-style-type: decimal-leading-zero}", 'label::after { content: "03" }',
    "<time>01:03</time>", "<h2>01 June</h2>", "<span>{String(day).padStart(2, '0')}</span>",
    "<input value='01'>", "<span>01JanX</span>", "<h2>1.5 litres</h2>",
  ].join("\n");
  assert.deepEqual(numberingProblems("view.tsx", source).map(s => s.split(" ")[0]), Array.from({ length: 7 }, (_, i) => "view.tsx:" + (i + 1)));
  assert.equal(numberingProblems("View.swift", 'Text("01")\nText("01:15")\nLabel("02 · Work", systemImage: "x")').length, 2);
});

test("the inspector sees rendered text, slots and counters, excluding editors and hidden content", () => {
  const rule = constraints.find(rule => rule.code === "text.decorative-numbering")!;
  type Fake = { nodeType: number; localName?: string; nodeValue?: string; childNodes: Fake[]; ownerDocument?: unknown; matches?: (s: string) => boolean; shadowRoot?: Fake; assignedNodes?: () => Fake[]; before?: string; hidden?: boolean };
  const view = { getComputedStyle: (node: Fake, pseudo?: string) => ({ display: node.hidden ? "none" : "block", content: pseudo === "::before" ? node.before ?? "none" : "none" }) };
  const el = (localName: string, label: string, props: Partial<Fake> = {}): Fake => ({
    localName, nodeType: 1, ownerDocument: { defaultView: view }, matches: s => s.split(",").includes(localName),
    childNodes: label ? [{ nodeType: 3, nodeValue: label, childNodes: [] }] : [], ...props,
  });
  const title = el("h3", "1. Setup"), badge = el("span", "02"), counter = el("div", "Work", { before: "counter(card, decimal-leading-zero)" });
  const slot = el("slot", "", { assignedNodes: () => [badge] });
  const bare = el("slot", "", { assignedNodes: () => [{ nodeType: 3, nodeValue: "03", childNodes: [] }] });
  const host = el("ds-card", "", { shadowRoot: { nodeType: 11, childNodes: [title, slot, counter, bare] } });
  const root = el("main", "", { childNodes: [host, el("span", "04", { hidden: true }), el("input", "05"), el("time", "06"), el("code", "07"), el("p", "2001")] });
  assert.deepEqual(rule.inspect(root as unknown as ParentNode).map(f => f.element), [title, badge, counter, bare]);
  assert.equal(rule.count(root as unknown as ParentNode), 5);
});

test("arrows are drawn in Inter in text, slotted text, generated content and fields", () => {
  type Fake = { nodeType: number; localName?: string; nodeValue?: string; childNodes: Fake[]; styles?: Record<string, Partial<CSSStyleDeclaration>>; shadowRoot?: Fake; assignedSlot?: Fake; value?: string; placeholder?: string; ownerDocument?: unknown };
  const inter = '"Inter Arrows", Georgia, serif', serif = "Georgia, serif";
  const view = { getComputedStyle: (element: Fake, pseudo?: string) => ({ display: "block", visibility: "visible", content: "none", fontFamily: serif, ...element.styles?.[pseudo ?? ""] }) };
  const doc = { defaultView: view };
  const text = (nodeValue: string, assignedSlot?: Fake): Fake => ({ nodeType: 3, nodeValue, childNodes: [], assignedSlot });
  const element = (localName: string, family: string, more: Partial<Fake> = {}, ...childNodes: Fake[]): Fake =>
    ({ nodeType: 1, localName, childNodes, ownerDocument: doc, ...more, styles: { "": { fontFamily: family }, ...more.styles } });
  const check = (node: Fake) => {
    const root = node as unknown as ParentNode;
    return { counted: arrowTexts(root).length, found: inspectArrowFaces(root).map(finding => finding.message) };
  };
  assert.deepEqual(check(element("p", inter, {}, text("Next →"))), { counted: 1, found: [] });
  assert.deepEqual(check(element("p", serif, {}, text("No arrows here"))), { counted: 0, found: [] });
  assert.match(check(element("p", serif, {}, text("Back ←"))).found[0]!, /“←” is drawn in Georgia; start this font stack with "Inter Arrows"/);
  const slot = element("slot", inter);
  const host = element("ds-button", serif, { shadowRoot: { nodeType: 11, childNodes: [slot] } }, text("Open ↗", slot));
  assert.deepEqual(check(host), { counted: 1, found: [] });
  assert.equal(check(element("span", inter, { styles: { "::after": { content: '"→"', fontFamily: serif } } })).found.length, 1);
  assert.equal(check(element("span", serif, { styles: { "::after": { content: "counter(step)", fontFamily: serif } } })).counted, 0);
  assert.equal(check(element("input", serif, { value: "a ⟶ b" })).found.length, 1);
  assert.equal(check(element("textarea", inter, { placeholder: "↓ notes" })).found.length, 0);
  assert.deepEqual(check(element("div", inter, {}, element("p", serif, { styles: { "": { fontFamily: serif, display: "none" } } }, text("⬆")))), { counted: 0, found: [] });
});

test("an app in a phone frame on a computer takes the phone scale", () => {
  const host = globalThis as unknown as { window?: unknown; navigator?: unknown };
  const saved = { window: host.window, navigator: Object.getOwnPropertyDescriptor(globalThis, "navigator") };
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { userAgent: "Macintosh", maxTouchPoints: 0 } });
  const frame = (name: string, framed = true) => { const view = { name, innerWidth: 440, innerHeight: 897 } as { parent?: unknown }; view.parent = framed ? {} : view; host.window = view; return detectMobileDevice(); };
  try {
    assert.equal(frame(handheldFrame), true);
    assert.equal(frame(""), false);
    assert.equal(frame(handheldFrame, false), false);
  } finally {
    host.window = saved.window;
    if (saved.navigator) Object.defineProperty(globalThis, "navigator", saved.navigator);
  }
});

test("a page drawn in a frame scales to the frame, not to the window around it", () => {
  const host = globalThis as unknown as { window?: unknown; navigator?: unknown };
  const saved = { window: host.window, navigator: Object.getOwnPropertyDescriptor(globalThis, "navigator") };
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { userAgent: "Macintosh", maxTouchPoints: 0 } });
  const outer = { name: "", innerWidth: 1800, innerHeight: 1000, devicePixelRatio: 1 } as { parent?: unknown };
  outer.parent = outer;
  host.window = outer;
  const attributes = new Set<string>(), styles = new Map<string, string>();
  const root = {
    ownerDocument: { defaultView: { name: "", parent: outer, innerWidth: 1000, innerHeight: 810, devicePixelRatio: 1 }, documentElement: { clientWidth: 1000, clientHeight: 810 } },
    toggleAttribute: (name: string, on: boolean) => void (on ? attributes.add(name) : attributes.delete(name)),
    style: { setProperty: (name: string, value: string) => void styles.set(name, value), removeProperty: (name: string) => void styles.delete(name) },
  } as unknown as HTMLElement;
  try {
    assert.equal(applyPage(root, { desktop: "aligned" }), 1);
    assert.deepEqual([...attributes], ["data-desktop-aligned"]);
    assert.deepEqual(Object.fromEntries(styles), { "--ds-sf": "1", "--ds-grid-columns": "50", "--ds-grid-rows": "40", "--ds-grid-bottom": "10px" });
  } finally {
    host.window = saved.window;
    if (saved.navigator) Object.defineProperty(globalThis, "navigator", saved.navigator);
  }
});

test("a showcase uses the app alone, with no invented controls or inline replicas", () => {
  const rule = constraints.find(item => item.code === "showcase.real-app")!;
  function element(localName: string, attrs: Record<string, string> = {}, ...children: Element[]) {
    const node = {
      localName, nodeType: 1, children, childNodes: children, textContent: "",
      getAttribute: (name: string) => attrs[name] ?? null,
      hasAttribute: (name: string) => Object.hasOwn(attrs, name),
      setAttribute: (name: string, value: string) => { attrs[name] = value; },
      set srcdoc(value: string) { attrs.srcdoc = value; },
      get srcdoc() { return attrs.srcdoc!; },
    };
    return node as unknown as HTMLElement;
  }
  const check = (frame: Element) => {
    const root = { querySelectorAll: (selector: string) => selector.includes("ds-window") ? [frame] : [] } as unknown as ParentNode;
    assert.equal(rule.count(root), 1);
    return rule.inspect(root).length;
  };
  const app = element("iframe", {src: "/app/"});
  const button = element("button");
  const link = element("a", {href: "/app/"});
  link.textContent = "View app";
  const doc = { createElement: element, documentElement: {lang: "en"} } as unknown as Document;
  const kit = {revision: "abcdef012345"};
  const view = appFrame({title: "Orders", kit, options: {text: "</script><button>Extra</button>"}}, doc);
  const entry = appFrame({title: "App", entry: "/public/view.js"}, doc);
  assert.match(view.srcdoc, /kit\/abcdef012345\/kit.js/);
  assert.match(view.srcdoc, /connect-src 'none'/);
  assert.doesNotMatch(view.srcdoc, /<button>/);
  assert.throws(() => appFrame({title: "App", entry: "//outside.example/script.js"}, doc));
  assert.throws(() => appFrame({title: "App", kit: {revision: "../other"}, options: {}}, doc));
  for (const tag of ["ds-window", "ds-device-bezel", "section"]) {
    const frame = (...children: Element[]) => element(tag, {}, ...children);
    for (const real of [app, view, entry, link, element("div", {}, app)]) assert.equal(check(frame(real)), 0);
    for (const fake of [button, element("span"), element("img"), element("canvas"), element("div", {}, button),
      element("iframe", {src: "data:text/html,replica"}), element("iframe", {src: "/screen.png"}),
      element("iframe", {src: "/app/", srcdoc: "<button>Extra</button>"}), element("iframe", {srcdoc: view.srcdoc}),
      element("a", {href: "/app/"}, button), element("div", {}, app, button)]) assert.equal(check(frame(fake)), 1);
    assert.equal(check(frame(app, button)), 1);
  }
  view.srcdoc += "<button>Extra</button>";
  assert.equal(check(element("ds-window", {}, view)), 1);
  entry.setAttribute("sandbox", "allow-scripts allow-same-origin");
  assert.equal(check(element("ds-window", {}, entry)), 1);
});

test("windows leave room below the toolbar and pictures keep their subject", () => {
  const inspect = (code: string, width: number, height: number, phone = false, ratio = "4 / 3") => {
    const frame = { getBoundingClientRect: () => ({ width, height }) };
    const element = { ...frame, localName: "ds-window", hasAttribute: () => false, ratio,
      getAttribute: () => ratio, shadowRoot: { querySelector: () => frame } };
    const page = { documentElement: { clientWidth: phone ? 390 : 1440 }, querySelectorAll: () => [element] };
    return constraints.find(rule => rule.code === code)!.inspect(page as unknown as Document).length;
  };
  assert.equal(inspect("window.shape", 786, 400), 1);
  assert.equal(inspect("window.shape", 786, 786 / WINDOW_RATIO), 0);
  assert.equal(inspect("window.shape", 360, 360 / PHONE_WINDOW_RATIO, true), 0);
  assert.equal(inspect("window.shape", 360, 500, true), 1);
  assert.equal(inspect("image.shape", 800, 450), 0);
  assert.equal(inspect("image.shape", 800, 200), 1);
  assert.equal(inspect("image.shape", 800, 200, false, ""), 0);
});

test("a window on a phone stands whole and its app stays readable", () => {
  const inspect = (code: string, left: number, width: number, { page = 375, app = width, carousel = false } = {}) => {
    const view = { slot: "", offsetWidth: app, getBoundingClientRect: () => ({ width }) };
    const frame = { children: [view], closest: () => carousel ? frame : null, getBoundingClientRect: () => ({ left, right: left + width, width, height: 400 }) };
    const root = { documentElement: { clientWidth: page }, querySelectorAll: () => [frame] };
    return constraints.find(rule => rule.code === code)!.inspect(root as unknown as Document).length;
  };
  assert.equal(inspect("window.phone-whole", 27, 321), 0);
  assert.equal(inspect("window.phone-whole", 27, 416), 1);
  assert.equal(inspect("window.phone-whole", 456, 313, { carousel: true }), 0);
  assert.equal(inspect("window.phone-whole", 456, 694, { carousel: true }), 1);
  assert.equal(inspect("window.phone-whole", 27, 1416, { page: 1440 }), 0);
  assert.equal(inspect("window.phone-size", 27, 281, { app: 440 }), 0);
  assert.equal(inspect("window.phone-size", 27, 257, { app: 1120 }), 1);
  assert.equal(unreadable(375, 257, 1120), true);
  assert.equal(unreadable(1440, 257, 1120), false);
});

test("view labels fold from the end and keep the current name even when it needs scrolling", () => {
  const widths = [35, 64, 90, 40];
  assert.deepEqual(visibleViewLabels(widths, 2, 229), [true, true, true, true]);
  assert.deepEqual(visibleViewLabels(widths, 2, 228), [true, true, true, false]);
  assert.deepEqual(visibleViewLabels(widths, 2, 125), [true, false, true, false]);
  assert.deepEqual(visibleViewLabels(widths, 2, 10), [false, false, true, false]);
  assert.deepEqual(visibleViewLabels(widths, -1, 99), [true, true, false, false]);
  assert.deepEqual(visibleViewLabels(widths, 3, 74), [false, false, false, true]);
  assert.deepEqual(visibleViewLabels([], -1, 0), []);
});

test("a scrolling header returns on upward travel and focus, and stays for a menu", () => {
  const view = Object.assign(new EventTarget(), { scrollY: 0, innerHeight: 640, matchMedia: () => ({ matches: true }) });
  const moves: string[] = [];
  let open = false;
  const header = Object.assign(new EventTarget(), {
    ownerDocument: { defaultView: view, documentElement: { scrollHeight: 1640 } },
    offsetHeight: 60, matches: () => false, querySelector: () => open,
    animate: () => {
      moves.push("hide");
      return { reverse: () => moves.push("reverse"), cancel: () => moves.push("cancel"), finish: () => moves.push("finish") };
    },
  });
  const stop = hideHeaderOnScroll(header as unknown as HTMLElement);
  const scroll = (y: number) => { view.scrollY = y; view.dispatchEvent(new Event("scroll")); };
  [20, 200, 198, 202, 190].forEach(scroll);
  assert.deepEqual(moves, ["hide", "finish", "reverse", "finish"]);
  scroll(300);
  header.dispatchEvent(new Event("focusin"));
  open = true;
  scroll(400);
  open = false;
  stop();
  scroll(500);
  assert.deepEqual(moves.slice(4), ["reverse", "finish", "cancel"]);
});

test("returning through a header does not reopen a menu under the pointer", () => {
  const doc = new EventTarget() as Document;
  const pointer = menuPointer(doc);
  const at = (name: string, x: number, pointerType = "mouse") =>
    Object.assign(new Event(name), { clientX: x, clientY: 40, pointerType }) as PointerEvent;
  for (const type of ["mouse", "pen"]) {
    doc.dispatchEvent(at("pointerdown", 80, type));
    doc.dispatchEvent(at("pointerup", 81, type));
    const returned = at("pointerenter", 81, type);
    assert.equal(menuPointer(doc).entered(returned), false);
    doc.dispatchEvent(at("pointermove", 81, type));
    assert.equal(pointer.entered(returned), false);
    doc.dispatchEvent(at("pointermove", 10, type));
    assert.equal(pointer.entered(returned), true);
    doc.dispatchEvent(at("pointermove", 81, type));
    doc.dispatchEvent(at("pointerleave", 81, type));
    assert.equal(pointer.entered(returned), true);
  }
  assert.equal(pointer.entered(at("pointerenter", 120, "touch")), false);
});

test("a rule reset with all: initial or unset is no motion", () => {
  assert.deepEqual(heavyMotion(["initial"]), []);
  assert.deepEqual(heavyMotion(["unset", "revert", "revert-layer"]), []);
  assert.deepEqual(heavyMotion(transitioned("initial")), []);
  assert.deepEqual(heavyMotion(["background-color"]), ["background-color"]);
});

test("number places outside 0 to 100 format instead of throwing", () => {
  assert.equal(formatNumberValue(3.5, -1), "4");
  assert.equal(formatNumberValue(1, 200), "1");
  assert.equal(formatNumberValue(1.25, Number.NaN), "1");
  assert.equal(wholePlaces(2.6), 3);
});

test("every language carries every English word", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const folder = new URL("../ds1/1-root/translations/", import.meta.url);
  const read = (name: string) => Object.values(JSON.parse(readFileSync(new URL(name, folder), "utf8")) as Record<string, Record<string, string>>)[0];
  const english = Object.keys(read("en.json"));
  for (const name of readdirSync(folder).filter(file => file.endsWith(".json"))) {
    const words = read(name);
    assert.deepEqual(english.filter(key => !(key in words)), [], `${name} lacks these words`);
    for (const key of english) assert.deepEqual(words[key].match(/\{\w+\}/g)?.sort() ?? [], key.match(/\{\w+\}/g)?.sort() ?? [], `${name} "${key}" drops or adds a placeholder`);
  }
});

test("sidebar and number words take their values", async () => {
  const { getText } = await import("../ds1/1-root/words");
  assert.equal(getText("Expand {label}", { label: "Files" }), "Expand Files");
  assert.equal(getText("At least {value}", { value: "2" }), "At least 2");
  assert.equal(getText("Resize {label} column", { label: "Name" }), "Resize Name column");
  assert.equal(getText("{width} pixels", { width: 80 }), "80 pixels");
});

test("components name their controls with words every language has", async () => {
  const { readFileSync } = await import("node:fs");
  const english = Object.keys((JSON.parse(readFileSync(new URL("../ds1/1-root/translations/en.json", import.meta.url), "utf8")) as { en: Record<string, string> }).en);
  for (const word of ["Close toast", "No items", "Show sidebar", "Hide sidebar", "No date", "Previous week", "Next week", "Previous day", "Next day", "Automatic width", "Resize {label} column", "{width} pixels", "Expand {label}", "Collapse {label}", "At least {value}", "At most {value}"]) {
    assert.ok(english.includes(word), `"${word}" is not a shared word`);
  }
});

test("a sitemap index leads to the site's pages, never another site's pages", async t => {
  const origin = "https://docs.example";
  const maps = new Map([
    ["/sitemap-index.xml", "<sitemapindex><loc>/guides.xml</loc><loc>https://other.example/map.xml</loc></sitemapindex>"],
    ["/guides.xml", "<urlset><loc>/guide</loc><loc>/guide</loc><loc>https://other.example/</loc></urlset>"],
  ]);
  const requested: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    requested.push(url);
    return new Response(maps.get(new URL(url).pathname));
  });
  assert.deepEqual(await findSitePages({ location: { origin } } as Document), [origin + "/guide"]);
  assert.deepEqual(requested, [origin + "/sitemap.xml", origin + "/sitemap-index.xml", origin + "/guides.xml"]);
});

test("site checks keep the open page when the sitemap omits it", async t => {
  const origin = "https://docs.example";
  t.mock.method(globalThis, "fetch", async () => new Response("<urlset><loc>/</loc></urlset>"));
  assert.deepEqual(await findSitePages({ location: { origin, pathname: "/contact/" } } as Document),
    [origin + "/contact/", origin + "/"]);
});

test("two columns can agree with each other and still miss the scaled page grid", () => {
  const unit = 20.1;
  const doc = {
    documentElement: { clientWidth: 1266 },
    defaultView: { scrollX: 0, scrollY: 13, getComputedStyle: (el: {display: string}) => ({
      display: el.display, getPropertyValue: (key: string) => key === "--ds-sf" ? String(unit / 20) : ""
    }) }
  };
  let shifted = unit / 2;
  let marked = false;
  const element = (tag: string, start: number, end: number, children: unknown[] = []) => ({
    localName: tag, ownerDocument: doc, display: children.length ? "grid" : "block", children,
    getAttribute: () => null, closest: () => null,
    hasAttribute: (key: string) => marked && key === "data-ds-area" && tag !== "section",
    matches: (selector: string) => selector.split(/, */).includes(tag),
    getBoundingClientRect: () => ({left: start * unit + shifted, right: end * unit + shifted,
      top: 7 * unit - 13, bottom: 34 * unit - 13, width: (end - start) * unit, height: 27 * unit})
  });
  const columns = [element("div", 3, 30), element("form", 33, 60)];
  const root = { querySelectorAll: () => [element("section", 3, 60, columns), ...columns] } as unknown as ParentNode;
  const findings = inspectFaultLines(root);
  assert.equal(findings.length, 2);
  assert.ok(findings.every(f => f.review && f.message.includes("left") && f.message.includes("right") && !f.message.includes("top")));
  marked = true;
  assert.equal(inspectFaultLines(root).filter(f => !f.review).length, 2);
  shifted = 0.5;
  assert.deepEqual(inspectFaultLines(root), []);
});

test("a missing viewport measurement cannot pass", async () => {
  const results = await checkSite({
    pages: ["/"], widths: [320, 1440], onResult() {},
    inspect: async () => [{ findings: [], measured: {} }],
  });
  assert.equal(results[0]?.error, undefined);
  assert.ok(results[1]?.error);
});

test("a nested site cannot stand in for the app or an earlier scan", () => {
  const app = { id: "studio", directory: "Studio" };
  const site = { id: "library", directory: "Studio/library" };
  const web = { ...app, roots: ["src"] };
  const library = { ...site, directory: app.directory, roots: ["library/web"] };
  const coverage = (apps: typeof web[], previous: string[] = []) =>
    checkCoverage(apps, [app, site], ["Studio"], [], previous).problems.join("\n");
  assert.equal(coverage([web, library]), "");
  assert.match(coverage([library]), /studio .*own source/);
  assert.match(coverage([library]), /Studio installs/);
  assert.match(coverage([web]), /library .*own source/);
  assert.match(coverage([web, library], ["partner"]), /partner was scanned previously/);
  const exempt = { ...site, reason: "Offline assets only." };
  assert.deepEqual(checkCoverage([web], [app, site], [], [exempt], [site.id]).problems, []);
  assert.match(checkCoverage([web, library], [app, site], [], [exempt], []).problems.join(), /both scanned and excluded/);
});

test("one app keeps the source and identity of every module", () => {
  const app = { id: "editor", name: "Editor", directory: "Editor", roots: ["src"], modules: { gallery: ["gallery/ui", "gallery/index.html"] } };
  const previous = surfaceIds([app]);
  const combined = { ...app, roots: appRoots(app) };
  assert.deepEqual(previous, ["editor", "gallery"]);
  assert.deepEqual(combined.roots, ["src", "gallery/ui", "gallery/index.html"]);
  assert.deepEqual(checkCoverage([combined], [], [], [], previous).problems, []);
  assert.match(checkCoverage([{ ...app, modules: {} }], [], [], [], previous).problems.join(), /gallery was scanned previously/);
  for (const gallery of [[], ["src"], ["../outside"]]) assert.throws(() => appRoots({ ...app, modules: { gallery } }));
});

test("shared source roots extend a package without replacing its own scope", () => {
  const site = { id: "site", name: "Site", directory: "sites/store", roots: ["entry.ts"], source: "package" as const };
  assert.deepEqual(sourceScope({ ...site, sharedRoots: ["common/widgets"] }), ["entry.ts", "../../common/widgets"]);
  assert.deepEqual(sourceScope(site), ["entry.ts"]);
  for (const path of ["/etc", "../other", "sites", "sites/store/extra", "shared/*", "shared/../other"]) {
    assert.throws(() => sourceScope({ ...site, sharedRoots: [path] }));
  }
  assert.throws(() => sourceScope({ ...site, source: "direct", sharedRoots: ["common"] }));
});

test("only a live import of a scanned shared file admits the additional source", () => {
  const check = (source: string) => verifySharedImports(["../common"], new Map([
    ["entry.ts", source],
    ["../common/field.ts", "export class Field {}"],
  ]));
  check('import "../common/field.ts"');
  assert.throws(() => check('import type { Field } from "../common/field.ts"'));
  assert.throws(() => check('const example = `import "../common/field.ts"`'));
  assert.throws(() => check('import "../common/missing.ts"'));
});

test("a focused menu row leaves the ring to its menu", () => {
  const css = readFileSync("ds1/2-core/styles/ds-button-host.css", "utf8");
  assert.match(css, /:host\(\[control="host"\]:is\(\[role="option"\], \[role\^="menuitem"\]\):focus-visible\) \{\s*outline: none !important;/);
});

test("an avatar in a hidden element hides its picture too", () => {
  const css = readFileSync("ds1/2-core/styles/ds-avatar.css", "utf8");
  assert.match(css, /img\[data-visible\] \{\s*visibility: inherit;/);
  assert.doesNotMatch(css, /visibility: visible/);
});
