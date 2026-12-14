const ATTRIBUTE = 'data-doc-block';
const encode = text => Buffer.from(text, 'utf8').toString('base64url');
const marker = (name, value) => ({ type: 'html', value: `<template ${name}="${value}"></template>` });

export function remarkDocBlocks() {
  return (tree, file) => {
    if (!/\/src\/content\/docs\//.test(file.path ?? '')) return;
    const source = String(file.value), children = [];
    for (const node of tree.children) {
      const from = node.position?.start.offset, to = node.position?.end.offset;
      if (node.type === 'definition' || from === undefined || to === undefined) { children.push(node); continue; }
      const words = source.slice(from, to);
      const example = node.type === 'paragraph' && /^<(doc-[a-z-]+|ds-button|a)\b[^>]*>[\s\S]*<\/\1>$/i.test(words);
      const markup = example || node.type === 'html' || node.type === 'paragraph' && node.children.every(child => child.type === 'html');
      children.push(marker(ATTRIBUTE, `${markup ? 'atom' : 'text'}.${encode(words)}`), example ? { type: 'html', value: words } : node);
    }
    children.push(marker(`${ATTRIBUTE}-end`, encode(file.path.replace(/^.*\/src\/content\/docs\//, ''))));
    tree.children = children;
  };
}
