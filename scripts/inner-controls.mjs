import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = new URL('../ds1/', import.meta.url);
const root = new URL('1-root/', source);

export const INNER_GROUPS = {
  headings: { sheet: 'text.css', rules: [
    `:is(h1,h2,h3,h4,h5,h6,th,[role="heading"],[role="columnheader"],[role="rowheader"],.ds-text--heading,.ds-text--display)`,
  ] },
  notice: { sheet: 'notice.css', rules: [
    `.ds-notice`,
    `.ds-notice--success`,
    `.ds-notice--warning`,
    `.ds-notice--danger`,
    `.ds-notice__mark`,
    `.ds-notice__title,.ds-notice__text,.ds-notice__actions`,
    `.ds-notice__title,.ds-notice__text`,
    `.ds-notice__title`,
    `.ds-notice__actions`,
    `.ds-notice .ds-notice__dismiss`,
    `.ds-notice--banner`,
    `.ds-notice--banner .ds-notice__mark`,
    `.ds-notice--banner .ds-notice__title,.ds-notice--banner .ds-notice__text`,
    `:is(.ds-notice--banner,.ds-notice--app) :is(.ds-notice__title,.ds-notice__text)[data-cut="end"]`,
    `:is(.ds-notice--banner,.ds-notice--app) :is(.ds-notice__title,.ds-notice__text)[data-cut="end"]:dir(rtl)`,
    `.ds-notice--banner .ds-notice__text`,
    `.ds-notice--banner .ds-notice__actions`,
    `.ds-notice--banner .ds-notice__dismiss`,
    `.ds-notice--app`,
    `.ds-notice__picture`,
    `.ds-notice__picture img`,
    `.ds-notice--app .ds-notice__title,.ds-notice--app .ds-notice__text`,
    `.ds-notice--app .ds-notice__title`,
    `.ds-notice--app .ds-notice__text`,
    `.ds-notice--app .ds-notice__open,.ds-notice--app .ds-notice__dismiss`,
    `.ds-notice--app .ds-notice__open`,
    `.ds-notice--app .ds-notice__dismiss`,
  ] },
  header: { sheet: 'header.css', rules: [
    `.ds-header`,
    `.ds-header__brand`,
    `.ds-header__nav,.ds-header__actions`,
    `.ds-header>.ds-header__nav`,
    `.ds-header>.ds-header__actions`,
    `.ds-header>.ds-header__toggle`,
    [`@container (max-width: 599px)`, `.ds-header>:is(.ds-header__nav,.ds-header__actions)`],
    [`@container (max-width: 599px)`, `.ds-header>.ds-header__toggle`],
    [`@container (max-width: 599px)`, `.ds-header>.ds-header__brand`],
    `.ds-overlay--screen :is(.ds-header__nav,.ds-header__actions)`,
    `.ds-overlay--screen .ds-header__actions`,
  ] },
  footer: { sheet: 'footer.css', rules: [
    `.ds-footer`,
    `.ds-footer :is(p,h2,h3,h4,ul)`,
    `.ds-footer__brand`,
    `.ds-footer__mark`,
    `.ds-footer__tagline,.ds-footer__legal`,
    `.ds-footer__columns`,
    `.ds-footer__column`,
    `.ds-footer .ds-footer__heading`,
    `.ds-footer .ds-footer__links`,
    `.ds-footer__links li`,
    `.ds-footer__links li + li`,
    `.ds-footer__links>li>*,.ds-footer__heading>a`,
    `.ds-footer__links a:hover`,
    `.ds-footer .ds-footer__heading>a,.ds-footer__links:has(>li>:not(a)) a`,
    `:is(.ds-footer__heading>a,.ds-footer__links:has(>li>:not(a)) a):hover`,
    `.ds-footer .ds-footer__icons`,
    `.ds-footer__icons li`,
    `.ds-footer__icons a`,
    `.ds-footer__icons .ds-icon`,
    `.ds-footer__icons a:hover`,
    `.ds-footer .ds-footer__column--stack`,
    `.ds-footer__column--stack .ds-footer__icons`,
    `.ds-footer__column--stack .ds-footer__icons li`,
    `.ds-footer__column--stack .ds-footer__icons a`,
    `.ds-footer__column--stack .ds-footer__icons .ds-icon`,
    `.ds-footer__column--stack .ds-footer__icons a:hover`,
    `.ds-footer__base`,
    `.ds-footer .ds-footer__policies`,
    `.ds-footer__policies li`,
    `.ds-footer__legal`,
    `.ds-footer__preferences`,
    [`@container (max-width: 599px)`, `.ds-footer__brand,.ds-footer__columns`],
    [`@container (max-width: 599px)`, `.ds-footer__base`],
    [`@container (max-width: 599px)`, `.ds-footer__preferences`],
    [`@container (max-width: 599px)`, `.ds-footer__preferences:not([hidden])`],
    [`@container (max-width: 599px)`, `.ds-footer .ds-footer__policies`],
  ] },
  buttons: { sheet: 'native-controls.css', rules: [
    `.ds-button`,
    `.ds-button--icon`,
    `.ds-button--icon:hover:not(:disabled,[aria-disabled="true"])`,
    `.ds-button:focus-visible`,
    `.ds-button:disabled,.ds-button[aria-disabled="true"]`,
    `.ds-button:hover:not(:disabled,[aria-disabled="true"])`,
    `.ds-button:active:not(:disabled,[aria-disabled="true"])`,
    `a.ds-button,a.ds-button:is(:hover,:focus,:active)`,
    `a.ds-button:is(:link,:visited)`,
    `.ds-button--primary,.ds-button--secondary`,
    `.ds-button--primary`,
    `.ds-button--secondary`,
    `.ds-button--secondary:hover:not(:disabled,[aria-disabled="true"])`,
    `:is(.ds-button,ds-button[control="slotted"]:not([menu-item])>:is(button,a),ds-button[control="host"]:not([menu-item])):not([role="option"],[role^="menuitem"]):has(>:is(ds-icon,.ds-icon,svg,[data-ds-icon]):not(:only-child))`,
    `:is(.ds-button,ds-button[control="slotted"]:not([menu-item])>:is(button,a),ds-button[control="host"]:not([menu-item])):not([role="option"],[role^="menuitem"]):has(>:is(ds-icon,.ds-icon):not([size="large"],:only-child))`,
    `:where(.ds-icon)`,
    `:is(.ds-button,.ds-input,.ds-checkbox,.ds-radio,.ds-switch,.ds-range,.ds-tabs,.ds-menu,.ds-menu__item,.ds-menu__indicator,.ds-field,.ds-field__label,.ds-field__hint,.ds-field__error,.ds-avatar,.ds-badge,.ds-badge__label,.ds-icon,.ds-flag,.ds-drop)[hidden]`,
  ] },
  fields: { sheet: 'native-controls.css', rules: [
    `.ds-input,.ds-select`,
    `.ds-input::placeholder`,
    `.ds-input:focus-visible,.ds-select:focus-visible`,
    `.ds-checkbox:focus-visible,.ds-radio:focus-visible,.ds-switch:focus-visible`,
    `.ds-input:disabled,.ds-select:disabled,.ds-checkbox:disabled,.ds-radio:disabled,.ds-switch:disabled`,
    `.ds-switch`,
    `.ds-switch::after`,
    `.ds-switch[aria-checked="true"]`,
    `.ds-switch[aria-checked="true"]::after`,
  ] },
  dialog: { sheet: 'native-controls.css', rules: [
    `dialog.ds-overlay`,
    `dialog.ds-overlay[open]`,
    `dialog.ds-overlay::backdrop`,
  ] },
  menu: { sheet: 'native-controls.css', rules: [
    `.ds-menu`,
    `.ds-menu__item`,
    `.ds-menu>:is(button,a,[role="option"],[role^="menuitem"]),.ds-menu>[role="group"]>:is(button,a,[role="option"],[role^="menuitem"])`,
    `.ds-menu__item:hover,.ds-menu__item:focus-visible,.ds-menu__item[data-highlighted]`,
    `:is(.ds-button,.ds-input,.ds-checkbox,.ds-radio,.ds-switch,.ds-range,.ds-tabs,.ds-menu,.ds-menu__item,.ds-menu__indicator,.ds-field,.ds-field__label,.ds-field__hint,.ds-field__error,.ds-avatar,.ds-badge,.ds-badge__label,.ds-icon,.ds-flag,.ds-drop)[hidden]`,
  ] },
};

