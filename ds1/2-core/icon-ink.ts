const INK = /(fill|stroke)=("|')(#1E1E1E|#2A2A2A|#000000|#000|black)\2/gi;
const PAINT = /(?:fill|stroke)=("|')([^"']+)\1/gi;
const NOT_A_COLOUR = /^(none|currentColor|white|#fff|#ffffff|url\(.*\))$/i;
const INK_VALUE = /^(#1E1E1E|#2A2A2A|#000000|#000|black)$/i;

const themed = new Map<string, string>();

function hasOwnColours(svg: string): boolean {
  for (const [, , value] of svg.matchAll(PAINT)) {
    if (!NOT_A_COLOUR.test(value) && !INK_VALUE.test(value)) return true;
  }
  return false;
}

export function themeIconSvg(svg: string): string {
  const known = themed.get(svg);
  if (known !== undefined) return known;
  const next = hasOwnColours(svg) ? svg : svg.replace(INK, '$1="currentColor"');
  themed.set(svg, next);
  return next;
}
