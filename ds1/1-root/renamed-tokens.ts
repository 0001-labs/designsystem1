import { LIBRARY_TOKENS } from "./library-tokens";

export const RENAMED_TOKENS = {
  "--sf": "--ds-sf",
  "--ds-prose-h2-size": "--ds-text-h2-size",
  "--ds-prose-h2-tracking": "--ds-text-h2-tracking",
  "--ds-prose-h3-size": "--ds-text-h3-size",
  "--01": "--ds-01",
  "--025": "--ds-025",
  "--05": "--ds-05",
  "--08": "--ds-08",
  "--1": "--ds-1",
  "--2": "--ds-2",
  "--3": "--ds-3",
  "--4": "--ds-4",
  "--8": "--ds-8",
  "--12": "--ds-12",
  "--20": "--ds-20",
  "--tenth": "--ds-01",
  "--quarter": "--ds-025",
  "--half": "--ds-05",
  "--eight-tenth": "--ds-08",
  "--unit": "--ds-1",
  "--double": "--ds-2",
  "--triple": "--ds-3",
  "--quad": "--ds-4",
  "--oct": "--ds-8",
  "--dozen": "--ds-12",
  "--twenty": "--ds-20",
  "--white": "--ds-white",
  "--black": "--ds-black",
  "--slate": "--ds-slate",
  "--base-slate": "--ds-slate",
  "--slate-light": "--ds-slate-light",
  "--slate-dark": "--ds-slate-dark",
  "--light-grey": "--ds-light-grey",
  "--base-light-grey": "--ds-light-grey",
  "--base-darker-grey": "--ds-grey",
  "--stealth": "--ds-stealth",
  "--tuned-red": "--ds-tuned-red",
  "--pink": "--ds-pink",
  "--sharp-blue": "--ds-sharp-blue",
  "--zenith-blue": "--ds-zenith-blue",
  "--every-green": "--ds-every-green",
  "--apple-green": "--ds-apple-green",
  "--chartreuse-green": "--ds-chartreuse-green",
  "--yellow": "--ds-yellow",
  "--orange": "--ds-orange",
  "--accent-color": "--ds-accent-color",
  "--grid-color": "--ds-grid-color",
  "--grid-color-light": "--ds-grid-color-light",
  "--grid-color-dark": "--ds-grid-color-dark",
  "--type-size-default": "--ds-type-size-default",
  "--type-size-small": "--ds-type-size-small",
  "--type-size-heading": "--ds-type-size-heading",
  "--type-lineheight-default": "--ds-type-lineheight-default",
  "--type-letterspacing-default": "--ds-type-letterspacing-default",
  "--type-weight-default": "--ds-type-weight-default",
  "--type-weight-bold": "--ds-type-weight-bold",
  "--type-weight-product": "--ds-type-weight-bold",
  "--type-weight-heading": "--ds-type-weight-bold",
  "--type-size-japanese-default": "--ds-type-size-japanese-default",
  "--type-size-japanese-heading": "--ds-type-size-japanese-heading",
  "--type-lineheight-japanese-default": "--ds-type-lineheight-japanese-default",
  "--type-size-book": "--ds-type-size-book",
  "--type-weight-book": "--ds-type-weight-book",
  "--type-lineheight-book": "--ds-type-lineheight-book",
  "--typeface-regular": "--ds-typeface-regular",
  "--typeface-medium": "--ds-typeface-medium",
  "--typeface-compressed": "--ds-typeface-compressed",
  "--typeface-mono": "--ds-typeface-mono",
  "--typeface-canon": "--ds-typeface-canon",
  "--typeface-regular-jp": "--ds-typeface-regular-jp",
  "--typeface-regular-zh-hans": "--ds-typeface-regular-zh-hans",
  "--typeface-regular-zh-hant": "--ds-typeface-regular-zh-hant",
  "--typeface-regular-zh": "--ds-typeface-regular-zh",
  "--home-layout": "--ds-home-layout",
  "--home-layout-areas": "--ds-home-layout-areas",
  "--app-layout": "--ds-app-layout",
  "--app-layout-areas": "--ds-app-layout-areas",
  "--settings-layout": "--ds-settings-layout",
  "--settings-layout-areas": "--ds-settings-layout-areas",
  "--outline-stroke": "--ds-outline-stroke",
  "--outline-stroke-mobile": "--ds-outline-stroke-mobile",
  "--item-width": "--ds-item-width",
  "--item-height": "--ds-item-height",
  "--margin-correction": "--ds-margin-correction",
  "--column-width": "--ds-column-width",
  "--column-header-height": "--ds-column-header-height",
  "--column-header-width": "--ds-column-header-width",
  "--background": "--ds-background",
  "--dialog-background": "--ds-background",
  "--button-background-color-primary": "--ds-button-background-color-primary",
  "--button-background-color-secondary": "--ds-button-background-color-secondary",
  "--button-text-color": "--ds-button-text-color",
  "--button-text-color-on-light": "--ds-button-text-color-on-accent",
  "--button-text-color-secondary": "--ds-button-text-color-secondary",
  "--text-color": "--ds-text-color",
  "--text-color-dimmed": "--ds-text-color-dimmed",
  "--icon-background": "--ds-icon-background",
  "--icon-color": "--ds-icon-tint",
} as const satisfies Record<`--${string}`, `--ds-${string}`>;

