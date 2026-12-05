import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../ds1/1-root/', import.meta.url);

export const INNER_RULES = [
  ["text.css","",":is(h1,h2,h3,h4,h5,h6,th,[role=\"heading\"],[role=\"columnheader\"],[role=\"rowheader\"],.ds-text--heading,.ds-text--display)"],
  ["coOxex-message/notice.css","",".ds-notice"],
  ["coOxex-message/notice.css","",".ds-notice--success"],
  ["coOxex-message/notice.css","",".ds-notice--warning"],
  ["coOxex-message/notice.css","",".ds-notice--danger"],
  ["coOxex-message/notice.css","",".ds-notice__mark"],
  ["coOxex-message/notice.css","",".ds-notice__title,.ds-notice__text,.ds-notice__actions"],
  ["coOxex-message/notice.css","",".ds-notice__title,.ds-notice__text"],
  ["coOxex-message/notice.css","",".ds-notice__title"],
  ["coOxex-message/notice.css","",".ds-notice__actions"],
  ["coOxex-message/notice.css","",".ds-notice .ds-notice__dismiss"],
  ["coOxex-message/notice.css","",".ds-notice--banner"],
  ["coOxex-message/notice.css","",".ds-notice--banner .ds-notice__mark"],
  ["coOxex-message/notice.css","",".ds-notice--banner .ds-notice__title,.ds-notice--banner .ds-notice__text"],
  ["coOxex-message/notice.css","",":is(.ds-notice--banner,.ds-notice--app) :is(.ds-notice__title,.ds-notice__text)[data-cut=\"end\"]"],
  ["coOxex-message/notice.css","",":is(.ds-notice--banner,.ds-notice--app) :is(.ds-notice__title,.ds-notice__text)[data-cut=\"end\"]:dir(rtl)"],
  ["coOxex-message/notice.css","",".ds-notice--banner .ds-notice__text"],
  ["coOxex-message/notice.css","",".ds-notice--banner .ds-notice__actions"],
  ["coOxex-message/notice.css","",".ds-notice--banner .ds-notice__dismiss"],
  ["coOxex-message/notice.css","",".ds-notice--app"],
  ["coOxex-message/notice.css","",".ds-notice__picture"],
  ["coOxex-message/notice.css","",".ds-notice__picture img"],
  ["coOxex-message/notice.css","",".ds-notice--app .ds-notice__title,.ds-notice--app .ds-notice__text"],
  ["coOxex-message/notice.css","",".ds-notice--app .ds-notice__title"],
  ["coOxex-message/notice.css","",".ds-notice--app .ds-notice__text"],
  ["coOxex-message/notice.css","",".ds-notice--app .ds-notice__open,.ds-notice--app .ds-notice__dismiss"],
  ["coOxex-message/notice.css","",".ds-notice--app .ds-notice__open"],
  ["coOxex-message/notice.css","",".ds-notice--app .ds-notice__dismiss"],
  ["coQhqI-header/header.css","",".ds-header"],
  ["coQhqI-header/header.css","",".ds-header__brand"],
  ["coQhqI-header/header.css","",".ds-header__nav,.ds-header__actions"],
  ["coQhqI-header/header.css","",".ds-header>.ds-header__nav"],
  ["coQhqI-header/header.css","",".ds-header>.ds-header__actions"],
  ["coQhqI-header/header.css","",".ds-header__nav a:focus-visible,.ds-header__brand:focus-visible"],
  ["coQhqI-header/header.css","",".ds-header>.ds-header__toggle"],
  ["coQhqI-header/header.css","@container (max-width: 599px)",".ds-header>:is(.ds-header__nav,.ds-header__actions)"],
  ["coQhqI-header/header.css","@container (max-width: 599px)",".ds-header>.ds-header__toggle"],
  ["coQhqI-header/header.css","@container (max-width: 599px)",".ds-header>.ds-header__brand"],
  ["coQhqI-header/header.css","",".ds-overlay--screen :is(.ds-header__nav,.ds-header__actions)"],
  ["coQhqI-header/header.css","",".ds-overlay--screen .ds-header__actions"],
  ["cobTES-footer/footer.css","",".ds-footer"],
  ["cobTES-footer/footer.css","",".ds-footer :is(p,h2,h3,h4,ul)"],
  ["cobTES-footer/footer.css","",".ds-footer__brand"],
  ["cobTES-footer/footer.css","",".ds-footer__mark"],
  ["cobTES-footer/footer.css","",".ds-footer__tagline,.ds-footer__legal"],
  ["cobTES-footer/footer.css","",".ds-footer__columns"],
  ["cobTES-footer/footer.css","",".ds-footer__column"],
  ["cobTES-footer/footer.css","",".ds-footer .ds-footer__heading"],
  ["cobTES-footer/footer.css","",".ds-footer .ds-footer__links"],
  ["cobTES-footer/footer.css","",".ds-footer__links li"],
  ["cobTES-footer/footer.css","",".ds-footer__links li + li"],
  ["cobTES-footer/footer.css","",".ds-footer__links>li>*,.ds-footer__heading>a"],
  ["cobTES-footer/footer.css","",".ds-footer__links a:hover"],
  ["cobTES-footer/footer.css","",".ds-footer .ds-footer__heading>a,.ds-footer__links:has(>li>:not(a)) a"],
  ["cobTES-footer/footer.css","",":is(.ds-footer__heading>a,.ds-footer__links:has(>li>:not(a)) a):hover"],
  ["cobTES-footer/footer.css","",".ds-footer .ds-footer__icons"],
  ["cobTES-footer/footer.css","",".ds-footer__icons li"],
  ["cobTES-footer/footer.css","",".ds-footer__icons a"],
  ["cobTES-footer/footer.css","",".ds-footer__icons .ds-icon"],
  ["cobTES-footer/footer.css","",".ds-footer__icons a:hover"],
  ["cobTES-footer/footer.css","",".ds-footer .ds-footer__column--stack"],
  ["cobTES-footer/footer.css","",".ds-footer__column--stack .ds-footer__icons"],
  ["cobTES-footer/footer.css","",".ds-footer__column--stack .ds-footer__icons li"],
  ["cobTES-footer/footer.css","",".ds-footer__column--stack .ds-footer__icons a"],
  ["cobTES-footer/footer.css","",".ds-footer__column--stack .ds-footer__icons .ds-icon"],
  ["cobTES-footer/footer.css","",".ds-footer__column--stack .ds-footer__icons a:hover"],
  ["cobTES-footer/footer.css","",":is(.ds-footer__links a,.ds-footer__heading a,.ds-footer__icons a,.ds-footer__mark):focus-visible"],
  ["cobTES-footer/footer.css","",".ds-footer__base"],
  ["cobTES-footer/footer.css","",".ds-footer .ds-footer__policies"],
  ["cobTES-footer/footer.css","",".ds-footer__policies li"],
  ["cobTES-footer/footer.css","",".ds-footer__legal"],
  ["cobTES-footer/footer.css","",".ds-footer__preferences"],
  ["cobTES-footer/footer.css","@container (max-width: 599px)",".ds-footer__brand,.ds-footer__columns"],
  ["cobTES-footer/footer.css","@container (max-width: 599px)",".ds-footer__base"],
  ["cobTES-footer/footer.css","@container (max-width: 599px)",".ds-footer__preferences"],
  ["cobTES-footer/footer.css","@container (max-width: 599px)",".ds-footer__preferences:not([hidden])"],
  ["cobTES-footer/footer.css","@container (max-width: 599px)",".ds-footer .ds-footer__policies"],
  ["native-controls.css","",".ds-button"],
  ["native-controls.css","",".ds-button--icon"],
  ["native-controls.css","",".ds-button--icon:hover:not(:disabled,[aria-disabled=\"true\"])"],
  ["native-controls.css","",".ds-button:focus-visible"],
  ["native-controls.css","",".ds-button:disabled,.ds-button[aria-disabled=\"true\"]"],
  ["native-controls.css","",".ds-button:hover:not(:disabled,[aria-disabled=\"true\"])"],
  ["native-controls.css","",".ds-button:active:not(:disabled,[aria-disabled=\"true\"])"],
  ["native-controls.css","","a.ds-button,a.ds-button:is(:hover,:focus,:active)"],
  ["native-controls.css","","a.ds-button:is(:link,:visited)"],
  ["native-controls.css","",".ds-input,.ds-select"],
  ["native-controls.css","",".ds-input::placeholder"],
  ["native-controls.css","",".ds-input:focus-visible,.ds-select:focus-visible"],
  ["native-controls.css","",".ds-checkbox:focus-visible,.ds-radio:focus-visible,.ds-switch:focus-visible"],
  ["native-controls.css","",".ds-input:disabled,.ds-select:disabled,.ds-checkbox:disabled,.ds-radio:disabled,.ds-switch:disabled"],
  ["native-controls.css","",".ds-switch"],
  ["native-controls.css","",".ds-switch::after"],
  ["native-controls.css","",".ds-switch[aria-checked=\"true\"]"],
  ["native-controls.css","",".ds-switch[aria-checked=\"true\"]::after"],
  ["native-controls.css","@media (prefers-reduced-motion: reduce)",".ds-switch::after"],
  ["native-controls.css","","dialog.ds-overlay"],
  ["native-controls.css","","dialog.ds-overlay[open]"],
  ["native-controls.css","","dialog.ds-overlay::backdrop"],
  ["native-controls.css","",".ds-button--primary,.ds-button--secondary"],
  ["native-controls.css","",".ds-button--primary"],
  ["native-controls.css","",".ds-button--secondary"],
  ["native-controls.css","",".ds-button--secondary:hover:not(:disabled,[aria-disabled=\"true\"])"],
  ["native-controls.css","",":is(.ds-button,ds-button[control=\"slotted\"]:not([menu-item])>:is(button,a),ds-button[control=\"host\"]:not([menu-item])):not([role=\"option\"],[role^=\"menuitem\"]):has(>:is(ds-icon,.ds-icon,svg,[data-ds-icon]):not(:only-child))"],
  ["native-controls.css","",".ds-menu"],
  ["native-controls.css","",".ds-menu__item"],
  ["native-controls.css","",".ds-menu>:is(button,a,[role=\"option\"],[role^=\"menuitem\"]),.ds-menu>[role=\"group\"]>:is(button,a,[role=\"option\"],[role^=\"menuitem\"])"],
  ["native-controls.css","",".ds-menu__item:hover,.ds-menu__item:focus-visible,.ds-menu__item[data-highlighted]"],
  ["native-controls.css","",":where(.ds-icon)"],
  ["native-controls.css","",":is(.ds-button,.ds-input,.ds-checkbox,.ds-radio,.ds-switch,.ds-range,.ds-tabs,.ds-menu,.ds-menu__item,.ds-menu__indicator,.ds-field,.ds-field__label,.ds-field__hint,.ds-field__error,.ds-avatar,.ds-badge,.ds-badge__label,.ds-icon,.ds-flag,.ds-drop)[hidden]"],
];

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

export function innerControls(read = sheet => readFileSync(new URL(sheet, root), 'utf8')) {
  const sheets = new Map();
  const groups = [];
  for (const [sheet, context, selector] of INNER_RULES) {
    if (!sheets.has(sheet)) sheets.set(sheet, cssRules(read(sheet)));
    const rule = sheets.get(sheet).find(candidate => candidate.context === context && candidate.selector === selector);
    if (!rule) throw new Error(`${sheet} has no rule ${selector}${context ? ` in ${context}` : ''}`);
    if (groups.at(-1)?.context !== context) groups.push({ context, rules: [] });
    groups.at(-1).rules.push(dedent(rule.text));
  }
  return groups.map(({ context, rules }) => context
    ? `${context} {\n${rules.join('\n\n').replace(/^(?=.)/gm, '  ')}\n}`
    : rules.join('\n\n')).join('\n\n') + '\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('inner-controls.css', root), innerControls());
