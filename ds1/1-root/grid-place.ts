export type Words = Pick<DOMRectReadOnly, "left" | "top" | "bottom" | "width">;
export type Size = { width: number; height: number };
export type View = { left: number; top: number; width: number; height: number };
export type Origin = { left: number; top: number };

const EPSILON = 0.01;
const lineBefore = (at: number, origin: number, unit: number) => origin + Math.floor((at - origin) / unit + EPSILON) * unit;
const lineAfter = (at: number, origin: number, unit: number) => origin + Math.ceil((at - origin) / unit - EPSILON) * unit;
const within = (at: number, least: number, most: number) => Math.max(least, Math.min(at, most));

export function barOverWords(words: Words, bar: Size, view: View, origin: number, unit: number) {
  const gap = unit / 5, reach = unit / 4;
  const before = lineBefore(words.top, origin, unit), after = lineAfter(words.bottom, origin, unit);
  const over = (words.top - before <= reach ? before : words.top) - gap - bar.height;
  const under = (after - words.bottom <= reach ? after : words.bottom) + gap;
  return {
    left: Math.round(within(words.left + (words.width - bar.width) / 2, view.left, view.left + view.width - bar.width)),
    top: Math.max(view.top, over >= view.top ? over : Math.min(under, view.top + view.height - bar.height)),
  };
}

export function cardByWords(words: Words, card: Size, view: View, origin: Origin, unit: number) {
  const gap = unit / 5, right = view.left + view.width, foot = view.top + view.height;
  const under = lineAfter(words.bottom + gap, origin.top, unit);
  const over = lineBefore(words.top - gap - card.height, origin.top, unit);
  const top = under + card.height <= foot ? under : over >= view.top ? over : lineBefore(foot - card.height, origin.top, unit);
  const left = within(lineBefore(words.left, origin.left, unit), lineAfter(view.left, origin.left, unit), lineBefore(right - card.width, origin.left, unit));
  return { left: Math.max(view.left, left), top: Math.max(view.top, top) };
}
