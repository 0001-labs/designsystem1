import { numberedContent, numberedLabel, numberingMessage } from '../1-root/constraints/numbering.js';

export const numberingSource = path => /\.(?:s?css|sass|less|svg|[cm]?[jt]sx?|html?|astro|vue|svelte|swift)$/.test(path)
  && !/(?:^|\/)(?:node_modules|dist|build|vendor|generated|\.pages)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/.test(path);

const tags = /<(h[1-6]|ds-text|ds-card|span|div|small|b|i|em|strong|p|a|button|label|li|figcaption|dt|header|footer|section|article)\b([^<>]*)>\s*([^<\n]*)/gi;
const sequence = /^\$?\{\s*(?:String\()?(?:index|idx|i|at|step|position|order|page|slide|variant)(?:\s*\+\s*1)?\)?(?:\.toString\(\))?\.padStart\(\s*2\s*,\s*['"]0['"]\s*\)\s*\}(?![\w:./-])/;

export function numberingProblems(file, source) {
  const lines = new Set();
  function flag(index) {
    lines.add(source.slice(0, index).split('\n').length);
  }
  if (file.endsWith('.swift')) {
    for (const match of source.matchAll(/\b(?:Text|Label|Button|Section)\(\s*"([^"\n]+)"/g)) {
      if (numberedLabel(match[1])) flag(match.index);
    }
  } else {
    for (const match of source.matchAll(tags)) {
      const [, tag, attributes, raw] = match;
      if (/\s(?:contenteditable|hidden|role=["'](?:timer|spinbutton|gridcell))\b/i.test(attributes)) continue;
      const title = /^h[1-6]$/i.test(tag) || /\b(?:role=["']heading|size=["'](?:heading|display))/.test(attributes);
      const text = raw.replace(/^\$?\{["']([^"']+)["']\}/, '$1').replace(/&(?:nbsp|#160);/g, ' ');
      if (numberedLabel(text, title) || sequence.test(text)) flag(match.index);
    }
    for (const match of source.matchAll(/(?:^|[;{\s])content\s*:\s*(counter(?:s)?\([^);]*\)|"[^"\n]*"|'[^'\n]*')/gmi)) {
      if (numberedContent(match[1])) flag(match.index + match[0].indexOf('content'));
    }
    for (const match of source.matchAll(/\blist-style(?:-type)?\s*:\s*decimal-leading-zero\b/gi)) flag(match.index);
  }
  return [...lines].sort((a, b) => a - b).map(line => file + ':' + line + ' ' + numberingMessage);
}
