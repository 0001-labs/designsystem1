import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { surfaceCoverage } from "./adoption-coverage";
import { adoptionStudio, loadAppSpecs, scanApp, sourceSites, type AppSpec } from "./component-adoption";

const name = "@0001-labs/design-system-1";
let studio: string;
const write = (path: string, body: unknown) => {
  const file = join(studio, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof body === "string" ? body : JSON.stringify(body));
};
const git = (directory: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: join(studio, directory), stdio: "ignore" });
const commit = (directory: string) => { git(directory, "init", "-q"); git(directory, "add", "-A"); git(directory, "-c", "core.hooksPath=/dev/null", "commit", "-qm", "Source"); };
const ds1 = "Open source/Library";
const component = 'import "../1-root/i18n";\nexport class Button {}\n';
const fonts = '@font-face { src: url("./fonts/GT-America-A.woff2"); }\n:root { --face: "GT-America"; }\n';
const spec: AppSpec = { id: "app", name: "App", directory: "App", roots: ["web"], source: "package" };
const scan = (overrides: Partial<AppSpec> = {}) => scanApp({ ...spec, ...overrides }, studio, join(studio, ds1));
const install = (version: string, files: Record<string, string> = {}) => {
  const folder = `App/node_modules/${name}`;
  write(`${folder}/package.json`, { name, version });
  for (const [file, body] of Object.entries({ "2-core/ds-button.ts": component, "1-root/i18n.ts": "export {};\n", "1-root/component-tokens.css": ":root {}\n", "1-root/fonts.css": ':root { --face: "GT-America", system-ui; }\n', ...files })) write(`${folder}/ds1/${file}`, body);
};

beforeEach(() => {
  studio = realpathSync(mkdtempSync(join(tmpdir(), "adoption-")));
  write(`${ds1}/package.json`, { name, version: "1.0.0" });
  write(`${ds1}/ds1/2-core/ds-button.ts`, component);
  write(`${ds1}/ds1/1-root/i18n.ts`, "export {};\n");
  write(`${ds1}/ds1/1-root/component-tokens.css`, ":root {}\n");
  write(`${ds1}/ds1/1-root/fonts.css`, fonts);
  commit(ds1);
  git(ds1, "tag", "v1.0.0");
  write("App/package.json", { dependencies: { [name]: "1.0.0" } });
  write("App/.gitignore", "node_modules\n");
  write("App/web/index.html", "<ds-button></ds-button>\n");
  write("App/web/main.ts", `import "${name}/DS1/1-root/i18n";\nimport "${name}/ds1/1-root/fonts.css";\n`);
  write("System/parts/sync-1/projects.json", { projects: { app: { path: "App" }, old: { path: "Archive/Old" } } });
  write("System/parts/sync-1/sync.sources.json", { sources: { Library: { external: ds1 } } });
  commit("App");
}, 30_000);
afterEach(() => rmSync(studio, { recursive: true, force: true }));

describe("studio", { timeout: 30_000 }, () => {
  it("is the folder holding the Sync 1 registry", () => {
    expect(adoptionStudio(join(studio, ds1, "scripts"))).toBe(studio);
  });
  it("is reported when there is none", () => {
    rmSync(join(studio, "System"), { recursive: true });
    write("sync.sources.json", { sources: {} });
    expect(() => adoptionStudio(join(studio, ds1))).toThrow("No studio registry");
  });
  it("holds the configuration", () => {
    write("System/server/component-adoption.config.json", { apps: [spec] });
    expect(loadAppSpecs(studio).map(app => app.id)).toEqual(["app"]);
  });
});

describe("roots", { timeout: 30_000 }, () => {
  it("are unavailable when a product's folder is gone", () => {
    expect(scan({ directory: "Other projects/App" })).toMatchObject({ status: "unavailable" });
  });
  it("are named when one of several is gone", () => {
    install("1.0.0");
    expect(scan({ roots: ["web", "src"] })).toMatchObject({ status: "unavailable", error: "Configured source not found: src." });
  });
});

