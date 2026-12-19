export function adoptSheet(root: ShadowRoot, text: string, previous?: CSSStyleSheet): CSSStyleSheet | undefined {
  const view = root.ownerDocument.defaultView as (Window & typeof globalThis) | null;
  if (!view?.CSSStyleSheet) return;
  const sheet = new view.CSSStyleSheet();
  sheet.replaceSync(text);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets.filter(item => item !== previous), sheet];
  return sheet;
}
