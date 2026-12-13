import type { Finding } from './constraints';
import { sheetsOf } from './field-focus';

const MOVES = new Set(['transform', 'translate', 'scale', 'rotate', 'opacity', 'none', 'display', 'overlay', 'visibility', 'content-visibility', 'initial', 'unset', 'revert', 'revert-layer']);
const TIME = /^-?[\d.]+m?s$/;
const EASING = /^(?:ease(?:-in|-out|-in-out)?|linear|step-start|step-end|cubic-bezier\(.*\)|steps\(.*\)|linear\(.*\)|allow-discrete|normal|initial|inherit|unset|revert|var\(.*\))$/;

export function heavyMotion(properties: string[]): string[] {
  return [...new Set(properties.map(property => property.trim().toLowerCase()).filter(property => property && !MOVES.has(property)))];
}

export function transitioned(shorthand: string): string[] {
  if (MOVES.has(shorthand.trim().toLowerCase())) return [];
  return shorthand.split(/,(?![^(]*\))/).map(part => part.trim().split(/\s+(?![^(]*\))/).find(word => !TIME.test(word) && !EASING.test(word)) ?? 'all');
}

type Moving = { label: string; properties: string[] };

const isKeyframes = (rule: CSSRule): rule is CSSKeyframesRule =>
  'name' in rule && 'cssRules' in rule && 'keyText' in ((rule as CSSKeyframesRule).cssRules[0] ?? {});

function moving(root: ParentNode): Moving[] {
  const found: Moving[] = [];
  const walk = (list: CSSRuleList) => {
    for (const rule of Array.from(list)) {
      if (isKeyframes(rule)) {
        found.push({ label: `@keyframes ${rule.name}`, properties: (Array.from(rule.cssRules) as CSSKeyframeRule[]).flatMap(frame => Array.from(frame.style)) });
        continue;
      }
      if ('selectorText' in rule) {
        const style = (rule as CSSStyleRule).style;
        const shorthand = style.getPropertyValue('transition');
        const properties = style.transitionProperty ? style.transitionProperty.split(',') : shorthand ? transitioned(shorthand) : [];
        if (properties.length) found.push({ label: (rule as CSSStyleRule).selectorText, properties });
      }
      if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of sheetsOf(root)) {
    try { walk(sheet.cssRules); } catch { continue; }
  }
  return found;
}

export const animatedRules = (root: ParentNode) => moving(root).length;

export function inspectMotion(root: ParentNode): Finding[] {
  const host = 'documentElement' in root ? (root as Document).documentElement : root as Element;
  return moving(root).flatMap(({ label, properties }) => {
    const heavy = heavyMotion(properties);
    return heavy.length ? [{ element: host, message: `${label} animates ${heavy.join(', ')}. Move it with transform and fade it with opacity instead.` }] : [];
  });
}
