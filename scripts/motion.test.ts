import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { onGrid, ownMotion, sizesOffGrid } from "../ds1/check/drawing.js";
import { fromNothing, timingFaults } from "../ds1/1-root/constraints/motion";
import { KEPT_WITH_REDUCED_MOTION, longestTransition, motion } from "../ds1/1-root/motion";
import { motionSwift } from "./native-tokens";

const source = new URL("../ds1/", import.meta.url);
const own = /^extensions\/(?:flair|viskit)\/|^1-root\/motion\.css$|\.json$/;

test("the motion tokens in CSS are the ones in motion.ts, and only fades last with reduced motion", () => {
  const [full, reduced] = readFileSync(new URL("1-root/motion.css", source), "utf8").split("@media (prefers-reduced-motion: reduce)");
  const read = (css: string, kind: string) => Object.fromEntries([...css.matchAll(new RegExp(`--ds-${kind}-([\\w-]+): ([^;]+);`, "g"))].map(([, name, value]) => [name, value]));
  assert.deepEqual(read(full, "time"), Object.fromEntries(Object.entries(motion.time).map(([name, ms]) => [name, `${ms}ms`])));
  assert.deepEqual(read(full, "curve"), { ...motion.curve });
  const still = Object.keys(motion.time).filter(name => !(KEPT_WITH_REDUCED_MOTION as readonly string[]).includes(name));
  assert.deepEqual(read(reduced, "time"), Object.fromEntries(still.map(name => [name, "0ms"])));
  assert.ok(Math.max(...Object.values(motion.time)) <= longestTransition);
  for (const name of Object.keys(motion.time)) assert.match(motionSwift(), new RegExp(`static let ${name}\\b`));
});

test("Design system 1 takes every time and curve from its tokens", () => {
  const files = execFileSync("git", ["ls-files"], { cwd: source, encoding: "utf8" }).split("\n").filter(path => /\.(?:css|ts)$/.test(path) && !own.test(path));
  assert.ok(files.length > 100);
  for (const path of files) assert.deepEqual(ownMotion(readFileSync(new URL(path, source), "utf8")), [], `${path} sets its own motion; use --ds-time-* and --ds-curve-*`);
});

test("own motion is counted once per moving property", () => {
  for (const [css, count] of [
    ["a { transition: transform 200ms ease, opacity .2s; }", 2],
    ["a { transition: transform var(--ds-time-move) cubic-bezier(0, 0, 1, 1) }", 1],
    ["a { animation: in 0.3s both }", 1],
    ["a { transition-duration: 90ms }", 1],
    ["a { transition: opacity var(--ds-time-fade) ease-in }", 1],
    ["node.animate(frames, { duration: 180 })", 1],
    ["a { transition: transform var(--ds-time-move, 200ms) var(--ds-curve-out, cubic-bezier(0.23, 1, 0.32, 1)) }", 0],
    ["a { animation: spin 720ms linear infinite; transition: none }", 0],
    ["a { transition: opacity 0s, visibility 0ms }", 0],
    ["a { transition: opacity var(--ds-time-fade) ease-in-out }", 0],
  ] as const) assert.equal(ownMotion(css).length, count, css);
});

test("sizes stand on squares, half squares or the sixteen", () => {
  for (const px of [0, 1, -1, 3, 4, 10, 16, 19, 20, 60, 79, 320]) assert.ok(onGrid(px), String(px));
  for (const px of [2, 5, 8, 12, 14, 15, 18, 24, 32, 36]) assert.ok(!onGrid(px), String(px));
  assert.deepEqual(sizesOffGrid("a { width: 32px; padding: 4px 12px; margin-inline-start: calc(-5px * var(--ds-sf)); top: 7.5px }"), [32, 12, -5, 7.5]);
  assert.deepEqual(sizesOffGrid("@media (max-width: 767px) { a { border-top: 2px solid; font-size: 13px; --own-width: 33px; gap: var(--w-12px); height: 40px } }"), []);
});

test("the page inspector names long transitions, slow starts and growth from nothing", () => {
  assert.deepEqual(timingFaults("opacity 400ms ease", ""), []);
  assert.deepEqual(timingFaults("transform var(--ds-time-enter) var(--ds-curve-panel)", "in 900ms ease-out"), []);
  assert.match(timingFaults("color 0.1s, transform .6s ease", "")[0]!, /takes 600ms/);
  assert.match(timingFaults("", "in 200ms ease-in")[0]!, /ease-in/);
  assert.ok(fromNothing("translateX(4px) scale(0)", "") && fromNothing("", "0"));
  assert.ok(!fromNothing("scale(0.95)", "") && !fromNothing("scaleX(0)", "0.9"));
});
