import type { Finding } from './constraints';

const FIELD = /(?:^|[\s>+~(,]|::slotted\()(?:input|textarea|select|\.ds-input|\.ds-select)(?![\w-])[^,]*:focus(?:-visible|-within)?/;
const CHOICE = /\[type=["']?(?:checkbox|radio|range|color|file|submit|button)["']?\]|\.ds-(?:checkbox|radio|switch|range|drop)/;
export const CHOICE_HOSTS = ['ds-checkbox', 'ds-radio', 'ds-switch', 'ds-color', 'ds-file-picker'];
const zero = (length: string | undefined) => !length || /^-?0(?:px)?$/.test(length);

export function topLevel(value: string, separator = /,/): string[] {
  const parts = [''];
  let depth = 0;
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (!depth && separator.test(char)) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.map(part => part.trim()).filter(Boolean);
}

function ringed(shadow: string): boolean {
  return topLevel(shadow).some(part => {
    if (part === 'none') return false;
    const [x, y, blur, spread] = part.replace(/(?:rgba?|hsla?|color|oklch|oklab)\([^)]*\)|\binset\b/g, '').match(/-?[\d.]+px|calc\([^)]*\)|-?\b0\b/g) ?? [];
    if (!zero(x) || !zero(y)) return false;
    return !/\binset\b/.test(part) || !zero(blur) || (!zero(spread) && spread !== '1px');
  });
}

export function sheetsOf(root: ParentNode): CSSStyleSheet[] {
  const document = 'ownerDocument' in root && root.ownerDocument ? root.ownerDocument : root as Document;
  const sheets: CSSStyleSheet[] = [...(document.styleSheets ?? []), ...(document.adoptedStyleSheets ?? [])];
  for (const element of root.querySelectorAll('*')) {
    const shadow = element.shadowRoot;
    if (shadow && !CHOICE_HOSTS.includes(element.localName)) sheets.push(...shadow.adoptedStyleSheets, ...shadow.styleSheets);
  }
  return [...new Set(sheets)];
}

function rulesOf(sheet: CSSStyleSheet): CSSStyleRule[] {
  let rules: CSSRuleList;
  try { rules = sheet.cssRules; } catch { return []; }
  const found: CSSStyleRule[] = [];
  const walk = (list: CSSRuleList) => {
    for (const rule of list) {
      if ('conditionText' in rule && /forced-colors:\s*active/.test(String(rule.conditionText))) continue;
      if ('selectorText' in rule) found.push(rule as CSSStyleRule);
      if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules);
    }
  };
  walk(rules);
  return found;
}

export function boxedFieldSelectors(selectorText: string, outline: string, boxShadow: string): string[] {
  const boxed = (outline && !/^(?:none|0|0px)\b/.test(outline.trim())) || ringed(boxShadow);
  return boxed ? topLevel(selectorText).filter(selector => FIELD.test(selector) && !CHOICE.test(selector)) : [];
}

export function fieldFocusBoxes(root: ParentNode): string[] {
  return [...new Set(sheetsOf(root).flatMap(rulesOf).flatMap(rule =>
    boxedFieldSelectors(rule.selectorText, rule.style.outlineStyle || rule.style.getPropertyValue('outline'), rule.style.boxShadow)))];
}

export function inspectFieldFocus(root: ParentNode): Finding[] {
  const host = ('documentElement' in root ? (root as Document).documentElement : root as Element);
  return fieldFocusBoxes(root).map(selector => ({ element: host, message: `${selector} draws a box around a focused field. Let the field's own line turn full ink instead.` }));
}

export const INLINE_LINKS = ':is(a[href], [role="link"], .ds-link, .brand, [slot="brand"], [part~="brand"], [data-wordmark], [class*="wordmark" i]):not(.ds-row, .ds-row__target, .ds-card, [role="button"])';
const LINK = /(?:^|[\s>+~(,])a(?=[:.#\[]|$)|:any-link|\[role=["']?link|wordmark|\bbrand\b|\.ds-link\b/i;

function focusBox(style: CSSStyleDeclaration): boolean {
  const outline = style.outlineStyle || style.getPropertyValue('outline');
  return Boolean(outline && !/^(?:none|hidden|0|0px)\b/.test(outline.trim()) && style.outlineWidth !== '0px') || ringed(style.boxShadow || '');
}

export function inspectLinkFocus(root: ParentNode): Finding[] {
  const page = root.ownerDocument ?? root as Document;
  const view = page.defaultView;
  if (!view || view.matchMedia('(forced-colors: active)').matches) return [];
  const findings: Finding[] = [];
  const selectors = new Set<string>();
  for (const rule of sheetsOf(root).flatMap(rulesOf)) {
    if (!rule.selectorText.includes(':focus')) continue;
    for (const selector of topLevel(rule.selectorText)) {
      if (!selector.includes(':focus') || !LINK.test(selector) || /\.ds-(?:row|card)\b/.test(selector)) continue;
      const { color, filter } = rule.style;
      if (focusBox(rule.style) || /brightness\(/.test(filter) || (color && !/^(inherit|currentcolor)$/i.test(color))) selectors.add(selector);
    }
  }
  for (const selector of selectors) findings.push({ element: page.documentElement, message: `${selector} changes the focused link or wordmark. Use a line in the existing text colour without a ring or filter.` });
  let active = page.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  if (active?.matches(`${INLINE_LINKS}:focus-visible`) && (root === page || root.contains(active))) {
    const style = view.getComputedStyle(active);
    if (focusBox(style)) findings.push({ element: active, message: 'Replace the focus box with a visible underline in the existing text colour.' });
    else if (!style.textDecorationLine.includes('underline') && style.boxShadow === 'none' && !parseFloat(style.borderBottomWidth)) {
      findings.push({ element: active, message: 'Show keyboard focus with an underline in the existing text colour.' });
    }
  }
  return findings;
}
