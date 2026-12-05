// @idv1 owns DS coFNaq
import type { Finding } from './constraints';

export function stepRows(root: ParentNode): HTMLOListElement[] {
  return [...root.querySelectorAll<HTMLElement>('ds-progress')].flatMap(progress => {
    const row = progress.shadowRoot?.querySelector<HTMLOListElement>('.ds-progress--steps:not(.ds-progress--vertical)');
    return row && row.getBoundingClientRect().width ? [row] : [];
  });
}

export function inspectStepLabels(root: ParentNode): Finding[] {
  return stepRows(root).flatMap(row => {
    const room = row.getBoundingClientRect().width;
    const cut = [...row.querySelectorAll<HTMLElement>('.ds-progress__label')].filter(label =>
      label.scrollWidth > label.clientWidth + 1 && label.closest('li')!.getBoundingClientRect().width < room - 1);
    if (!cut.length) return [];
    const host = (row.getRootNode() as ShadowRoot).host;
    return [{ element: host, message: `${cut.map(label => label.textContent?.trim()).join(', ')} ${cut.length > 1 ? 'are' : 'is'} cut while the steps could wrap; a step is as wide as its mark, its words and its line.` }];
  });
}

export function connectorWidth(css: string): { basis: string; width: string } {
  const body = /\.ds-progress__step:not\(:last-child\)::after\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  const value = (property: string) => new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(body)?.[1]?.trim() ?? '';
  return { basis: value('flex').split(/\s+/)[2] ?? '', width: value('width') };
}
