import { PALETTE_PREFIX } from './renamed-tokens';
export const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof steps)[number];

export interface Family {
  name: string;
  core: Step;
  tones: Partial<Record<Step, string>>;
  pastel?: Step;
  dusk?: number;
  wada?: string;
}

export const families: Family[] = [
  { name: 'Spinel', core: 400, tones: { 400: '#e36a86' }, wada: 'Spinel Red' },
  { name: 'Tuned', core: 400, tones: { 400: '#ff5f5f', 500: '#ff4438', 600: '#de0331', 700: '#c50124' } },
  { name: 'Salmon', core: 400, tones: { 400: '#e57963' }, wada: 'Grenadine Pink' },
  { name: 'Apricot', core: 400, tones: { 400: '#e88550' }, wada: 'Apricot Orange' },
  { name: 'Orange', core: 400, tones: { 300: '#fde70c', 400: '#fec20d' }, dusk: 62 },
  { name: 'Sand', core: 300, tones: { 300: '#dbc88f', 500: '#b69e55' }, dusk: 75 },
  { name: 'Evergreen', core: 500, tones: { 500: '#979441' } },
  { name: 'Yellow', core: 300, tones: { 300: '#eaff00' } },
  { name: 'Chartreuse', core: 300, tones: { 50: '#f2ffcf', 300: '#ccff4d' }, pastel: 50 },
  { name: 'Apple', core: 300, tones: { 300: '#99ff73' } },
  { name: 'Viridian', core: 600, tones: { 600: '#00885c' }, wada: 'Dull Viridian Green' },
  { name: 'Metal', core: 700, tones: { 700: '#026d5b' } },
  { name: 'Peacock', core: 600, tones: { 600: '#00878a' }, wada: 'Peacock Blue' },
  { name: 'Hysteric', core: 300, tones: { 300: '#69d8fb' } },
  { name: 'Winning', core: 500, tones: { 500: '#0275fa' } },
  { name: 'Sharp', core: 500, tones: { 200: '#ccccff', 500: '#594dff' }, pastel: 200 },
  { name: 'Lobelia', core: 700, tones: { 700: '#58478c' }, wada: 'Blue Violet' },
  { name: 'Aconite', core: 600, tones: { 600: '#956195' }, wada: 'Aconite Violet' },
  { name: 'Pink', core: 300, tones: { 300: '#f5aad1', 500: '#e63aaf' } },
  { name: 'Egg', core: 50, tones: { 50: '#f9f6ef' } },
  { name: 'Slate', core: 900, tones: { 200: '#e8e8e8', 500: '#797979', 700: '#3c3c3c', 900: '#1e1e1e' } },
  { name: 'Stealth', core: 700, tones: { 700: '#554455' } },
];

export const inks: [string, string][] = [['White', '#ffffff'], ['Ink', '#2c2c2b'], ['Black', '#2a2a2a']];

export const named: [string, string][] = [...families.map((family): [string, string] => [family.name, family.tones[family.core]!]), ...inks];

export const renamed: Record<string, [family: string, step?: Step | 'pastel']> = {
  'Tuned red': ['Tuned'], 'Signal red': ['Tuned', 500], 'Red for blood': ['Tuned', 600], 'Dark red variant': ['Tuned', 700],
  'Drip yellow': ['Orange', 300], 'Old gold': ['Sand', 500], 'Every green': ['Evergreen'], 'Apple green': ['Apple'],
  'Metal green': ['Metal'], 'Hysteric blue': ['Hysteric'], 'Winning blue': ['Winning'], 'Sharp blue': ['Sharp'],
  Purple: ['Pink', 500], 'Zenith blue': ['Sharp', 'pastel'], 'Comfortable green': ['Chartreuse', 'pastel'],
  'Light grey': ['Slate', 200], 'Slate light': ['Slate', 200], 'Darker grey': ['Slate', 500], 'Slate dark': ['Slate', 700],
};

type Hsl = [number, number, number];
type Oklch = [number, number, number];

export function toHsl(hex: string): Hsl {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b); const min = Math.min(r, g, b); const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min; const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

export function toHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export const isInk = ([, s, l]: Hsl): boolean => s < 0.15 || l > 0.95;

export function dark(hex: string): string {
  const [h, s, l] = toHsl(hex);
  if (isInk([h, s, l])) return toHex(h, s, 0.12 + (1 - l) * 0.76);
  return toHex(h, l > 0.414 ? s * 0.49 : s, 0.414);
}
export function pastel(hex: string): string { const [h, s] = toHsl(hex); return toHex(h, s, 0.9); }
export function dim(hex: string): string { const [h, s] = toHsl(hex); return toHex(h, s * 0.49, 0.2); }

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function toOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map(i => linear(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, bb), (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360];
}

