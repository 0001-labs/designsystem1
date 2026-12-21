import { lightFace, lightWeight, weightMessage, weightToken } from '../1-root/constraints/weight.js';
import { numberingProblems, numberingSource } from './numbering.js';

export { numberingSource as typographySource };

const declarations = /@font-face\s*\{(?:[^{}]|\{[^{}]*\})*\}|\/\*[\s\S]*?\*\/|(?:\b(font-?weight|font-?family|font-?variation-?settings|font)|(--[\w-]+))["']?\s*[:=](?!=)\s*([^;\n}<>]+)/gi;
const thin = /^(?:["'{\s]*)([0-9]+(?:\.[0-9]+)?|lighter|hairline|thin|(?:extra|ultra)?light)(?![\w.%])/i;

function afterMetric(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(' || text[i] === '{') depth++;
    if (text[i] === ')' || text[i] === '}') depth--;
    if (!depth && /[\s/]/.test(text[i])) return text.slice(i).trimStart();
  }
  return '';
}

export function shorthandFamily(value) {
  const sized = value.trim().replace(/^(?:(?:normal|italic|oblique|small-caps|bold(?:er)?|lighter|\d+|var\(--[\w-]*weight[\w-]*\))\s+)+/i, '');
  if (!/^(?:[\d.]+(?:px|[cr]?em|mm|pt|vw|vh|%)|(?:calc|clamp|min|max|var)\(|\$\{)/i.test(sized)) return '';
  const rest = afterMetric(sized);
  return rest.startsWith('/') ? afterMetric(rest.slice(1).trimStart()) : rest;
}

function lightDeclaration(name, raw, variables) {
  const value = raw.replace(/^var\((--[\w-]+)(?:,\s*([^)]*))?\)/, (ref, key, fallback) => variables.get(key) ?? fallback ?? ref);
  if (/^font-?variation/i.test(name)) return lightWeight('', value);
  if (/^(?:font-?family|--ds-typeface-)/i.test(name)) return lightFace(value);
  if (name.toLowerCase() === 'font') {
    const shorthand = value.replace(/^["']?(?:(?:normal|italic|oblique|small-caps)\s+)*/i, '');
    return lightWeight(/^(\d+(?:\.\d+)?|lighter)\s+\S/i.exec(shorthand)?.[1]) || lightFace(shorthand);
  }
  return lightWeight(thin.exec(value)?.[1]);
}

export function weightProblems(file, source) {
  const lines = new Set();
  const flag = index => lines.add(source.slice(0, index).split('\n').length);
  if (file.endsWith('.swift')) {
    for (const match of source.matchAll(/(?:\.custom\(|(?:UI|NS)Font\(name:)\s*"([^"]+)"/g)) {
      if (lightFace(match[1])) flag(match.index);
    }
    for (const match of source.matchAll(/\bImage\(systemName:[^\n]*?\.font\([^\n]*?\)\)|(?:\b(?:fontWeight|weight)\s*\(\s*|\bweight\s*:\s*|\b(?:UI|NS)?Font\.Weight)\.(?:thin|ultraLight|light)\b/g)) {
      if (!match[0].startsWith('Image(')) flag(match.index);
    }
  } else {
    const variables = new Map();
    const used = [];
    for (const match of source.matchAll(declarations)) {
      const [, property, token, value] = match;
      if (token) variables.set(token, value.trim());
      if (property || (token && (weightToken(token) || token.startsWith('--ds-typeface-')))) used.push(match);
    }
    for (const match of used) {
      if (lightDeclaration(match[1] ?? match[2], match[3], variables)) flag(match.index);
    }
  }
  return [...lines].map(line => file + ':' + line + ' ' + weightMessage);
}

export function typographyProblems(file, source) {
  return [...numberingProblems(file, source), ...weightProblems(file, source)];
}
