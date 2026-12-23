import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPurge, usedNames } from './purge.mjs';

const LIBRARY = '@0001-labs/design-system-1';
const LARGEST_SOURCE = 10_000_000;
const FEW_ICONS = 12_000;
const SHEET = /\.(?:css|less|pcss|postcss|sass|scss|styl|stylus)(?:$|\?)|[?&]lang\.(?:css|less|pcss|postcss|sass|scss|styl|stylus)\b/;
const NOT_SOURCE = /\.(?:d\.[cm]?ts|map|lock|avif|gif|icns|ico|jpe?g|png|webp|[ot]tf|woff2?|m4a|mov|mp[34]|wav|webm|gz|pdf|wasm|zip)$|\.(?:spec|test)\.\w+$|(?:^|\/)(?:AGENTS|CHANGELOG|CLAUDE|README)\.md$/i;
const DRAWN = /\bclass\s*=[^>]*|<ds-[\w-]+|\sdata-ds-[\w-]+/g;
const WRITTEN = /\bclass(?:Name\s*[:=]|\s*:)[^;,}]*|\bclassList\.(?:add|replace|toggle)\([^)]*|\b(?:set|toggle)Attribute\([^)]*|\bdataset\.\w+|\bcreateElement\([^)]*|(?<!=)["'`](?:data-ds-[\w-]+|ds-[\w-]+__[\w-]+)["'`]/g;
const READ = /\bvar\(\s*--[\w-]+|\bgetPropertyValue\([^)]*/g;
const TOKEN = /--(?:ds|one)-[\w-]+/g;
const READ_IN_SHEET = /\bcomposes\s*:[^;}]*|--(?:ds|one)-[\w-]+(?![\w-]|\s*:)/g;
const ICON = /<ds-icon\b[^>]*?\stype="[^"]+"/g;
const SELECTED = /[.[](?=(?:data-)?ds-\w)/g;
const IMPORTED = /(?:\bfrom|\bimport)\s*\(?\s*(?:url\(\s*)?["'](\.{1,2}\/[^"'?]+)/g;
const STATEMENT = /^(import|export)\b([^;]*);$/gm;
const FROM_LIBRARY = new RegExp(`["'\`(]${LIBRARY}(/[\\w./-]+)|/design-system-1(/[\\w./-]+)`, 'g');
const BY_NAME = new RegExp(`\\b(?:from|import|require)\\s*\\(?\\s*["'\`]${LIBRARY}["'\`]`);
const NAMED_FROM_LIBRARY = new RegExp(`\\{([^{}]*)\\}\\s*from\\s*["']${LIBRARY}["'/]`, 'g');
const WHOLE_FROM_LIBRARY = new RegExp(`(?:\\*\\s*(?:as\\s+[\\w$]+\\s*)?from|\\b(?:import|require)\\()\\s*["'\`]${LIBRARY}(/[\\w./-]+)?["'\`]`, 'g');
const LOADS_ON_DEMAND = '\nimport { autoloadComponents } from "./autoload.js";\nif (typeof document !== "undefined") void autoloadComponents();\n';

const slashed = path => path.replaceAll('\\', '/');
const isSheet = path => SHEET.test(path.replace(/\.txt$/, ''));
const plainId = id => slashed(id).replace(/\?.*$/, '');
const home = slashed(fileURLToPath(new URL('..', import.meta.url)));
const dist = home + 'dist/';
const manifestIn = folder => JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));

function above(folder, name) {
  for (let here = folder; ; here = dirname(here)) {
    const path = join(here, name);
    if (existsSync(path)) return path;
    if (here === dirname(here)) return null;
  }
}

function inLibrary(folder) {
  const manifest = above(folder, 'package.json');
  return manifest !== null && manifestIn(dirname(manifest)).name === LIBRARY;
}

function walk(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    if (entry.name === '.git' || entry.name === 'node_modules') return [];
    return entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)];
  });
}

function filesIn(folder) {
  try {
    const listed = execFileSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: folder, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] });
    if (listed) return listed.split('\0').filter(Boolean).map(file => join(folder, file));
  } catch {}
  return walk(folder);
}

function sourceOf(file) {
  if (NOT_SOURCE.test(slashed(file))) return null;
  try {
    const text = statSync(file).size <= LARGEST_SOURCE ? readFileSync(file, 'utf8') : '\0';
    return text.includes('\0') ? null : text;
  } catch {
    return null;
  }
}