const flat = css => css.replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').trim();

export function cssRules(css) {
  const rules = [];
  const walk = (text, context) => {
    let at = 0;
    while (at < text.length) {
      const open = text.indexOf('{', at);
      if (open < 0) break;
      let depth = 1;
      let end = open + 1;
      for (; end < text.length && depth; end++) depth += text[end] === '{' ? 1 : text[end] === '}' ? -1 : 0;
      const head = text.slice(at, open).replace(/^[^{}]*;/s, '').trim();
      if (/^@(media|supports|container)\b/.test(head)) walk(text.slice(open + 1, end - 1), flat(head));
      else if (!head.startsWith('@')) rules.push({ context, selector: flat(head), text: text.slice(at, end).replace(/^[^{}]*;/s, '').trim() });
      at = end;
    }
  };
  walk(css.replace(/\/\*[\s\S]*?\*\//g, ''), '');
  return rules;
}

const dedent = text => {
  const [first, ...rest] = text.split('\n');
  const indent = Math.min(...rest.filter(line => line.trim()).map(line => line.match(/^ */)[0].length));
  return [first, ...rest.map(line => line.slice(Number.isFinite(indent) ? indent : 0))].join('\n');
};

const sheets = new Map();
const rulesOf = sheet => {
  if (!sheets.has(sheet)) sheets.set(sheet, cssRules(readFileSync(new URL(sheet, root), 'utf8')));
  return sheets.get(sheet);
};

export function innerGroup(name) {
  const { sheet, rules } = INNER_GROUPS[name];
  const blocks = [];
  for (const entry of rules) {
    const [context, selector] = Array.isArray(entry) ? entry : ['', entry];
    const rule = rulesOf(sheet).find(candidate => candidate.context === context && candidate.selector === selector);
    if (!rule) throw new Error(`${sheet} has no rule ${selector}${context ? ` in ${context}` : ''}`);
    if (blocks.at(-1)?.context !== context) blocks.push({ context, rules: [] });
    blocks.at(-1).rules.push(dedent(rule.text));
  }
  return blocks.map(({ context, rules }) => context
    ? `${context} {\n${rules.join('\n\n').replace(/^(?=.)/gm, '  ')}\n}`
    : rules.join('\n\n')).join('\n\n') + '\n';
}

const HEADINGS = /<(?:h[1-6]|th)[\s>]|role="(?:heading|columnheader|rowheader)"/;

export function innerNeeds(code) {
  const classes = new Set(code.match(/(?<![<\w/-])ds-[a-z][\w-]*/g));
  const named = Object.entries(INNER_GROUPS).filter(([name]) => name !== 'headings').map(([name, { rules }]) => {
    const own = name === 'menu' ? rules.slice(0, -1) : rules;
    return [name, new Set(own.flat().join(' ').match(/(?<=\.)ds-[\w-]+/g))];
  });
  const lead = { notice: 'ds-notice', header: 'ds-header', footer: 'ds-footer', buttons: 'ds-button', dialog: 'ds-overlay', menu: 'ds-menu' };
  return [...(HEADINGS.test(code) ? ['headings'] : []), ...named.filter(([name, own]) => lead[name] ? classes.has(lead[name]) : [...own].some(value => classes.has(value))).map(([name]) => name)];
}

function checkUse() {
  const wrong = [];
  for (const file of readdirSync(source, { recursive: true }).map(String).filter(file => file.endsWith('.ts'))) {
    const code = readFileSync(new URL(file, source), 'utf8');
    const taken = [...code.matchAll(/1-root\/inner\/([a-z]+)\.css\?inline/g)].map(match => match[1]);
    if (!taken.length) continue;
    const needed = innerNeeds(code.replace(/^import .*$/gm, ''));
    if (taken.join() !== needed.join()) wrong.push(`${file} imports inner rules for ${taken.join(', ')} but draws ${needed.join(', ')}`);
  }
  if (wrong.length) throw new Error(wrong.join('\n'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(new URL('inner/', root), { recursive: true });
  for (const name of Object.keys(INNER_GROUPS)) writeFileSync(new URL(`inner/${name}.css`, root), innerGroup(name));
  writeFileSync(new URL('inner-controls.css', root), Object.keys(INNER_GROUPS).map(name => `@import "./inner/${name}.css";\n`).join(''));
  checkUse();
}
