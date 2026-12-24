const NAME = /(?<![\w/-])(?:data-)?ds-\w[\w-]*/g;
const TOKEN = /--(?:ds|one)-[\w-]*\w/g;
const TOKEN_READ = /--(?:ds|one)-[\w-]*\w(?![\w-]|\s*:)/g;
const START = /(?<![\w-])(?:data-|--)?(?:ds|one)-(?:[\w-]*[-_](?![\w-])|(?=\$\{|["'`]\s*(?:\+|\.concat\()))/g;
const END = /(?<=["'`])(?:--|__)[a-z][\w-]*/gi;
const SEAM = /(?<=\w)(?:--|__)/g;
const OPEN_SEAM = /\}(?:--|__)|\+\s*["'`](?:--|__)|\.join\(\s*["'`](?:--|__)/;
const TAG = /(?:<|\b(?:createElement|whenDefined|customElements\.(?:get|define)|define)\(\s*["'`])$/;
const BARE = /^(?:data-|--)?(?:ds|one)-$/;
const DEFINITION = /^\s*(--(?:ds|one)-[\w-]+)\s*:([\s\S]*)$/;
const COMMENT = /\/\*[\s\S]*?\*\//g;
const SELECTOR_LIST = /:(?:is|where|has|host|host-context|slotted|matches|-webkit-any|-moz-any)$/;
const WHOLE = /^@(?:-webkit-)?(?:keyframes|font-face|property|page|counter-style)\b/;
const LAYER = /^@layer\s+[\w.-]+$/;
const DRAWN = /\bclass\s*=[^>]*|<ds-[\w-]+|\sdata-ds-[\w-]+/g;
const WRITTEN = /\bclass(?:Name\s*[:=]|\s*:)[^;,}]*|\bclassList\.(?:add|replace|toggle)\([^)]*|\b(?:set|toggle)Attribute\([^)]*|\bdataset\.\w+|\bcreateElement\([^)]*|(?<!=)["'`](?:data-ds-[\w-]+|ds-[\w-]+__[\w-]+)["'`]/g;
const READ = /\bvar\(\s*--[\w-]+|\bgetPropertyValue\([^)]*/g;
const COMPONENT = /\bcustomElements\.define\(|\battachShadow\(|\bstatic styles\b|\bstyles=/;
const SELECTED = /[.[](?=(?:data-)?ds-\w)/g;
const ANY_TOKEN = /--(?:ds|one)-[\w-]+/g;
const PAGE_PART = /<!--[\s\S]*?-->|<style\b[^>]*>[\s\S]*?<\/style\s*>|<script\b[^>]*>[\s\S]*?<\/script\s*>|<[a-z](?:"[^"]*"|'[^']*'|[^"'>])*>/gi;

const seams = name => (/--|__/.test(name) ? Array.from(name.matchAll(SEAM), ({ index }) => index) : []);
const block = name => name.slice(0, seams(name)[0]);
const hyphenated = text => text.replace(/(?<=[a-z0-9])(?=[A-Z])/g, '-').toLowerCase();
const tokensIn = text => text.match(TOKEN) ?? [];
const withoutComments = text => text.replace(COMMENT, '').trim();

export function usedNames() {
  const texts = [];
  const names = new Set();
  const tags = new Set();
  const blocks = new Set();
  const starts = new Set();
  const ends = new Set();
  const tokens = new Set();
  let words;
  const wordsIn = () => (words ??= new Set(texts.flatMap(text => hyphenated(text).match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? [])));
  const joined = name => {
    for (const start of starts) if (name.startsWith(start) && (!BARE.test(start) || wordsIn().has(name.slice(start.length)))) return true;
    return seams(name).some(at => ends.has(name.slice(at)) && names.has(name.slice(0, at)));
  };
  const named = name => names.has(name) || blocks.has(block(name)) || joined(name);
  return {
    named,
    tagged: name => tags.has(name) || named(name),
    read: token => tokens.has(token) || joined(token),
    add(sources) {
      words = undefined;
      for (const text of sources) {
        texts.push(text);
        const here = Array.from(text.matchAll(/\bds[A-Z]\w*/g), ([key]) => 'data-' + hyphenated(key));
        for (const { 0: name, index } of text.matchAll(NAME)) {
          if (TAG.test(text.slice(Math.max(0, index - 32), index))) tags.add(name);
          else here.push(name);
        }
        for (const name of here) names.add(name);
        if (here.length && OPEN_SEAM.test(text)) for (const name of here) blocks.add(block(name));
        for (const [start] of text.matchAll(START)) starts.add(start);
        for (const [end] of text.matchAll(END)) ends.add(end);
        for (const [token] of text.matchAll(TOKEN_READ)) tokens.add(token);
      }
    },
  };
}

export function namesInModule(file, text) {
  if (!file.endsWith('.js')) return '';
  const patterns = [READ];
  if (!/\/(?:check|constraints|styles)\//.test(file)) patterns.push(WRITTEN);
  if (patterns.length > 1 && !/\bstyles = |\battachShadow\(/.test(text)) patterns.push(DRAWN);
  if (text.includes('var(${')) patterns.push(ANY_TOKEN);
  return patterns.flatMap(pattern => text.match(pattern) ?? []).join('\n');
}

export function namesInScript(text) {
  if (!COMPONENT.test(text)) return text.replace(SELECTED, '/');
  const patterns = [READ, WRITTEN, DRAWN];
  if (text.includes('var(${')) patterns.push(ANY_TOKEN);
  return patterns.flatMap(pattern => text.match(pattern) ?? []).join('\n');
}

export function namesInPage(html) {
  const parts = new Set();
  for (const [part] of html.matchAll(PAGE_PART)) if (!/^<(?:!--|style\b)/i.test(part) && /ds-|--one-|\bds[A-Z]/.test(part)) parts.add(part);
  return [...parts].join('\n');
}

function endOf(css, at) {
  const mark = css[at];
  if (mark === '\\') return at + 1;
  if (css.startsWith('/*', at)) return css.indexOf('*/', at + 2) + 1 || css.length;
  if (mark === '"' || mark === "'") {
    for (at++; at < css.length && css[at] !== mark; at++) if (css[at] === '\\') at++;
  } else if (mark === '(') {
    const address = /url$/i.test(css.slice(Math.max(0, at - 3), at));
    for (at++; at < css.length && css[at] !== ')'; at++) if (!address || css[at] !== '/') at = endOf(css, at);
  }
  return at;
}

function rule(text) {
  const plain = withoutComments(text);
  const at = plain.startsWith('@');
  return { tokens: tokensIn(text), at, whole: WHOLE.test(plain), layer: LAYER.test(plain), selectors: at ? [] : alternatives(plain).map(needs) };
}

const parsed = new Map();
function parse(css) {
  const kept = parsed.get(css);
  parsed.delete(css);
  const nodes = kept ?? parseSheet(css);
  parsed.set(css, nodes);
  if (parsed.size > 24) parsed.delete(parsed.keys().next().value);
  return nodes;
}

function parseSheet(css) {
  let at = 0;
  const read = inside => {
    const nodes = [];
    let start = at;
    const declaration = () => {
      const text = css.slice(start, at);
      const plain = withoutComments(text);
      const [, name, value] = DEFINITION.exec(plain) ?? [];
      if (plain) nodes.push({ text, name, tokens: tokensIn(name ? value : plain) });
    };
    for (; at < css.length && !(inside && css[at] === '}'); at++) {
      if (css[at] === ';') {
        declaration();
        start = at + 1;
      } else if (css[at] === '{') {
        const text = css.slice(start, at++);
        nodes.push({ text, ...rule(text), nodes: read(true) });
        start = at + 1;
      } else at = endOf(css, at);
    }
    declaration();
    return nodes;
  };
  return read(false);
}

const print = nodes => nodes.map(({ text, nodes: inner }) => (inner ? text + '{' + print(inner).replace(/;$/, '') + '}' : text + ';')).join('');

function alternatives(selector) {
  const list = [];
  let start = 0;
  for (let at = 0; at < selector.length; at++) {
    if (selector[at] === ',') {
      list.push(selector.slice(start, at));
      start = at + 1;
    } else at = endOf(selector, at);
  }
  return [...list, selector.slice(start)];
}

function needs(selector) {
  let plain = '';
  const choices = [];
  for (let at = 0; at < selector.length; at++) {
    const end = /["'(]/.test(selector[at]) ? endOf(selector, at) : at;
    if (selector[at] === '(' && SELECTOR_LIST.test(plain)) choices.push(alternatives(selector.slice(at + 1, end)).map(needs));
    if (end === at) plain += selector[at];
    at = end;
  }
  const names = [];
  for (const { 0: name, index } of plain.matchAll(NAME)) {
    const mark = /[.[=]/.test(plain[index - 1] ?? '') ? plain[index - 1] : '<';
    if (mark !== '=') names.push([mark, name]);
  }
  return { text: selector, names, choices };
}

function unmetName({ names, choices }, used) {
  for (const choice of choices) {
    const unmet = choice.map(part => unmetName(part, used));
    if (unmet.every(Boolean)) return unmet[0];
  }
  for (const [mark, name] of names) if (!(mark === '<' ? used.tagged(name) : used.named(name))) return mark + name;
}

const emptied = ({ text, layer }) => (layer ? [{ text, tokens: [] }] : []);

const usedRules = (nodes, used, dropped) => nodes.flatMap(node => {
  if (!node.nodes || node.whole) return [node];
  const all = node.selectors;
  const kept = all.filter(selector => {
    const name = unmetName(selector, used);
    if (name) dropped.add(name);
    return !name;
  });
  const inner = node.at || kept.length ? usedRules(node.nodes, used, dropped) : [];
  return inner.length ? [{ ...node, text: kept.length === all.length ? node.text : kept.map(selector => selector.text).join(','), nodes: inner }] : emptied(node);
});

function readTokens(nodes, found) {
  for (const { nodes: inner, name, tokens } of nodes) {
    if (name) found.defined.set(name, [...(found.defined.get(name) ?? []), ...tokens]);
    else found.read.push(...tokens);
    if (inner) readTokens(inner, found);
  }
  return found;
}

function usedTokens({ defined, read }, used) {
  const queue = [...read, ...[...defined.keys()].filter(used.read)];
  const live = new Set();
  while (queue.length) {
    const name = queue.pop();
    if (live.has(name)) continue;
    live.add(name);
    queue.push(...(defined.get(name) ?? []));
  }
  return live;
}

const withTokens = (nodes, live, dropped) => nodes.flatMap(node => {
  if (node.name && !live.has(node.name)) dropped.add(node.name);
  if (!node.nodes) return node.name && !live.has(node.name) ? [] : [node];
  const inner = withTokens(node.nodes, live, dropped);
  return inner.length || !node.nodes.length ? [{ ...node, nodes: inner }] : emptied(node);
});

export function createPurge(used, sheets = [], dropped = new Set()) {
  const shared = { defined: new Map(), read: [] };
  for (const css of sheets) readTokens(usedRules(parse(css), used, new Set()), shared);
  return css => {
    const kept = usedRules(parse(css), used, dropped);
    const found = readTokens(kept, { defined: new Map(shared.defined), read: [...shared.read] });
    return print(withTokens(kept, usedTokens(found, used), dropped));
  };
}

export function purge(css, sources) {
  const used = usedNames();
  used.add(typeof sources === 'string' ? [sources] : sources);
  return createPurge(used)(css);
}