function neighbours(project) {
  const found = new Set();
  const visit = folder => {
    const { dependencies, devDependencies, optionalDependencies, peerDependencies } = manifestIn(folder);
    for (const [name, version] of Object.entries({ ...devDependencies, ...peerDependencies, ...optionalDependencies, ...dependencies })) {
      const manifest = name !== LIBRARY && above(folder, join('node_modules', name, 'package.json'));
      if (!manifest) continue;
      const path = realpathSync(dirname(manifest));
      const local = /^(?:file|link|portal|workspace):/.test(version) || !slashed(path).includes('/node_modules/');
      if (found.has(path) || (!local && !readFileSync(manifest, 'utf8').includes(`"${LIBRARY}":`))) continue;
      found.add(path);
      visit(path);
    }
  };
  visit(project);
  return [...found];
}

function readSources(root, output) {
  const manifest = above(root, 'package.json');
  const project = manifest ? dirname(manifest) : root;
  const queue = [project, ...(manifest ? neighbours(project) : [])].flatMap(filesIn).filter(file => !slashed(file).startsWith(slashed(output) + '/'));
  const texts = new Map();
  for (const file of queue) {
    const path = slashed(file);
    const text = texts.has(path) ? null : sourceOf(file);
    if (text === null) continue;
    const installed = path.includes('/node_modules/');
    texts.set(path, installed && !isSheet(path) ? text.replace(SELECTED, '/') : text);
    if (installed) continue;
    for (const [, target] of text.matchAll(IMPORTED)) {
      const near = resolve(dirname(file), target);
      if (slashed(near).startsWith(slashed(project) + '/') || !existsSync(dirname(near)) || inLibrary(dirname(near))) continue;
      const stem = slashed(near).replace(/\.\w+$/, '');
      queue.push(...readdirSync(dirname(near)).map(name => join(dirname(near), name)).filter(other => slashed(other).startsWith(stem + '.')));
    }
  }
  return texts;
}

function libraryFile(path = '') {
  try {
    const file = slashed(fileURLToPath(import.meta.resolve(LIBRARY + path)));
    return existsSync(file) ? file : null;
  } catch {
    return null;
  }
}

function readElements() {
  const elements = new Map();
  for (const name of readdirSync(dist, { recursive: true }).map(slashed)) {
    if (!/\/[\w-]+\.js$/.test(name) || name.includes('/styles/')) continue;
    const tags = Array.from(readFileSync(dist + name, 'utf8').matchAll(/\bdefine\("(ds-[\w-]+)"/g), ([, tag]) => tag);
    if (tags.length) elements.set(dist + name, tags);
  }
  return elements;
}

function readEntry(file, text, elements) {
  if (text.replace(STATEMENT, '').replace(/^\/\/.*$/gm, '').trim()) return null;
  const imports = [];
  let exported = [];
  for (const [statement, kind, body] of text.matchAll(STATEMENT)) {
    const names = Array.from((/\{([^}]*)\}/.exec(body)?.[1] ?? '').matchAll(/(\w+)(?:\s+as\s+(\w+))?/g), ([, name, as]) => [name, as ?? name]);
    if (kind === 'export') exported = names;
    else imports.push({ statement, file: slashed(resolve(dirname(file), /["']([^"']+)["']$/.exec(body)[1])), locals: names.map(([, local]) => local) });
  }
  return imports.some(item => elements.has(item.file)) ? { imports, exported } : null;
}

function slimEntry(file, text, uses) {
  const entry = readEntry(file, text, uses.elements);
  if (!entry) return null;
  const wanted = new Set(entry.exported.filter(([, name]) => uses.named.has(name)).map(([local]) => local));
  const kept = entry.imports.filter(({ file: target, locals }) => uses.whole || !locals.length ||
    locals.some(local => wanted.has(local)) ||
    (uses.elements.get(target)?.some(uses.tagged) ?? uses.startup.some(part => target.includes(part))));
  const locals = new Set(kept.flatMap(item => item.locals));
  const names = entry.exported.filter(([local]) => locals.has(local)).map(([local, name]) => (local === name ? name : `${local} as ${name}`));
  const code = [...kept.map(item => item.statement), `export { ${names.join(', ')} };`].join('\n');
  const named = kept.filter(item => item.locals.some(local => wanted.has(local))).map(item => item.file);
  return { files: kept.map(item => item.file), named, code: dirname(file) + '/' === dist && !uses.whole ? code + LOADS_ON_DEMAND : code };
}

