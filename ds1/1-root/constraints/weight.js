export const regularWeight = 400;
export const weightMessage = 'Use Regular (' + regularWeight + ') or heavier for text.';

export function lightWeight(weight, variations = '') {
  const axis = /["']wght["']\s*([+-]?[\d.]+)/.exec(variations);
  const value = Number(axis?.[1] ?? weight);
  return (value > 0 && value < regularWeight) || /^(?:lighter|hairline|thin|(?:extra|ultra)?light)$/i.test(weight);
}

export function weightToken(name) {
  return /^--ds-(?:type-weight-[\w-]+|[\w-]+-weight)$/.test(name);
}

export function lightFace(family = '') {
  const first = family.replace(/^\s*["']?Inter Arrows["']?\s*,\s*/i, '').split(',')[0];
  return /(?:^|[\s"'-])(?:hairline|thin|(?:extra[ -]?|ultra[ -]?)?light)(?:[ -]?italic)?(?:["']|$)/i.test(first.trim());
}