export const PALETTE_PREFIX = "--ds-palette-";

const DESIGN = new Set<string>(LIBRARY_TOKENS.map(([, token]) => token));
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const numeric = (name: string) => /^--\d/.test(name);
const names = Object.keys(RENAMED_TOKENS).sort((a, b) => b.length - a.length);
const word = new RegExp(`(?<![\\w-])(${names.filter((name) => !numeric(name)).map(escape).join("|")})(?![\\w-])`, "g");
const digits = new RegExp(`(var\\(\\s*|(?:^|[{;\\s(,"'\`])\\s*)(${names.filter(numeric).map(escape).join("|")})(?![\\w-])(?=\\s*[:),])`, "gm");
const palette = /(?<![\w-])--one-((?!\$\{string\})(?:\$\{)?[a-z0-9][\w-]*)/g;

export function renameTokens(text: string): string {
  return text
    .replace(word, (name) => RENAMED_TOKENS[name as keyof typeof RENAMED_TOKENS])
    .replace(digits, (_all, lead: string, name: string) => lead + RENAMED_TOKENS[name as keyof typeof RENAMED_TOKENS])
    .replace(palette, (all, rest: string) => (DESIGN.has(all) ? all : PALETTE_PREFIX + rest))
    .replace(/var\(\s*(--ds-[\w-]+)\s*,\s*var\(\s*\1\s*(,[^()]*)?\)\s*\)/g, "var($1$2)")
    .replace(/^[ \t]*(--ds-[\w-]+)\s*:\s*var\(\s*\1\s*(,[^;]*)?\)\s*;?[ \t]*\n/gm, "")
    .replace(/(?<![\w-])(--ds-[\w-]+)\s*:\s*var\(\s*\1\s*(?:,[^;{}'"`]*)?\)\s*(?:;\s*|(?=[}'"`]))/g, "")
    .replace(/(['"])(--ds-[\w-]+)\1(\s*:\s*)('[^'\n]*'|"[^"\n]*")\s*,\s*\1\2\1\s*:\s*\4/g, "$1$2$1$3$4")
    .replace(/(?<![\w-])(--ds-[\w-]+)(\s*:\s*)([^;{}\n]+);\s*\1\s*:\s*\3\s*;/g, "$1$2$3;")
    .replace(/^([^\n]*--ds-[^\n]*\n)\1+/gm, "$1");
}

export function oldTokens(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.matchAll(word)) found.add(match[1]!);
  for (const match of text.matchAll(digits)) found.add(match[2]!);
  for (const match of text.matchAll(palette)) if (!DESIGN.has(match[0])) found.add(match[0]);
  return [...found];
}