function readLibrary(texts, tagged) {
  const startup = manifestIn(home).sideEffects.filter(pattern => pattern.startsWith('**/') && pattern.endsWith('.*') && !pattern.includes('index')).map(pattern => pattern.slice(2, -1));
  const uses = { elements: readElements(), named: new Set(), startup, tagged, whole: false };
  const queue = [];
  for (const text of texts) {
    for (const [, path] of text.matchAll(WHOLE_FROM_LIBRARY)) {
      const file = libraryFile(path);
      uses.whole ||= Boolean(file?.endsWith('.js') && readEntry(file, readFileSync(file, 'utf8'), uses.elements));
    }
    for (const [, path, relative] of text.matchAll(FROM_LIBRARY)) queue.push(libraryFile(path ?? relative));
    if (BY_NAME.test(text)) queue.push(libraryFile());
    for (const [, list] of text.matchAll(NAMED_FROM_LIBRARY)) for (const name of list.match(/\w+/g) ?? []) uses.named.add(name);
  }
  const asked = new Set(queue);
  const reached = new Map();
  const entries = new Map();
  const follow = files => {
    for (const file of files) {
      if (!file || reached.has(file) || !existsSync(file) || !/\.(?:css|js)$/.test(file)) continue;
      const text = readFileSync(file, 'utf8');
      reached.set(file, text);
      const entry = file.endsWith('.js') ? slimEntry(file, text, uses) : null;
      if (entry) entries.set(file, entry.code);
      for (const target of entry?.named ?? []) asked.add(target);
      files.push(...(entry?.files ?? Array.from(text.matchAll(IMPORTED), ([, target]) => slashed(resolve(dirname(file), target)))));
    }
    return [...uses.elements.keys()].filter(file => reached.has(file)).length;
  };
  const shipped = follow(queue);
  if ([...entries.values()].some(code => code.endsWith(LOADS_ON_DEMAND))) follow([dist + 'autoload.js']);
  const tags = [...asked].flatMap(file => uses.elements.get(file) ?? []).map(tag => '<' + tag);
  return { entries, reached, tags, shipped: `${shipped} of ${uses.elements.size}` };
}

