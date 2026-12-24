import assert from "node:assert/strict";
import test from "node:test";
import { baseOverrides, baseSheet, TOKENS_END, TOKENS_START, type BaseOverride } from "../shared/base-sheet";
import { foldTokens } from "./base-pull";

const saved = (declarations: string) => `${TOKENS_START}\n:root {\n${declarations}\n}\n${TOKENS_END}\n`;
const read = (declarations: string) => {
  const result = baseOverrides(saved(declarations));
  if ("error" in result) throw new Error(result.error);
  return result.overrides;
};

test("a colour saved under a retired name reaches apps that dropped the palette", () => {
  const overrides = read("  --ds-button-primary-fill: var(--one-hysteric-blue);");
  assert.deepEqual(overrides, [["--ds-button-primary-fill", "var(--ds-palette-hysteric)"]]);
  assert.match(baseSheet(overrides, 1), /--ds-palette-hysteric: light-dark\(#69d8fb, #[0-9a-f]{6}\);\n  --ds-button-primary-fill: var\(--ds-palette-hysteric\);/);
});

test("a colour outside the palette is refused", () => {
  assert.throws(() => read("  --ds-button-primary-fill: var(--ds-palette-nowhere);"), /not a colour in the palette/);
});

test("saved values land where the package declares them", () => {
  const sheets = {
    "component-tokens.css": ":root {\n  --ds-paper: white;\n}\n\n:root:lang(ja) {\n  --ds-paper: ivory;\n}\n",
    "one.css": ":root {\n  --ds-stealth: #554455;\n}\n",
    "motion.css": ":root {\n  --ds-time-fade: 120ms;\n}\n",
  };
  const overrides: BaseOverride[] = [["--ds-paper", "#fff"], ["--ds-stealth", "black"], ["--ds-input-corner-size", "2px"], ["--ds-time-fade", "90ms"]];
  const folded = foldTokens(sheets, overrides);
  assert.equal(folded.sheets["component-tokens.css"], ":root {\n  --ds-paper: #fff;\n  --ds-input-corner-size: 2px;\n}\n\n:root:lang(ja) {\n  --ds-paper: ivory;\n}\n");
  assert.equal(folded.sheets["one.css"], ":root {\n  --ds-stealth: black;\n}\n");
  assert.equal(folded.sheets["motion.css"], sheets["motion.css"]);
  assert.deepEqual(folded.left, ["--ds-time-fade comes from motion.ts"]);
  assert.deepEqual(foldTokens(folded.sheets, overrides).sheets, folded.sheets);
});
