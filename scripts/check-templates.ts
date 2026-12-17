import { readFileSync } from 'node:fs';
import { readDirectory } from '@0001-labs/id-1';
import { DOC_EXAMPLES } from '../shared/doc-examples';
import { LAYOUT_EXAMPLES } from '../website/src/lib/layout-examples';
import { HTML_EXAMPLES } from '../website/src/lib/html-examples';

type Template = { id: string; html: string; css: string; script: string; words: string };
const TITLE_SIZES = new Set(['40px', '60px', '80px', '100px']);
const all = (source: string, pattern: RegExp) => [...source.matchAll(pattern)].map(match => match[0].trim().slice(0, 90));

const rules: Record<string, (template: Template) => string[]> = {
  cnJMAW: ({ css }) => all(css, /border(?:-top|-bottom|-block|-block-start|-block-end)?\s*:\s*(?!0|none)[^;}]+/g),
  cnyYEK: ({ html, css }) => [...all(css, /(?:box-shadow|text-shadow|backdrop-filter)\s*:[^;}]+|filter\s*:[^;}]+|(?:linear|radial|conic)-gradient/g), ...all(css, /background(?:-color)?\s*:\s*(?!none|transparent|var\(--ds-paper\))[^;}]+/g), ...all(html, /<ds-(?:card|bento|unit-card|panel)\b[^>]*/g)],
  cnYKRx: ({ html, css }) => {
    const styles = `${css} ${all(html, /style="[^"]*"/g).join(' ')}`;
    return [...all(styles, /--ds-sf\s*:[^;}]+/g), ...all(styles, /(?<![\w-])font(?:-size)?\s*:[^;}]*\dpx[^;}]*/g), ...all(styles, /--ds-display-text-size\s*:\s*[^;}"]+/g).filter(size => !['20px', '30px', ...TITLE_SIZES].includes(size.split(':')[1]!.trim()))];
  },
  cnxvNc: ({ html }) => {
    const headlines = [...html.matchAll(/<(h1)\b[^>]*>([\s\S]*?)<\/h1>|<(ds-text)\b[^>]*aria-level="1"[^>]*>([\s\S]*?)<\/ds-text>/g)];
    if (headlines.length !== 1) return [`${headlines.length} headlines`];
    const before = html.slice(0, headlines[0]!.index).trimEnd(), words = headlines[0]![2] ?? headlines[0]![4] ?? '';
    const label = /<\/(ds-text|ds-tag|ds-badge|p|span)>$/.exec(before);
    return [...(label ? [`${label[1]} above the headline`] : []), ...(/<(?:br|span|em|strong|ds-)/.test(words) ? ['broken or two-tone headline'] : [])];
  },
  cnpQBP: ({ words }) => all(words, /[Ff]ictional[^.]*|[Dd]rawn by the[^.]*|Design system 1 example[^.]*|\b[1-5](?:\.\d)? (?:of|out of|\/) 5\b[^.]*|★+|\b(?:[Aa]ward-winning|[Tt]rusted by|[Ll]oved by)\b[^.]*/g),
  cnDHFx: ({ css }) => all(css, /[.#][\w-]*status[^{]*:empty\s*\{[^}]*\}/g),
  cnqNDV: ({ html }) => {
    const pictures = [...html.matchAll(/<(?:ds-image|img)\b[^>]*>/g)].map(match => match[0]);
    const sources = pictures.map(picture => /\bsrc="([^"]+)"/.exec(picture)?.[1]);
    return [...pictures.filter(picture => !/\balt="[^"]+"/.test(picture) && !/aria-hidden="true"/.test(picture)).map(picture => `no description: ${picture.slice(0, 70)}`), ...new Set(sources.filter((source, index) => source && sources.indexOf(source) !== index).map(source => `shown twice: ${source}`))];
  },
  cnurCC: ({ css }) => all(css, /@media\s*\([^)]*width[^)]*\)/g),
};

const directory = readDirectory(readFileSync(new URL('../.id', import.meta.url), 'utf8'));
const ruleOf = (code: string) => directory.allocations?.find(entry => entry.code === code)?.key;
const constraints = (directory.junctions ?? []).map(entry => entry.chain).filter(chain => chain.at(-1)!.startsWith('cn'));
const codeOf = new Map((directory.allocations ?? []).filter(entry => entry.key.startsWith('template:')).map(entry => [entry.key.slice(9), entry.code]));
const problems = Object.keys(rules).filter(code => !ruleOf(code)).map(code => `${code} is checked but missing from .id`);
const pending: string[] = [];
let checked = 0;
for (const { id } of DOC_EXAMPLES) {
  const layout = LAYOUT_EXAMPLES[id], file = HTML_EXAMPLES.find(example => `html-${example.id}` === id);
  if (!layout && !file) { problems.push(`${id}: no source`); continue; }
  const code = codeOf.get(id), own = constraints.filter(chain => code && chain.slice(0, -1).includes(code));
  if (!own.length) { pending.push(id); continue; }
  checked++;
  const source = layout?.html ?? file!.body, script = layout?.script ?? (file && 'script' in file ? file.script : '');
  const css = [...source.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(match => match[1]).join('\n');
  const html = source.replace(/<style>[\s\S]*?<\/style>/g, '');
  const replaced = new Set(own.flatMap(chain => [...ruleOf(chain.at(-1)!)!.matchAll(/Replaces (cn[A-Za-z]{4})/g)].map(match => match[1]!)));
  for (const [rule, inspect] of Object.entries(rules)) {
    if (replaced.has(rule)) continue;
    for (const finding of inspect({ id, html, css, script, words: `${html.replace(/<[^>]+>/g, ' ')} ${script}` })) problems.push(`${id}: ${finding}\n  DS ${rule} ${ruleOf(rule)}`);
  }
}
const only = process.argv.slice(2).filter(argument => !argument.startsWith('--'));
const shown = only.length ? problems.filter(problem => only.some(id => problem.startsWith(`${id}:`))) : problems;
if (pending.length) (process.argv.includes('--pending') ? console.log : problems.push.bind(problems))(`Templates without constraints in .id: ${pending.join(', ')}`);
if (shown.length) { console.error(shown.join('\n')); process.exit(1); }
console.log(`${checked} templates keep their constraints.`);
