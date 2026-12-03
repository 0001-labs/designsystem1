// @vitest-environment happy-dom
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { heavyMotion, inspectMotion, transitioned } from '../ds1/1-root/constraints/motion';

const ds1 = join(import.meta.dirname, '..', 'ds1');
const IMITATIONS = join(ds1, 'extensions', 'viskit');
const sources = (folder: string): string[] => readdirSync(folder).flatMap(name => {
  const path = join(folder, name);
  if (statSync(path).isDirectory()) return name === 'node_modules' || path === IMITATIONS ? [] : sources(path);
  return /\.(css|ts)$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
});

describe('motion.transform-opacity', () => {
  it('motion moves with transform and fades with opacity', () => {
    const heavy = sources(ds1).flatMap(file => {
      const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      const transitions = [...text.matchAll(/(?:^|[;{\s])transition(?:-property)?\s*:\s*([^;}]+)/g)].flatMap(([, value]) => heavyMotion(transitioned(value!.replace(/!important/, ''))));
      const frames = [...text.matchAll(/@keyframes\s+[\w-]+\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].flatMap(([, body]) => heavyMotion([...body!.matchAll(/([a-z-]+)\s*:/g)].map(([, property]) => property!)));
      return [...transitions, ...frames].map(property => `${relative(ds1, file)}: ${property}`);
    });
    expect(heavy).toEqual([]);
  });

  it('reads the animated properties out of a transition', () => {
    expect(transitioned('transform 200ms cubic-bezier(0.2, 0, 0, 1), opacity 120ms ease')).toEqual(['transform', 'opacity']);
    expect(transitioned('none')).toEqual(['none']);
    expect(transitioned('200ms ease')).toEqual(['all']);
    expect(heavyMotion(['transform', 'opacity', 'display', 'overlay'])).toEqual([]);
    expect(heavyMotion(['background-color', 'all', 'height'])).toEqual(['background-color', 'all', 'height']);
  });

  it('names a page rule that animates anything else', () => {
    document.head.innerHTML = '<style>.fine { transition: transform 200ms ease, opacity 120ms } .heavy { transition: background-color 200ms } @keyframes grow { from { height: 0 } to { height: 20px } }</style>';
    expect(inspectMotion(document).map(finding => finding.message)).toEqual([
      '.heavy animates background-color. Move it with transform and fade it with opacity instead.',
      '@keyframes grow animates height. Move it with transform and fade it with opacity instead.',
    ]);
  });
});