function namesWritten(file, text) {
  if (!file.endsWith('.js')) return '';
  const patterns = [READ];
  if (!/\/(?:check|constraints|styles)\//.test(file)) patterns.push(WRITTEN);
  if (patterns.length > 1 && !/\bstyles = |\battachShadow\(/.test(text)) patterns.push(DRAWN);
  if (text.includes('var(${')) patterns.push(TOKEN);
  return patterns.flatMap(pattern => text.match(pattern) ?? []).join('\n');
}

async function readIcons(texts) {
  const { icons: first } = await import('../dist/2-core/generated/icons-immediate.js');
  const { icons: later } = await import('../dist/2-core/generated/icons-extra.js');
  const all = { ...first, ...later };
  const quoted = text => Array.from(text.matchAll(/["'`]([a-z0-9][a-z0-9-]*)["'`]/g), ([, name]) => name);
  const found = new Set();
  for (const text of texts) {
    for (const name of quoted(text)) if (Object.hasOwn(first, name)) found.add(name);
    for (const { index } of text.matchAll(/icon/gi)) for (const name of quoted(text.slice(index, index + 160))) if (Object.hasOwn(all, name)) found.add(name);
  }
  const names = [...found].sort();
  const second = names.filter(name => Object.hasOwn(later, name));
  const few = second.reduce((size, name) => size + later[name].length, 0) <= FEW_ICONS;
  const shared = name => existsSync(`${dist}x-icon/${name}.js`) && readFileSync(`${dist}x-icon/${name}.js`, 'utf8').includes('"<svg');
  const table = list => [
    ...list.map((name, index) => (shared(name) ? `import icon${index} from "../../x-icon/${name}.js";` : `const icon${index} = ${JSON.stringify(all[name])};`)),
    `export const icons = {${list.map((name, index) => `${JSON.stringify(name)}: icon${index}`).join(', ')}};`,
  ].join('\n');
  return {
    'icons-immediate.js?named': table(names.filter(name => few || Object.hasOwn(first, name))),
    'icons-extra.js?named': few ? 'export { icons } from "./icons-extra.js?all";' : table(second) + '\nexport const more = () => import("./icons-extra.js?all");',
    'icons-extra.js?all': 'import { icons as first } from "./icons-immediate.js";\nimport { icons as later } from "./icons-extra.js";\nexport const icons = { ...first, ...later };',
  };
}

export default function designSystem() {
  let config;
  let texts;
  let names;
  let library;
  let icons;
  let purge;
  let dropped;
  let styles;
  let before = 0;
  let after = 0;
  return {
    name: 'design-system-1',
    apply: (user, { command }) => command === 'build' && !user.build?.watch,
    configResolved(resolved) {
      config = resolved;
    },
    async buildStart() {
      const root = realpathSync(config.root);
      texts = readSources(root, resolve(root, config.build.outDir));
      dropped = new Set();
      styles = new Map();
      const sheets = [...texts].filter(([file]) => isSheet(file)).map(([, text]) => text);
      const sources = [...texts].filter(([file]) => !isSheet(file)).map(([, text]) => text);
      names = usedNames();
      names.add([...sources, ...sheets.map(text => (text.match(READ_IN_SHEET) ?? []).join('\n'))]);
      library = readLibrary([...sources, ...sheets], names.tagged);
      names.add([...library.tags, ...[...library.reached].map(([file, text]) => namesWritten(file, text))]);
      sheets.push(...[...library.reached].filter(([file]) => file.endsWith('.css')).map(([, text]) => text));
      purge = createPurge(names, sheets, dropped);
      const drawn = [...library.reached.values()].filter(text => !text.includes('provideIcons(')).flatMap(text => text.match(ICON) ?? []);
      icons = await readIcons([...sources, ...drawn]);
    },
    transform: {
      filter: { id: [SHEET, /[\\/]dist[\\/]/] },
      handler(code, id) {
        const file = plainId(id);
        const table = icons[slashed(id).slice(slashed(id).lastIndexOf('/') + 1)];
        if (table) return { code: table, map: null };
        if (file === dist + '2-core/ds-icon.js') return { code: code.replace(/icons-(?:immediate|extra)\.js/g, '$&?named'), map: null };
        if (library.entries.has(file)) return { code: library.entries.get(file), map: null };
        if (!SHEET.test(id) || /[?&](?:raw|url)\b/.test(id) || !/ds-|--one-/.test(code)) return null;
        const kept = file.startsWith(home) || texts.has(file) ? purge(code) : code;
        styles.set(id, kept);
        before += code.length;
        after += kept.length;
        return { code: kept, map: null };
      },
    },
    buildEnd(error) {
      if (error) return;
      const check = (file, text) => {
        const uses = usedNames();
        uses.add([text]);
        const lost = [...dropped].filter(name => (name.startsWith('--') ? uses.read(name) : name.startsWith('<') ? uses.tagged(name.slice(1)) : uses.named(name.slice(1)))).map(name => name.replace(/^[.<[]/, ''));
        if (lost.length) this.error(`${file} uses ${lost.slice(0, 5).join(', ')}${lost.length > 5 ? ` and ${lost.length - 5} more` : ''}, which no file the build could read names, so the styles were left out. Write the names in any project file to keep them.`);
      };
      for (const [id, css] of styles) check(plainId(id), (css.match(READ_IN_SHEET) ?? []).join('\n'));
      for (const id of this.getModuleIds()) {
        const file = plainId(id);
        const { code } = this.getModuleInfo(id);
        if (!code || SHEET.test(id) || texts.has(file) || library.reached.has(file) || !/\bds[-A-Z]|--one-/.test(code)) continue;
        check(file, file.includes(`/${LIBRARY}/`) ? namesWritten(file, code) : code.replace(SELECTED, '/'));
      }
    },
    closeBundle() {
      if (!before) return;
      config.logger.info(`Design system: ${library.shipped} component files, ${Math.round(after / 1000)} of ${Math.round(before / 1000)} kB of styles`);
      before = after = 0;
    },
  };
}
