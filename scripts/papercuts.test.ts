import assert from "node:assert/strict";
import test from "node:test";
import { checkSite, findSitePages } from "../ds1/1-root/constraints/constraint-site";
import { heavyMotion, transitioned } from "../ds1/1-root/constraints/motion";
import { menuPointer } from "../ds1/1-root/menu-hover";
import { formatNumberValue, wholePlaces } from "../ds1/2-core/number-expression";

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

test("a missing viewport measurement cannot pass", async () => {
  const results = await checkSite({
    pages: ["/"], widths: [320, 1440], onResult() {},
    inspect: async () => [{ findings: [], measured: {} }],
  });
  assert.equal(results[0]?.error, undefined);
  assert.ok(results[1]?.error);
});
