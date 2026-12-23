import type { Finding } from './constraints';
import { sheetsOf } from './field-focus';
import { longestTransition } from '../motion';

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

const topLevel = (value: string) => value.split(/,(?![^(]*\))/).map(part => part.trim());

export function timingFaults(transition: string, animation: string): string[] {
  const faults: string[] = [];
  for (const part of topLevel(transition)) {
    const [, amount, unit] = /(?<![\w.-])((?:\d*\.)?\d+)(m?s)\b/.exec(part) ?? [];
    const time = Number(amount ?? 0) * (unit === 's' ? 1000 : 1);
    if (time > longestTransition) faults.push(`takes ${time}ms; keep a transition within ${longestTransition}ms`);
  }
  if ([...topLevel(transition), ...topLevel(animation)].some(part => /(?<![\w-])ease-in(?!-)/.test(part))) faults.push('starts slowly with ease-in; use var(--ds-curve-out)');
  return faults;
}

export const fromNothing = (transform: string, scale: string) => /\bscale(?:3d)?\(\s*0\s*[,)]/.test(transform) || /^0(?:\s|$)/.test(scale.trim());

type Moving = { label: string; properties: string[]; faults: string[] };

const isKeyframes = (rule: CSSRule): rule is CSSKeyframesRule =>
  'name' in rule && 'cssRules' in rule && 'keyText' in ((rule as CSSKeyframesRule).cssRules[0] ?? {});

function moving(root: ParentNode): Moving[] {
  const found: Moving[] = [];
  const walk = (list: CSSRuleList) => {
    for (const rule of Array.from(list)) {
      if (isKeyframes(rule)) {
        const frames = Array.from(rule.cssRules) as CSSKeyframeRule[];
        const grown = frames.some(({ style }) => fromNothing(style.getPropertyValue('transform'), style.getPropertyValue('scale')));
        found.push({ label: `@keyframes ${rule.name}`, properties: frames.flatMap(frame => Array.from(frame.style)), faults: grown ? ['scales from nothing; start at 0.95 or more and fade in'] : [] });
        continue;
      }
      if ('selectorText' in rule) {
        const style = (rule as CSSStyleRule).style;
        const shorthand = style.getPropertyValue('transition');
        const properties = style.transitionProperty ? style.transitionProperty.split(',') : shorthand ? transitioned(shorthand) : [];
        const timing = (name: string) => style.getPropertyValue(name) || `${style.getPropertyValue(`${name}-duration`)} ${style.getPropertyValue(`${name}-timing-function`)}`;
        const faults = timingFaults(timing('transition'), timing('animation'));
        if (properties.length || faults.length) found.push({ label: (rule as CSSStyleRule).selectorText, properties, faults });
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

const hostOf = (root: ParentNode) => 'documentElement' in root ? (root as Document).documentElement : root as Element;

export const inspectTiming = (root: ParentNode): Finding[] =>
  moving(root).flatMap(({ label, faults }) => faults.map(fault => ({ element: hostOf(root), message: `${label} ${fault}.` })));

export function inspectMotion(root: ParentNode): Finding[] {
  const host = hostOf(root);
  return moving(root).flatMap(({ label, properties }) => {
    const heavy = heavyMotion(properties);
    return heavy.length ? [{ element: host, message: `${label} animates ${heavy.join(', ')}. Move it with transform and fade it with opacity instead.` }] : [];
  });
}
