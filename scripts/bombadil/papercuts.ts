import { always, eventually, now, actions } from "@antithesishq/bombadil";
import { extract, weighted, type ActionTemplate } from "@antithesishq/bombadil/browser";
import { clicks, inputs, scroll } from "@antithesishq/bombadil/browser/defaults/actions";

export * from "./properties.ts";
export { noUncaughtExceptions, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults/properties";

const KEYS = [27, 9, 13, 32, 37, 38, 39, 40];

const luminance = (colour: string) => {
  const [r, g, b] = (colour.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const cases = extract(state => {
  const document = state.document;
  if (!("ready" in document.body.dataset)) return state.window.performance.now() > 8000 ? ["the papercuts page never finished setting up"] : [];
  const failing: string[] = [];
  const one = (selector: string) => document.querySelector(selector) as (HTMLElement & Record<string, unknown>) | null;
  const inner = (selector: string, part: string) => one(selector)?.shadowRoot?.querySelector(part) as HTMLElement | null;
  for (const id of ["negative-places", "many-places", "not-a-number"]) {
    if (!(inner(`#${id}`, "input") as HTMLInputElement | null)?.value) failing.push(`ds-number#${id} shows no value`);
  }
  const row = one("#wrapping");
  if (!row || row.offsetHeight < (one("#wrapping span")?.offsetHeight ?? Infinity)) failing.push("an aligned auto row must fit both lines");
  if (inner("#photo", "img")?.getAttribute("referrerpolicy") !== "no-referrer") failing.push("avatar photos must use the supplied referrer policy");
  const filter = inner("#filter", "button");
  const disclosure = inner("#disclosure", "button");
  if (document.body.dataset.wasPressed !== "true" || filter?.getAttribute("aria-pressed") !== "false" || filter.hasAttribute("aria-expanded")) failing.push("a toggle row must report both pressed states without expanding");
  if (disclosure?.getAttribute("aria-expanded") !== "true" || disclosure.hasAttribute("aria-pressed")) failing.push("a disclosure row must report expansion without toggling");
  const lead = inner("#labelled", ".lead");
  const face = inner("#labelled", ".face");
  if (lead && face) {
    const ratio = contrast(state.window.getComputedStyle(lead).color, state.window.getComputedStyle(face).backgroundColor);
    if (ratio < 4.5) failing.push(`ds-number#labelled label has ${ratio.toFixed(2)}:1 contrast on its field`);
  }
  if (document.body.dataset.focusAfterStep !== "true") failing.push("ds-number took back focus after a step and blur");
  if (document.body.dataset.toastFocus !== "true") failing.push("toast messages must return focus on Escape and dismissal and keep hidden controls inert");
  const after = document.body.dataset.focusAfterDismiss;
  if (after !== "after-passing") failing.push(`closing ds-message#passing left focus on ${after || "nothing"}`);
  if (document.body.dataset.sharedLines) failing.push(`words and controls stand on different lines: ${document.body.dataset.sharedLines}`);
  if (document.body.dataset.vetoed) failing.push(`ds-table#vetoed announced "${document.body.dataset.vetoed}" for a move the page refused`);
  if (document.body.dataset.moved !== "Row 1 moved to 2") failing.push(`ds-table#moved announced "${document.body.dataset.moved}" after a move`);
  if (document.body.dataset.sheet) failing.push(`ds-sheet#sheet: ${document.body.dataset.sheet}`);
  if (document.body.dataset.nativeLeft) failing.push(`table#native keeps ${document.body.dataset.nativeLeft} after its column watch stops`);
  if (document.body.dataset.fixedEarly) failing.push("table#native locked its width before a column was resized");
  if (document.body.dataset.overflow !== "320, 1024") failing.push(`expected overflow at 320 and 1024px, found ${document.body.dataset.overflow || "none"}`);
  const scaled = inner("#scaled", ".page");
  const main = inner("#scaled", ".main");
  const nav = inner("#scaled", ".nav");
  if (!scaled || !main?.clientWidth || !nav || scaled.scrollWidth > scaled.clientWidth + 1 || main.getBoundingClientRect().top < nav.getBoundingClientRect().bottom) failing.push("ds-view#scaled does not stack below 30 squares");
  const squares = one("#squares")?.getBoundingClientRect().width ?? 0;
  if (squares > 200) failing.push(`ds-bento#squares is ${squares}px wide in a 200px measure`);
  const themeName = one("#theme")?.shadowRoot?.querySelector("ds-button")?.shadowRoot?.querySelector("button")?.getAttribute("aria-label") ?? "";
  if (one("#theme")?.shadowRoot?.querySelector("ds-button") && !themeName.startsWith("Theme: ")) failing.push(`ds-cycle#theme is named "${themeName}" without saying what it changes`);
  if (document.body.dataset.externalValue !== "9") failing.push("ds-number restored an old value on blur");
  if (document.body.dataset.resetValue !== "5") failing.push("ds-number restored a draft after form reset");
  if (document.body.dataset.steppedValue !== "22") failing.push("ds-number stepped from a stale value");
  if (document.body.dataset.composedValue !== "5") failing.push(`ds-number#composing took ${document.body.dataset.composedValue} from an Enter that only ended an IME word`);
  const fenced = inner("#fenced", "input") as HTMLInputElement | null;
  if (fenced && !fenced.disabled) failing.push("ds-number#fenced stays editable inside a disabled fieldset");
  for (const part of [".week-number", ".event .time"]) {
    const text = inner("#weeks", part);
    if (!text) continue;
    let ground: Element | null = text, fill = "rgba(0, 0, 0, 0)";
    while (ground && /rgba\(.*, 0\)|transparent/.test(fill)) { fill = state.window.getComputedStyle(ground).backgroundColor; ground = ground.parentElement ?? (ground.getRootNode() as ShadowRoot).host ?? null; }
    if (/rgba\(.*, 0\)|transparent/.test(fill)) fill = state.window.getComputedStyle(document.body).backgroundColor;
    const style = state.window.getComputedStyle(text);
    const ink = style.color.replace(/rgba?\(([^)]+)\)/, (_, parts: string) => { const [r, g, b] = parts.split(",").map(Number); const [fr, fg, fb] = (fill.match(/[\d.]+/g) ?? []).map(Number); const a = Number(style.opacity); return `rgb(${r * a + fr * (1 - a)}, ${g * a + fg * (1 - a)}, ${b * a + fb * (1 - a)})`; });
    const ratio = contrast(ink, fill);
    if (ratio < 4.5) failing.push(`ds-calendar#weeks ${part} has ${ratio.toFixed(2)}:1 contrast`);
  }
  const iconic = inner("#iconic", "button");
  if (iconic && iconic.getAttribute("aria-label") !== "Play") failing.push(`ds-button#iconic names its button "${iconic.getAttribute("aria-label")}" instead of its own aria-label`);
  const bannerLink = one("#banner-link");
  const bannerText = inner("#banner", ".ds-notice__text");
  if (bannerLink && bannerText && state.window.getComputedStyle(bannerLink).color !== state.window.getComputedStyle(bannerText).color) failing.push(`a link in ds-message#banner keeps the page's link colour ${state.window.getComputedStyle(bannerLink).color} on the banner's tint`);
  if (!one("#odd-length")?.shadowRoot?.childElementCount) failing.push("ds-calendar#odd-length draws nothing");
  if (!inner("#contents", "nav")) failing.push("ds-table-of-contents#contents draws nothing when its items are null");
  const bento = one("#negative-columns")?.style.getPropertyValue("--ds-bento-columns");
  if (bento && !(Number(bento) > 0)) failing.push(`ds-bento#negative-columns sets --ds-bento-columns: ${bento}`);
  const fill = parseFloat(inner("#backwards", ".range-fill")?.style.width ?? "0");
  if (fill <= 1) failing.push(`ds-range#backwards fills ${fill}px from 8 back to 2`);
  if (one("#split")?.getAttribute("aria-label") !== "View") failing.push("ds-button#split has no group name");
  if (document.body.dataset.disclosure !== "true") failing.push("a native accordion must request each change once and respect a veto");
  const accordion = one("#accordion");
  const details = inner("#accordion", "details") as HTMLDetailsElement | null;
  if (accordion && details && accordion.hasAttribute("open") !== details.open) failing.push("ds-accordion#accordion open attribute disagrees with what is shown");
  const close = inner("#note", "button.ds-notice__dismiss");
  if (close && close.getAttribute("aria-label") !== "Hide note") failing.push(`ds-message#note close button is named "${close.getAttribute("aria-label")}"`);
  const cycle = one("#cycle") as unknown as { getColorName?: (name: string) => string } | null;
  const colour = cycle?.getColorName?.("--ds-sea-green");
  if (colour !== undefined && colour !== "sea green") failing.push(`ds-cycle names --ds-sea-green "${colour}"`);
  if (one("#header")?.isConnected && !one("#header")?.drawer) failing.push("ds-header lost its menu after moving");
  if (one("#carousel")?.isConnected && !one("#carousel")?.drive) failing.push("ds-carousel lost its loop after moving");
  return failing;
});

export const papercuts_stay_fixed = always(now(() => cases.current.length > 0).implies(eventually(() => cases.current.length === 0).within(3, "seconds")));

export const explore = weighted([
  [10, clicks],
  [4, inputs],
  [4, actions((): ActionTemplate[] => KEYS.map(code => ({ PressKey: { code } })))],
  [1, scroll],
]);
