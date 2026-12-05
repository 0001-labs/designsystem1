// @idv1 owns DS coFNaq
import type { Finding } from './constraints';

const FIELD = /(?:^|[\s>+~(,]|::slotted\()(?:input|textarea|select|\.ds-input|\.ds-select)(?![\w-])[^,]*:focus(?:-visible|-within)?/;
const CHOICE = /\[type=["']?(?:checkbox|radio|range|color|file|submit|button)["']?\]|\.ds-(?:checkbox|radio|switch|range|drop)/;
export const CHOICE_HOSTS = ['ds-checkbox', 'ds-radio', 'ds-switch', 'ds-color', 'ds-file-picker'];
const zero = (length: string | undefined) => !length || /^-?0(?:px)?$/.test(length);

function ringed(shadow: string): boolean {
  return shadow.split(/,(?![^(]*\))/).some(part => {
    const value = part.trim();
    if (!value || value === 'none') return false;
    const [x, y, blur, spread] = value.replace(/\binset\b/, '').match(/-?[\d.]+px|calc\([^)]*\)|-?\b0\b/g) ?? [];
    if (!zero(x) || !zero(y)) return false;
    return !/\binset\b/.test(value) || !zero(blur) || (!zero(spread) && spread !== '1px');
  });
}

export function sheetsOf(root: ParentNode): CSSStyleSheet[] {
  const document = 'ownerDocument' in root && root.ownerDocument ? root.ownerDocument : root as Document;
  const sheets: CSSStyleSheet[] = [...(document.styleSheets ?? []), ...(document.adoptedStyleSheets ?? [])];
  for (const element of root.querySelectorAll('*')) {
    const shadow = element.shadowRoot;
    if (shadow && !CHOICE_HOSTS.includes(element.localName)) sheets.push(...shadow.adoptedStyleSheets, ...shadow.styleSheets);
  }
  return sheets;
}

function rulesOf(sheet: CSSStyleSheet): CSSStyleRule[] {
  let rules: CSSRuleList;
  try { rules = sheet.cssRules; } catch { return []; }
  const found: CSSStyleRule[] = [];
  const walk = (list: CSSRuleList) => { for (const rule of list) { if ('selectorText' in rule) found.push(rule as CSSStyleRule); if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules); } };
  walk(rules);
  return found;
}

export function boxedFieldSelectors(selectorText: string, outline: string, boxShadow: string): string[] {
  const boxed = (outline && !/^(?:none|0|0px)\b/.test(outline.trim())) || ringed(boxShadow);
  return boxed ? selectorText.split(/,(?![^(]*\))/).map(selector => selector.trim()).filter(selector => FIELD.test(selector) && !CHOICE.test(selector)) : [];
}

export function fieldFocusBoxes(root: ParentNode): string[] {
  return [...new Set(sheetsOf(root).flatMap(rulesOf).flatMap(rule =>
    boxedFieldSelectors(rule.selectorText, rule.style.outlineStyle || rule.style.getPropertyValue('outline'), rule.style.boxShadow)))];
}

export function inspectFieldFocus(root: ParentNode): Finding[] {
  const host = ('documentElement' in root ? (root as Document).documentElement : root as Element);
  return fieldFocusBoxes(root).map(selector => ({ element: host, message: `${selector} draws a box around a focused field. Let the field's own line turn full ink instead.` }));
}