function oklchRgb(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos(H * Math.PI / 180); const b = C * Math.sin(H * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

export function fromOklch(L: number, C: number, H: number): string {
  const inGamut = (c: number) => oklchRgb(L, c, H).every(v => v >= 0 && v <= 1);
  let chroma = C;
  if (!inGamut(chroma)) {
    let low = 0;
    for (let i = 0; i < 24; i++) { const mid = (low + chroma) / 2; if (inGamut(mid)) low = mid; else chroma = mid; }
    chroma = low;
  }
  return '#' + oklchRgb(L, chroma, H).map(v => Math.round(Math.min(1, Math.max(0, gamma(v))) * 255).toString(16).padStart(2, '0')).join('');
}

const ladder: Record<Step | 0 | 1000, number> = { 0: 1, 50: 0.975, 100: 0.95, 200: 0.905, 300: 0.84, 400: 0.76, 500: 0.69, 600: 0.61, 700: 0.53, 800: 0.455, 900: 0.4, 950: 0.275, 1000: 0.18 };

const envelope = (L: number) => (L > 0.58 ? ((1 - L) / 0.42) ** 1.3 : L / 0.58);

export function scale(family: Family): Record<Step, string> {
  const pins = steps.filter(step => family.tones[step]).map(step => ({ step, lch: toOklch(family.tones[step]!) }));
  pins.forEach((pin, i) => { const lighter = pins[i - 1]; if (lighter && pin.lch[0] >= lighter.lch[0]) throw new Error(`${family.name} ${pin.step} is not darker than ${lighter.step}`); });
  const first = pins[0]!;
  const cap = Math.max(...pins.map(pin => pin.lch[1]));
  const turn = (from: number, to: number, t: number) => from + ((((to - from) % 360) + 540) % 360 - 180) * t;
  const tone = (step: Step): string => {
    const pinned = family.tones[step];
    if (pinned) return pinned;
    const above = [...pins].reverse().find(pin => pin.step < step);
    const below = pins.find(pin => pin.step > step);
    if (above && below) {
      const t = (ladder[step] - ladder[above.step]) / (ladder[below.step] - ladder[above.step]);
      return fromOklch(above.lch[0] + t * (below.lch[0] - above.lch[0]), above.lch[1] + t * (below.lch[1] - above.lch[1]), turn(above.lch[2], below.lch[2], t));
    }
    const pin = above ?? first;
    const end = above ? 1000 : 0;
    const t = (ladder[step] - ladder[pin.step]) / (ladder[end] - ladder[pin.step]);
    const L = pin.lch[0] + t * (ladder[end] - pin.lch[0]);
    const C = Math.min(cap, pin.lch[1] * envelope(L) / envelope(pin.lch[0]));
    return fromOklch(L, C, above && family.dusk !== undefined ? turn(pin.lch[2], family.dusk, t) : pin.lch[2]);
  };
  return Object.fromEntries(steps.map(step => [step, tone(step)])) as Record<Step, string>;
}

export const tokenName = (name: string): string => PALETTE_PREFIX + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export interface PaletteColour {
  name: string; token: string; hex: string; dark: string; ink: boolean;
  pastelName: string; pastel: string; dim: string; hsl: Hsl;
  scale?: Record<Step, string>; core?: Step; wada?: string;
}

export function palette(): PaletteColour[] {
  const colour = (name: string, hex: string, family?: Family): PaletteColour => {
    const hsl = toHsl(hex);
    const tones = family && scale(family);
    return {
      name, hex, hsl, token: tokenName(name), dark: dark(hex), ink: isInk(hsl),
      pastelName: `${name} pastel`, pastel: family?.pastel ? tones![family.pastel] : pastel(hex), dim: dim(hex),
      scale: tones, core: family?.core, wada: family?.wada,
    };
  };
  return [...families.map(family => colour(family.name, family.tones[family.core]!, family)), ...inks.map(([name, hex]) => colour(name, hex))];
}

function bridge(): string[] {
  const byName = new Map(palette().map(c => [c.name, c]));
  return Object.entries(renamed).flatMap(([old, [name, step]]) => {
    const target = byName.get(name)!;
    const token = tokenName(old);
    if (step === 'pastel') return [`  ${token}: var(${target.token}-pastel);`];
    if (step === undefined) return [`  ${token}: var(${target.token});`, ...(target.ink ? [] : [`  ${token}-pastel: var(${target.token}-pastel);`])];
    const hex = target.scale![step];
    const ink = isInk(toHsl(hex));
    return [`  ${token}: light-dark(${hex}, ${dark(hex)});`, ...(ink ? [] : [`  ${token}-pastel: light-dark(${pastel(hex)}, ${dim(hex)});`])];
  });
}

export function paletteCss(): string {
  const lines: string[] = [];
  for (const c of palette()) {
    lines.push(`  ${c.token}: light-dark(${c.hex}, ${c.dark});`);
    if (!c.ink) lines.push(`  ${c.token}-pastel: light-dark(${c.pastel}, ${c.dim});`);
    for (const step of c.scale ? steps : []) lines.push(`  ${c.token}-${step}: ${c.scale![step]};`);
  }
  return lines.join('\n');
}

export function paletteSheet(): string {
  return [':root {', paletteCss(), '', bridge().join('\n'), '}', ''].join('\n');
}