describe("packages", { timeout: 30_000 }, () => {
  it("are verified against the installed release", () => {
    install("1.0.0");
    const app = scan();
    expect(app).toMatchObject({ status: "scanned", packageVersion: "1.0.0" });
    expect(app.snapshotCommit).toMatch(/^[a-f0-9]{40}$/);
    expect(app.cells.button).toMatchObject({ shared: 1, unverified: 0, snapshot: "verified", current: true });
    expect(app.cells["root-languages"]).toMatchObject({ styled: 1, unverified: 0 });
    expect(app.cells["root-fonts"]).toMatchObject({ styled: 1, unverified: 0 });
  });
  it("are verified against the source commit a tarball release tag names", () => {
    const run = (...args: string[]) => execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.com", ...args], { cwd: join(studio, ds1), encoding: "utf8" }).trim();
    const source = run("rev-parse", "HEAD");
    const release = run("commit-tree", "4b825dc642cb6eb9a060e54bf8d69288fbee4904", "-m", "release");
    run("tag", "-f", "-a", "v1.0.0", release, "-m", `${name} 1.0.0`, "-m", `Source commit: ${source}`);
    install("1.0.0");
    expect(scan().cells.button).toMatchObject({ shared: 1, unverified: 0, snapshot: "verified" });
  });
  it("stay verified, not current, when the source moves on", () => {
    install("1.0.0");
    write(`${ds1}/ds1/2-core/ds-button.ts`, component + "export const later = 1;\n");
    expect(scan().cells.button).toMatchObject({ shared: 1, snapshot: "verified", current: false });
  });
  it("need review when the installed files differ from the release", () => {
    install("1.0.0", { "2-core/ds-button.ts": component + "export const edited = 1;\n" });
    expect(scan().cells.button).toMatchObject({ shared: 0, unverified: 1, snapshot: "modified" });
  });
  it("need the version that is declared, and a release tag for it", () => {
    install("1.0.1");
    expect(scan()).toMatchObject({ status: "unavailable", error: "Design system 1 1.0.0 is declared but 1.0.1 is installed." });
    write("App/package.json", { dependencies: { [name]: "^1.0.0" } });
    expect(scan()).toMatchObject({ status: "unavailable", error: "Design system 1 1.0.1 has no release tag to verify against." });
  });
  it("are verified against the canonical source when linked to it", () => {
    write("App/package.json", { dependencies: { [name]: `link:../${ds1}` } });
    mkdirSync(join(studio, "App/node_modules/@0001-labs"), { recursive: true });
    symlinkSync(join(studio, ds1), join(studio, "App/node_modules", name));
    expect(scan()).toMatchObject({ status: "scanned", linked: true, cells: { button: { shared: 1, snapshot: "verified", current: true }, "root-fonts": { styled: 1 } } });
    write(`${ds1}/ds1/2-core/ds-button.ts`, component + "export const uncommitted = 1;\n");
    expect(scan().cells.button).toMatchObject({ shared: 0, unverified: 1, snapshot: "modified" });
  });
  it("are refused when linked anywhere else", () => {
    write("Elsewhere/package.json", { name, version: "1.0.0" });
    mkdirSync(join(studio, "App/node_modules/@0001-labs"), { recursive: true });
    symlinkSync(join(studio, "Elsewhere"), join(studio, "App/node_modules", name));
    expect(scan()).toMatchObject({ status: "unavailable", error: "The linked Design system 1 package is not the canonical source." });
  });
});

describe("coverage", () => {
  beforeEach(() => {
    write("New/package.json", { devDependencies: { [name]: "1.0.0" } });
    write(".gitignore", "App\nOpen source\nClients\n");
    write("Clients/Shop/package.json", { dependencies: { [name]: "1.0.0" } });
    commit("Clients/Shop");
    commit("");
  });
  it("names every consumer and project left out", () => {
    const { problems } = surfaceCoverage(studio, [], []);
    expect(problems).toEqual([
      "app (App) is a registered project that is neither scanned nor excluded.",
      "Clients/Shop installs Design system 1 and is neither scanned nor excluded.",
      "New installs Design system 1 and is neither scanned nor excluded.",
    ]);
  });
  it("lists exclusions and archived products as exceptions", () => {
    const excluded = [{ id: "new", directory: "New", reason: "Not a product." }];
    expect(surfaceCoverage(studio, [spec, { id: "shop", directory: "Clients/Shop" }], excluded)).toEqual({
      problems: [],
      exceptions: [...excluded, { id: "old", directory: "Archive/Old", reason: "Archived product." }],
    });
  });
  it("refuses exclusions that are stale or scanned", () => {
    const excluded = [{ id: "gone", directory: "Gone", reason: "Retired." }, { id: "app", directory: "App", reason: "Twice." }];
    expect(surfaceCoverage(studio, [spec], excluded).problems).toEqual(expect.arrayContaining(["The excluded gone (Gone) does not exist.", "app (App) is both scanned and excluded."]));
  });
});

describe("markup", () => {
  const tags = (source: string) => sourceSites("view.ts", source).map(site => site.tag + (site.nativeStyle ? `.${site.nativeStyle}` : ""));
  it("reads a class after an interpolated attribute", () => {
    expect(tags('html`<button @click=${go} class="ds-button">Go</button>`;')).toEqual(["button.ds-button"]);
  });
  it("reads a class given as an interpolated string", () => {
    expect(tags('html`<button type="button" class=${"ds-button"}>Go</button>`;')).toEqual(["button.ds-button"]);
  });
  it("places a nested template inside the element around it", () => {
    expect(tags('html`<ds-button control="slotted">${html`<button>Go</button>`}</ds-button>`;')).toEqual(["ds-button"]);
  });
  it("places a template handed to a wrapper inside the wrapper's element", () => {
    expect(tags('function wrap(control) { return html`<ds-overlay>${control}</ds-overlay>`; }\nwrap(html`<dialog>Hi</dialog>`);')).toEqual(["ds-overlay"]);
  });
});
