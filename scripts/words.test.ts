import assert from "node:assert/strict";
import { test } from "node:test";
import type { ReactiveController, ReactiveControllerHost } from "lit";

const kept = new Map<string, string>();
const localStorage = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) };
const define = (name: string, value: unknown) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
define("window", Object.assign(new EventTarget(), { localStorage, location: { pathname: "/", search: "" } }));
define("navigator", { language: "da-DK", languages: ["da-DK", "en-US"] });
define("document", { documentElement: { lang: "en" }, querySelector: () => null, readyState: "complete" });

const { numberFormatter } = await import("../ds1/1-root/formats");
const { followWords, loadLanguages } = await import("../ds1/1-root/words");

test("figures are in the reader's language before and after the words arrive", async () => {
  assert.equal(numberFormatter().format(1234.5), "1.234,5");
  await loadLanguages();
  assert.equal(numberFormatter().format(1234.5), "1.234,5");
});

test("an element reads the words again when they changed while it was off the page", async () => {
  const { setLanguage } = await loadLanguages();
  let element!: ReactiveController;
  let drawn = 0;
  followWords({ addController: controller => { element = controller; }, requestUpdate: () => { drawn++; } } as ReactiveControllerHost);
  element.hostConnected?.();
  setLanguage("ja");
  assert.equal(drawn, 1);
  element.hostDisconnected?.();
  element.hostConnected?.();
  assert.equal(drawn, 1);
  element.hostDisconnected?.();
  setLanguage("da");
  assert.equal(drawn, 1);
  element.hostConnected?.();
  assert.equal(drawn, 2);
});

test("with two copies of the library on the page the last language chosen counts", async () => {
  const first = await loadLanguages();
  const second: typeof first = await import(`../ds1/1-root/current-language.ts?${"second"}`);
  assert.equal(numberFormatter().format(1234.5), "1.234,5");
  second.setLanguage("ja");
  assert.equal(numberFormatter().format(1234.5), "1,234.5");
  first.setLanguage("da");
  assert.equal(numberFormatter().format(1234.5), "1.234,5");
});

test("a component's own words arrive beside the shared ones, also when it loads later", async () => {
  const { addWords } = await import("../ds1/1-root/word-files");
  const { loadSharedWords, setLanguage, translate } = await loadLanguages();
  setLanguage("da");
  await loadSharedWords();
  assert.equal(translate("Save"), "Gem");
  assert.equal(translate("Delete rows"), "Delete rows");
  const { SHEET_WORDS } = await import("../ds1/3-unit/sheet/words");
  addWords(SHEET_WORDS);
  await loadSharedWords();
  assert.equal(translate("Delete rows"), "Slet rækker");
  assert.equal(translate("Save"), "Gem");
});
